import { getStoredToken } from '../data/blogData';

const SESSION_KEY = 'ag_visitor_session_id';
const VISITOR_UID_KEY = 'ag_visitor_uid_v1';
const VISIT_COUNT_KEY = 'ag_visit_count_v1';
const SESSION_LANDING_KEY = 'ag_session_landing_v1';
const SESSION_PREV_KEY = 'ag_session_prev_path_v1';
const SESSION_PAGES_KEY = 'ag_session_pages_v1';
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

const getVisitorJourney = (currentPath = '/') => {
  try {
    let visitorId = localStorage.getItem(VISITOR_UID_KEY);
    let visitCount = Number(localStorage.getItem(VISIT_COUNT_KEY) || 0);
    const sessionAlreadyStarted = Boolean(sessionStorage.getItem(SESSION_KEY));
    if (!visitorId) {
      visitorId = `vis-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(VISITOR_UID_KEY, visitorId);
    }
    if (!sessionAlreadyStarted) {
      visitCount = Math.max(1, visitCount + 1);
      localStorage.setItem(VISIT_COUNT_KEY, String(visitCount));
    } else if (visitCount < 1) {
      visitCount = 1;
      localStorage.setItem(VISIT_COUNT_KEY, '1');
    }
    const sessionId = getSessionId();
    let landingPage = sessionStorage.getItem(SESSION_LANDING_KEY);
    if (!landingPage) {
      landingPage = currentPath || '/';
      sessionStorage.setItem(SESSION_LANDING_KEY, landingPage);
    }
    const previousPath = sessionStorage.getItem(SESSION_PREV_KEY) || '';
    if (currentPath && !currentPath.startsWith('/admin')) {
      sessionStorage.setItem(SESSION_PREV_KEY, currentPath);
    }
    const pagesCount = Math.max(1, Number(sessionStorage.getItem(SESSION_PAGES_KEY) || 0) + 1);
    sessionStorage.setItem(SESSION_PAGES_KEY, String(pagesCount));
    return {
      sessionId,
      visitorId,
      visitCount,
      isReturning: visitCount > 1,
      landingPage,
      previousPath: previousPath === currentPath ? '' : previousPath,
      pagesVisited: pagesCount,
    };
  } catch {
    return {
      sessionId: getSessionId(),
      visitorId: '',
      visitCount: 1,
      isReturning: false,
      landingPage: currentPath || '/',
      previousPath: '',
      pagesVisited: 1,
    };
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

  let os = 'Other';
  if (/windows/i.test(ua)) os = 'Windows';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
  else if (/linux/i.test(ua)) os = 'Linux';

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
  let utmTerm = '';
  let utmContent = '';
  let adPlatform = '';
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    utmSource = params.get('utm_source') || '';
    utmMedium = params.get('utm_medium') || '';
    utmCampaign = params.get('utm_campaign') || '';
    utmTerm = params.get('utm_term') || '';
    utmContent = params.get('utm_content') || '';
    if (params.get('gclid')) adPlatform = 'Google Ads';
    else if (params.get('fbclid')) adPlatform = 'Meta Ads';
    else if (params.get('li_fat_id')) adPlatform = 'LinkedIn Ads';
    else if (params.get('twclid')) adPlatform = 'X / Twitter Ads';
  }

  const screenResolution =
    typeof window !== 'undefined' && window.screen
      ? `${window.screen.width}x${window.screen.height}`
      : '';
  const viewport =
    typeof window !== 'undefined'
      ? `${window.innerWidth}x${window.innerHeight}`
      : '';
  let timezone = '';
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    timezone = '';
  }
  const connectionType =
    typeof navigator !== 'undefined' && navigator.connection?.effectiveType
      ? String(navigator.connection.effectiveType)
      : '';
  const deviceMemory =
    typeof navigator !== 'undefined' && navigator.deviceMemory
      ? `${navigator.deviceMemory} GB`
      : '';
  const cpuCores =
    typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? Number(navigator.hardwareConcurrency)
      : null;

  return {
    deviceType,
    browser,
    os,
    referrer,
    utmSource,
    utmMedium,
    utmCampaign,
    utmTerm,
    utmContent,
    adPlatform,
    screenResolution,
    viewport,
    timezone,
    connectionType,
    deviceMemory,
    cpuCores,
  };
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

export const getPageLoadMs = () => {
  try {
    if (typeof performance === 'undefined') return 0;
    const nav = performance.getEntriesByType?.('navigation')?.[0];
    if (nav && nav.loadEventEnd > 0) {
      return Math.max(50, Math.min(30000, Math.round(nav.loadEventEnd - nav.startTime)));
    }
    if (performance.timing?.loadEventEnd > 0 && performance.timing?.navigationStart > 0) {
      return Math.max(
        50,
        Math.min(30000, Math.round(performance.timing.loadEventEnd - performance.timing.navigationStart))
      );
    }
  } catch {
    // ignore
  }
  return 0;
};

export const emitEngagementHint = (type, value = '') => {
  try {
    window.dispatchEvent(new CustomEvent('ag-engagement-hint', { detail: { type, value } }));
  } catch {
    // ignore
  }
};

const BOT_UA_REGEX =
  /headlesschrome|phantomjs|puppeteer|playwright|selenium|lighthouse|pagespeed|ptst|googlebot|bingbot|yandexbot|duckduckbot|baiduspider|slurp|applebot|facebookexternalhit|meta-externalagent|whatsapp|linkedinbot|twitterbot|slackbot|discordbot|telegrambot|vercel|uptimerobot|pingdom|ahrefsbot|semrushbot|mj12bot|dotbot|bytespider|gptbot|claudebot|perplexitybot|oai-searchbot|crawler|spider|scraper|prerender/i;

const isAutomatedVisitor = () => {
  if (typeof navigator === 'undefined') return true;
  if (navigator.webdriver) return true;
  const ua = String(navigator.userAgent || '');
  if (!ua || BOT_UA_REGEX.test(ua)) return true;
  if (
    typeof window !== 'undefined' &&
    window.outerWidth === 0 &&
    window.outerHeight === 0
  ) {
    return true;
  }
  return false;
};

export const trackPageView = async ({ path, pageTitle = '', language = 'en', theme = 'dark' }) => {
  if (!path || path.startsWith('/admin')) return null;
  if (isAutomatedVisitor()) return null;
  const journey = getVisitorJourney(path);
  const meta = getClientMeta();
  const body = {
    path,
    pageTitle,
    language,
    theme,
    sessionId: journey.sessionId,
    visitorId: journey.visitorId,
    visitCount: journey.visitCount,
    isReturning: journey.isReturning,
    landingPage: journey.landingPage,
    previousPath: journey.previousPath,
    referrer: meta.referrer,
    utmSource: meta.utmSource,
    utmMedium: meta.utmMedium,
    utmCampaign: meta.utmCampaign,
    utmTerm: meta.utmTerm,
    utmContent: meta.utmContent,
    adPlatform: meta.adPlatform,
    screenResolution: meta.screenResolution,
    viewport: meta.viewport,
    timezone: meta.timezone,
    connectionType: meta.connectionType,
    deviceMemory: meta.deviceMemory,
    cpuCores: meta.cpuCores,
    pageLoadMs: getPageLoadMs(),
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
    os: meta.os,
    durationMs: 0,
    scrollDepthPct: 0,
    clickCount: 0,
    lastClickedCta: '',
    createdAt: new Date().toISOString(),
  };
  const existing = readLocalList(LOCAL_VISITORS_KEY);
  writeLocalList(LOCAL_VISITORS_KEY, [localEvent, ...existing].slice(0, 1000));
  return { serverId: null, localId };
};

export const trackPageDuration = (
  ids,
  durationMs,
  {
    scrollDepthPct = 0,
    clickCount = 0,
    lastClickedCta = '',
    pageLoadMs = 0,
    isExit = false,
    is404 = false,
    outboundClicks = [],
    blogSearchTerms = [],
    faqOpened = [],
    blogShared = false,
  } = {}
) => {
  if (!ids) return;
  const capped = durationMs >= 500 ? Math.min(3600000, Math.round(durationMs)) : 0;
  const cleanScroll = Math.max(0, Math.min(100, Math.round(Number(scrollDepthPct) || 0)));
  const cleanClicks = Math.max(0, Math.min(500, Math.round(Number(clickCount) || 0)));
  const cleanLoad = Math.max(0, Math.min(30000, Math.round(Number(pageLoadMs) || 0)));
  const cleanCta = String(lastClickedCta || '').trim().slice(0, 80);
  if (
    capped === 0 &&
    cleanScroll === 0 &&
    cleanClicks === 0 &&
    cleanLoad === 0 &&
    !cleanCta &&
    !isExit &&
    !is404 &&
    !blogShared &&
    outboundClicks.length === 0 &&
    blogSearchTerms.length === 0 &&
    faqOpened.length === 0
  ) {
    return;
  }

  if (ids.localId) {
    const list = readLocalList(LOCAL_VISITORS_KEY);
    const idx = list.findIndex((x) => x._id === ids.localId);
    if (idx !== -1) {
      if (capped > 0) list[idx].durationMs = capped;
      if (cleanLoad > 0) list[idx].pageLoadMs = cleanLoad;
      if (cleanScroll > 0) list[idx].scrollDepthPct = cleanScroll;
      if (cleanClicks > 0) list[idx].clickCount = cleanClicks;
      if (cleanCta) list[idx].lastClickedCta = cleanCta;
      if (isExit) list[idx].isExit = true;
      if (is404) list[idx].is404 = true;
      if (blogShared) list[idx].blogShared = true;
      writeLocalList(LOCAL_VISITORS_KEY, list);
    }
  }

  if (ids.serverId) {
    const payload = JSON.stringify({
      eventId: ids.serverId,
      durationMs: capped,
      pageLoadMs: cleanLoad,
      scrollDepthPct: cleanScroll,
      clickCount: cleanClicks,
      lastClickedCta: cleanCta,
      isExit: Boolean(isExit),
      is404: Boolean(is404),
      outboundClicks,
      blogSearchTerms,
      faqOpened,
      blogShared: Boolean(blogShared),
    });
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
  let journey = {
    visitorId: '',
    visitCount: 1,
    isReturning: false,
    landingPage: sourcePage || '/',
    pagesVisited: 1,
  };
  try {
    journey = {
      visitorId: localStorage.getItem(VISITOR_UID_KEY) || '',
      visitCount: Math.max(1, Number(localStorage.getItem(VISIT_COUNT_KEY) || 1)),
      isReturning: Number(localStorage.getItem(VISIT_COUNT_KEY) || 1) > 1,
      landingPage: sessionStorage.getItem(SESSION_LANDING_KEY) || sourcePage || '/',
      pagesVisited: Math.max(1, Number(sessionStorage.getItem(SESSION_PAGES_KEY) || 1)),
    };
  } catch {
    // ignore storage read error
  }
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
    visitorId: journey.visitorId,
    visitCount: journey.visitCount,
    isReturning: journey.isReturning,
    landingPage: journey.landingPage,
    pagesVisited: journey.pagesVisited,
    screenResolution: meta.screenResolution,
    timezone: meta.timezone,
    utmSource: meta.utmSource,
    utmCampaign: meta.utmCampaign,
    adPlatform: meta.adPlatform,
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
