import { getStoredToken } from '../data/blogData';

const SESSION_KEY = 'ag_visitor_session_id';
const LOCAL_VISITORS_KEY = 'ag_local_visitors_v1';
const LOCAL_LEADS_KEY = 'ag_local_leads_v1';

const CLIENT_CACHE_TTL = 45 * 1000;
const analyticsClientCache = new Map();
let leadsClientCache = null;
let chatbotStatsClientCache = null;
let auditClientCache = null;
const trackerInflight = new Map();

const invalidateTrackerCaches = () => {
  analyticsClientCache.clear();
  leadsClientCache = null;
  chatbotStatsClientCache = null;
  auditClientCache = null;
};

const fetchWithServerRetry = async (url, options = {}) => {
  let res = await fetch(url, options);
  if (res.status >= 502 && res.status <= 504) {
    await new Promise((r) => setTimeout(r, 700));
    res = await fetch(url, options);
  }
  return res;
};

const notifyLeadsUpdated = () => {
  try {
    window.dispatchEvent(new Event('ag-leads-updated'));
  } catch {
    // ignore
  }
};

const getSessionId = () => {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return `sess-${Date.now()}`;
  }
};

const getClientMeta = () => {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isTablet = /ipad|tablet|playbook|silk/i.test(ua);
  const isMobile = !isTablet && /mobi|android|iphone|ipod|blackberry|opera mini/i.test(ua);
  const deviceType = isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop';

  let browser = 'Other';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
  else if (/safari/i.test(ua)) browser = 'Safari';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';

  let referrer = 'Direct';
  if (typeof document !== 'undefined' && document.referrer) {
    try {
      const ref = new URL(document.referrer);
      if (ref.hostname !== window.location.hostname) {
        referrer = ref.hostname.replace(/^www\./i, '');
      }
    } catch {
      // ignore
    }
  }

  let utmSource = '';
  let utmMedium = '';
  let utmCampaign = '';
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    utmSource = params.get('utm_source') || '';
    utmMedium = params.get('utm_medium') || '';
    utmCampaign = params.get('utm_campaign') || '';
  }

  return { deviceType, browser, referrer, utmSource, utmMedium, utmCampaign };
};

const readLocalList = (key) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLocalList = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // ignore
  }
};

export const trackPageView = async ({ path, pageTitle = '', language = 'en', theme = 'dark' }) => {
  if (!path || path.startsWith('/admin')) return null;
  const sessionId = getSessionId();
  const meta = getClientMeta();
  const body = {
    path,
    pageTitle,
    language,
    theme,
    sessionId,
    referrer: meta.referrer,
    utmSource: meta.utmSource,
    utmMedium: meta.utmMedium,
    utmCampaign: meta.utmCampaign,
  };

  try {
    const res = await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.eventId) {
        return { serverId: data.eventId, localId: null };
      }
    }
  } catch {
    // fallback to local visitor storage below
  }

  const localId = `lv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const localEvent = {
    _id: localId,
    ...body,
    country: 'Local Browser',
    city: '',
    region: '',
    deviceType: meta.deviceType,
    browser: meta.browser,
    durationMs: 0,
    createdAt: new Date().toISOString(),
  };
  const existing = readLocalList(LOCAL_VISITORS_KEY);
  writeLocalList(LOCAL_VISITORS_KEY, [localEvent, ...existing].slice(0, 1000));
  return { serverId: null, localId };
};

export const trackPageDuration = (ids, durationMs) => {
  if (!ids || durationMs < 500) return;
  const capped = Math.min(3600000, Math.round(durationMs));

  if (ids.localId) {
    const list = readLocalList(LOCAL_VISITORS_KEY);
    const idx = list.findIndex((x) => x._id === ids.localId);
    if (idx !== -1) {
      list[idx].durationMs = capped;
      writeLocalList(LOCAL_VISITORS_KEY, list);
    }
  }

  if (ids.serverId) {
    const payload = JSON.stringify({ eventId: ids.serverId, durationMs: capped });
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/track', blob);
    } else {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  }
};

export const submitLeadSubmission = async ({
  formType,
  sourcePage = '/',
  name = '',
  email = '',
  phone = '',
  company = '',
  targetUrl = '',
  payload = {},
}) => {
  const meta = getClientMeta();
  const body = {
    formType,
    sourcePage,
    name,
    email,
    phone,
    company,
    targetUrl,
    payload,
    referrer: meta.referrer,
  };

  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data = await res.json();
      invalidateTrackerCaches();
      return { ok: true, lead: data.lead };
    }
  } catch {
    // ignore
  }
  const current = readLocalList(LOCAL_LEADS_KEY);
  const offlineLead = {
    _id: `ll-${Date.now()}`,
    ...body,
    country: '',
    city: '',
    deviceType: meta.deviceType,
    browser: meta.browser,
    status: 'new',
    adminNotes: '',
    createdAt: new Date().toISOString(),
  };
  writeLocalList(LOCAL_LEADS_KEY, [offlineLead, ...current].slice(0, 500));
  invalidateTrackerCaches();
  return { ok: true, lead: offlineLead };
};

export const fetchAdminAnalytics = async (range = '30d', page = '', force = false) => {
  const token = getStoredToken();
  const cacheKey = `${range}:${page}`;
  if (!force) {
    const cached = analyticsClientCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CLIENT_CACHE_TTL) {
      return cached.val;
    }
  }

  if (token && !token.startsWith('local-')) {
    const inflightKey = `analytics:${cacheKey}:${force ? '1' : '0'}`;
    if (trackerInflight.has(inflightKey)) return trackerInflight.get(inflightKey);

    const p = (async () => {
      try {
        const qs = new URLSearchParams({
          range,
          tz: String(new Date().getTimezoneOffset()),
          ...(page ? { page } : {}),
          ...(force ? { fresh: '1' } : {}),
        });
        const res = await fetchWithServerRetry(`/api/admin/analytics?${qs.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const val = await res.json();
          try {
            localStorage.removeItem(LOCAL_VISITORS_KEY);
          } catch {
            // ignore
          }
          analyticsClientCache.set(cacheKey, { val, ts: Date.now() });
          return val;
        }
        if (res.status === 401) {
          return {
            unauthorized: true,
            serverError: true,
            kpis: {
              totalViews: 0,
              uniqueVisitors: 0,
              avgTimeSec: 0,
              totalLeads: 0,
              conversionRate: 0,
              onlineNow: 0,
              viewsLast30Min: 0,
              visitorsLast30Min: 0,
              topPage: '/',
              topCountry: '—',
            },
            dailyTrend: [],
            pageBreakdown: [],
            countryBreakdown: [],
            deviceBreakdown: [],
            sourceBreakdown: [],
            mapPoints: [],
            recentVisitors: [],
          };
        }
      } catch {
        // retry once on transient cold-start/network failure
        try {
          await new Promise((r) => setTimeout(r, 700));
          const qs = new URLSearchParams({
            range,
            tz: String(new Date().getTimezoneOffset()),
            ...(page ? { page } : {}),
            ...(force ? { fresh: '1' } : {}),
          });
          const res = await fetch(`/api/admin/analytics?${qs.toString()}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const val = await res.json();
            analyticsClientCache.set(cacheKey, { val, ts: Date.now() });
            return val;
          }
        } catch {
          // still unreachable
        }
      }
      return {
        serverError: true,
        errorMessage: 'Live server analytics could not be loaded right now.',
        kpis: {
          totalViews: 0,
          uniqueVisitors: 0,
          avgTimeSec: 0,
          totalLeads: 0,
          conversionRate: 0,
          onlineNow: 0,
          viewsLast30Min: 0,
          visitorsLast30Min: 0,
          topPage: '/',
          topCountry: '—',
        },
        dailyTrend: [],
        pageBreakdown: [],
        countryBreakdown: [],
        deviceBreakdown: [],
        sourceBreakdown: [],
        mapPoints: [],
        recentVisitors: [],
      };
    })().finally(() => {
      trackerInflight.delete(inflightKey);
    });

    trackerInflight.set(inflightKey, p);
    return p;
  }

  // Local fallback aggregation
  const since =
    range === '30m'
      ? new Date(Date.now() - 30 * 60 * 1000)
      : range === '24h'
      ? new Date(Date.now() - 24 * 60 * 60 * 1000)
      : range === '7d'
      ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      : range === '90d'
      ? new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
      : range === 'all'
      ? new Date(0)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const days =
    range === '30m' ? 1 : range === '24h' ? 1 : range === '7d' ? 7 : range === '90d' ? 90 : range === 'all' ? 3650 : 30;
  const events = readLocalList(LOCAL_VISITORS_KEY).filter(
    (e) => range === 'all' || new Date(e.createdAt || 0) >= since
  );
  const leads = readLocalList(LOCAL_LEADS_KEY).filter(
    (l) => range === 'all' || new Date(l.createdAt || 0) >= since
  );

  const totalViews = events.length;
  const uniqueVisitors = new Set(events.map((e) => e.sessionId || e._id)).size;
  const timed = events.filter((e) => Number(e.durationMs) > 0);
  const avgTimeSec = timed.length
    ? Math.round(timed.reduce((a, b) => a + Number(b.durationMs), 0) / timed.length / 1000)
    : 0;
  const totalLeads = leads.length;
  const conversionRate = uniqueVisitors
    ? Number(((totalLeads / uniqueVisitors) * 100).toFixed(1))
    : 0;

  const dailyMap = new Map();
  const trendDays = Math.min(days, 30);
  for (let d = trendDays - 1; d >= 0; d -= 1) {
    const key = new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    dailyMap.set(key, { date: key, views: 0, sessions: new Set(), leads: 0 });
  }
  events.forEach((ev) => {
    const key = new Date(ev.createdAt || Date.now()).toISOString().slice(0, 10);
    if (dailyMap.has(key)) {
      dailyMap.get(key).views += 1;
      dailyMap.get(key).sessions.add(ev.sessionId || ev._id);
    }
  });
  leads.forEach((ld) => {
    const key = new Date(ld.createdAt || Date.now()).toISOString().slice(0, 10);
    if (dailyMap.has(key)) dailyMap.get(key).leads += 1;
  });

  const pageMap = new Map();
  events.forEach((ev) => {
    const p = ev.path || '/';
    if (!pageMap.has(p)) {
      pageMap.set(p, {
        path: p,
        views: 0,
        sessions: new Set(),
        durationSum: 0,
        durationCount: 0,
        mobileCount: 0,
      });
    }
    const r = pageMap.get(p);
    r.views += 1;
    r.sessions.add(ev.sessionId || ev._id);
    if (ev.durationMs > 0) {
      r.durationSum += ev.durationMs;
      r.durationCount += 1;
    }
    if (ev.deviceType === 'Mobile') r.mobileCount += 1;
  });

  const pageBreakdown = Array.from(pageMap.values())
    .map((r) => ({
      path: r.path,
      views: r.views,
      uniqueVisitors: r.sessions.size,
      avgTimeSec: r.durationCount ? Math.round(r.durationSum / r.durationCount / 1000) : 0,
      mobilePct: r.views ? Math.round((r.mobileCount / r.views) * 100) : 0,
      topCountry: 'Local',
      topSource: 'Direct',
    }))
    .sort((a, b) => b.views - a.views);

  const deviceCounts = { Desktop: 0, Mobile: 0, Tablet: 0 };
  events.forEach((e) => {
    deviceCounts[e.deviceType || 'Desktop'] = (deviceCounts[e.deviceType || 'Desktop'] || 0) + 1;
  });

  const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
  const onlineNow = new Set(
    events.filter((e) => new Date(e.createdAt || 0) >= fiveMinsAgo).map((e) => e.sessionId || e._id)
  ).size;
  const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
  const eventsLast30m = events.filter((e) => new Date(e.createdAt || 0) >= thirtyMinsAgo);

  return {
    kpis: {
      totalViews,
      uniqueVisitors,
      avgTimeSec,
      totalLeads,
      conversionRate,
      onlineNow,
      viewsLast30Min: eventsLast30m.length,
      visitorsLast30Min: new Set(eventsLast30m.map((e) => e.sessionId || e._id)).size,
      topPage: pageBreakdown[0]?.path || '/',
      topCountry: 'Local',
    },
    dailyTrend: Array.from(dailyMap.values()).map((d) => ({
      date: d.date,
      views: d.views,
      uniqueVisitors: d.sessions.size,
      leads: d.leads,
    })),
    pageBreakdown,
    countryBreakdown: totalViews ? [{ country: 'Local Browser', views: totalViews, uniqueVisitors }] : [],
    deviceBreakdown: Object.entries(deviceCounts).map(([device, count]) => ({ device, count })),
    sourceBreakdown: totalViews ? [{ source: 'Direct', count: totalViews }] : [],
    mapPoints: [],
    recentVisitors: (page ? events.filter((e) => e.path === page) : events).slice(0, 60),
  };
};

export const fetchAdminLeads = async (force = false) => {
  if (!force && leadsClientCache && Date.now() - leadsClientCache.ts < CLIENT_CACHE_TTL) {
    return leadsClientCache.val;
  }
  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    const inflightKey = `leads:${force ? '1' : '0'}`;
    if (trackerInflight.has(inflightKey)) return trackerInflight.get(inflightKey);

    const p = (async () => {
      try {
        const res = await fetchWithServerRetry(force ? '/api/admin/leads?fresh=1' : '/api/admin/leads', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const list = data.leads || [];
          try {
            localStorage.removeItem(LOCAL_LEADS_KEY);
          } catch {
            // ignore
          }
          leadsClientCache = { val: list, ts: Date.now() };
          return list;
        }
      } catch {
        try {
          await new Promise((r) => setTimeout(r, 700));
          const res = await fetch(force ? '/api/admin/leads?fresh=1' : '/api/admin/leads', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            const list = data.leads || [];
            leadsClientCache = { val: list, ts: Date.now() };
            return list;
          }
        } catch {
          // still unreachable
        }
      }
      const errList = [];
      errList.serverError = true;
      return errList;
    })().finally(() => {
      trackerInflight.delete(inflightKey);
    });

    trackerInflight.set(inflightKey, p);
    return p;
  }
  return readLocalList(LOCAL_LEADS_KEY);
};

export const updateAdminLead = async (id, updates) => {
  invalidateTrackerCaches();
  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        notifyLeadsUpdated();
        return data;
      }
      const errData = await res.json().catch(() => ({}));
      return { ok: false, error: errData.error || 'Failed to update lead on server.' };
    } catch {
      return { ok: false, error: 'Backend server unreachable. Lead not updated.' };
    }
  }
  const list = readLocalList(LOCAL_LEADS_KEY).map((l) =>
    l._id === id ? { ...l, ...updates, updatedAt: new Date().toISOString() } : l
  );
  writeLocalList(LOCAL_LEADS_KEY, list);
  notifyLeadsUpdated();
  return { ok: true };
};

export const deleteAdminLead = async (id) => {
  invalidateTrackerCaches();
  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        notifyLeadsUpdated();
        return { ok: true };
      }
      const errData = await res.json().catch(() => ({}));
      return { ok: false, error: errData.error || 'Failed to delete lead on server.' };
    } catch {
      return { ok: false, error: 'Backend server unreachable. Lead not deleted.' };
    }
  }
  const list = readLocalList(LOCAL_LEADS_KEY).filter((l) => l._id !== id);
  writeLocalList(LOCAL_LEADS_KEY, list);
  notifyLeadsUpdated();
  return { ok: true };
};

export const buildWhatsAppUrl = (settings = {}, summaryText = '') => {
  const digits = String(settings?.whatsappNumber || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  const baseMsg = String(settings?.whatsappPrefill || "Hi Avinash, I'd like to discuss a project.").trim();
  const full = summaryText ? `${baseMsg}\n\n${summaryText}` : baseMsg;
  return `https://wa.me/${digits}?text=${encodeURIComponent(full)}`;
};

export const trackChatbotClick = async (question) => {
  const q = String(question || '').trim();
  if (!q) return;
  try {
    await fetch('/api/chatbot/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q }),
    });
  } catch {
    // non-blocking
  }
};

export const fetchChatbotStats = async (force = false) => {
  const token = getStoredToken();
  if (!token || token.startsWith('local-')) return [];
  if (!force && chatbotStatsClientCache && Date.now() - chatbotStatsClientCache.ts < CLIENT_CACHE_TTL) {
    return chatbotStatsClientCache.val;
  }
  const inflightKey = `chatbot:${force ? '1' : '0'}`;
  if (trackerInflight.has(inflightKey)) return trackerInflight.get(inflightKey);

  const p = (async () => {
    try {
      const res = await fetchWithServerRetry(
        force ? '/api/admin/chatbot-stats?fresh=1' : '/api/admin/chatbot-stats',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        const stats = data.stats || [];
        chatbotStatsClientCache = { val: stats, ts: Date.now() };
        return stats;
      }
    } catch {
      // ignore
    }
    return [];
  })().finally(() => {
    trackerInflight.delete(inflightKey);
  });

  trackerInflight.set(inflightKey, p);
  return p;
};

export const fetchAdminAuditLogs = async (force = false) => {
  const token = getStoredToken();
  if (!token || token.startsWith('local-')) return [];
  if (!force && auditClientCache && Date.now() - auditClientCache.ts < CLIENT_CACHE_TTL) {
    return auditClientCache.val;
  }
  const inflightKey = `audit:${force ? '1' : '0'}`;
  if (trackerInflight.has(inflightKey)) return trackerInflight.get(inflightKey);

  const p = (async () => {
    try {
      const res = await fetchWithServerRetry(
        force ? '/api/admin/audit?fresh=1' : '/api/admin/audit',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        const logs = data.logs || [];
        auditClientCache = { val: logs, ts: Date.now() };
        return logs;
      }
    } catch {
      // ignore
    }
    return [];
  })().finally(() => {
    trackerInflight.delete(inflightKey);
  });

  trackerInflight.set(inflightKey, p);
  return p;
};
