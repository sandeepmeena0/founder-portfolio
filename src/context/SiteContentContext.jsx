import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  FOUNDER_INFO,
  VENTURES,
  HOW_I_WORK,
  CASE_STUDIES,
  AI_LAB_ITEMS,
} from '../data/portfolioData';
import { getStoredToken } from '../data/blogData';

const LOCAL_CMS_KEY = 'ag_site_content_v1';

export const DEFAULT_SITE_CONTENT = {
  founder: { ...FOUNDER_INFO },
  ventures: VENTURES.map((v) => ({ ...v })),
  howIWork: HOW_I_WORK.map((h) => ({ ...h })),
  caseStudies: CASE_STUDIES.map((c) => ({ ...c })),
  aiLabItems: AI_LAB_ITEMS.map((a) => ({ ...a })),
  home: {
    badge: '',
    h1a: '',
    h1b: '',
    h1c: '',
    subheadline: '',
    btn1: '',
    btn2: '',
  },
  about: {
    eyebrow: 'About The Founder & Team',
    headline: 'Building the AI-First Operating System for Modern Businesses.',
    bio: '',
    philosophy:
      'Technology builds speed. Trust builds longevity. When AI and automation are designed with human judgment and transparency, businesses scale without losing their soul.',
  },
  contact: {
    eyebrow: "Let's Build Together",
    heading: 'Book a Strategy Call',
    subheading:
      'Tell Avinash Gour & the Infotive Solutions team what you want to automate, build, or scale.',
    location: 'India • Serving Global Enterprises',
    responseNote: 'Response within 24 hours',
  },
  customPages: [],
  settings: {
    announcementBanner: '',
    footerCtaHeading: 'Ready to scale your operations?',
    footerCtaSub: 'Book a strategy call with Avinash Gour & the Infotive Solutions team.',
    webhookUrl: '',
    hiddenPages: [],
  },
};

const readLocalCms = () => {
  try {
    const raw = localStorage.getItem(LOCAL_CMS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const mergeSiteContent = (overrides = {}) => ({
  founder: { ...DEFAULT_SITE_CONTENT.founder, ...(overrides.founder || {}) },
  ventures: Array.isArray(overrides.ventures) ? overrides.ventures : DEFAULT_SITE_CONTENT.ventures,
  howIWork: Array.isArray(overrides.howIWork) ? overrides.howIWork : DEFAULT_SITE_CONTENT.howIWork,
  caseStudies: Array.isArray(overrides.caseStudies)
    ? overrides.caseStudies
    : DEFAULT_SITE_CONTENT.caseStudies,
  aiLabItems: Array.isArray(overrides.aiLabItems)
    ? overrides.aiLabItems
    : DEFAULT_SITE_CONTENT.aiLabItems,
  home: { ...DEFAULT_SITE_CONTENT.home, ...(overrides.home || {}) },
  about: { ...DEFAULT_SITE_CONTENT.about, ...(overrides.about || {}) },
  contact: { ...DEFAULT_SITE_CONTENT.contact, ...(overrides.contact || {}) },
  customPages: Array.isArray(overrides.customPages)
    ? overrides.customPages
    : DEFAULT_SITE_CONTENT.customPages,
  settings: { ...DEFAULT_SITE_CONTENT.settings, ...(overrides.settings || {}) },
});

const SiteContentContext = createContext({
  siteContent: DEFAULT_SITE_CONTENT,
  saveSiteContentSection: async () => ({ ok: true }),
  resetAllSiteContent: async () => ({ ok: true }),
  isPageHidden: () => false,
});

export const SiteContentProvider = ({ children }) => {
  const [overrides, setOverrides] = useState(() => readLocalCms());

  useEffect(() => {
    let active = true;
    const syncFromServer = () => {
      fetch('/api/site-content')
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (!active || !res?.data || typeof res.data !== 'object') return;
          if (Object.keys(res.data).length > 0) {
            setOverrides(res.data);
            try {
              localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify(res.data));
            } catch {
              // ignore
            }
          }
        })
        .catch(() => {});
    };

    syncFromServer();
    const onStorage = (e) => {
      if (e.key === LOCAL_CMS_KEY) setOverrides(readLocalCms());
    };
    const onFocus = () => {
      if (document.visibilityState === 'visible') syncFromServer();
    };
    let bc;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('ag_cms_sync');
      bc.onmessage = () => syncFromServer();
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      if (bc) bc.close();
    };
  }, []);

  const siteContent = useMemo(() => mergeSiteContent(overrides), [overrides]);

  const saveSiteContentSection = async (sectionKey, value) => {
    const nextOverrides = { ...overrides, [sectionKey]: value };
    setOverrides(nextOverrides);
    try {
      localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify(nextOverrides));
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('ag_cms_sync');
        bc.postMessage({ ts: Date.now() });
        bc.close();
      }
    } catch {
      // ignore
    }

    const token = getStoredToken();
    if (token && !token.startsWith('local-')) {
      try {
        const res = await fetch('/api/site-content', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ data: { [sectionKey]: value } }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          return { ok: false, error: err.error || 'Failed to save to server.' };
        }
      } catch {
        // local saved
      }
    }
    return { ok: true };
  };

  const resetAllSiteContent = async () => {
    setOverrides({});
    try {
      localStorage.removeItem(LOCAL_CMS_KEY);
    } catch {
      // ignore
    }
    const token = getStoredToken();
    if (token && !token.startsWith('local-')) {
      try {
        await fetch('/api/site-content/reset', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore
      }
    }
    return { ok: true };
  };

  const isPageHidden = (path) => {
    const hidden = siteContent.settings?.hiddenPages || [];
    return hidden.includes(path);
  };

  return (
    <SiteContentContext.Provider
      value={{ siteContent, saveSiteContentSection, resetAllSiteContent, isPageHidden }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => useContext(SiteContentContext);
