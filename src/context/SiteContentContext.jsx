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

export const DEFAULT_CHATBOT_FAQS = [
  {
    q: 'What does Avinash Gour specialize in?',
    a: 'Avinash Gour is the Founder of Infotive Solutions, specializing in AI Agents, End-to-End Business Automation (n8n, Make, APIs), and high-converting Webflow & custom web engineering.',
  },
  {
    q: 'How does your team use AI and automation?',
    a: 'We use AI and automation to simplify workflows, improve productivity, and reduce manual tasks.',
  },
  {
    q: 'How do you connect Webflow with AI?',
    a: 'We integrate Webflow with AI tools, APIs, and automated workflows to create smarter websites.',
  },
  {
    q: 'What are AI agents, and how can businesses use them?',
    a: 'AI agents perform intelligent tasks, handle queries, automate processes, and support business operations.',
  },
  {
    q: 'Do you provide custom AI automation solutions?',
    a: 'Yes, we develop customized automation solutions based on specific business needs and goals.',
  },
  {
    q: 'How can AI automation help generate more leads?',
    a: 'AI can capture leads, qualify prospects, automate follow-ups, and improve conversion opportunities.',
  },
  {
    q: 'Can AI chatbots handle customer queries automatically?',
    a: 'Yes, AI chatbots can provide instant responses, answer common questions, and support customers 24/7.',
  },
  {
    q: 'What is n8n automation?',
    a: 'n8n connects different applications and automates workflows with minimal manual intervention.',
  },
  {
    q: 'Can you automate business sales processes?',
    a: 'Yes, we can automate lead tracking, follow-ups, customer communication, and sales workflows.',
  },
  {
    q: 'How can small businesses benefit from AI?',
    a: 'AI helps small businesses save time, reduce operational costs, and improve overall efficiency.',
  },
  {
    q: 'Do you build AI-powered websites?',
    a: 'Yes, we combine modern website development with AI integrations to create intelligent digital experiences.',
  },
  {
    q: 'Why should businesses choose Infotive Solutions?',
    a: 'We focus on innovative technology, customized solutions, and practical strategies that support business growth.',
  },
  {
    q: 'How can we work together?',
    a: "Let's discuss your business goals and project requirements. Connect with us to explore the right solution.",
  },
];

export const DEFAULT_SEO_PAGES = {
  '/': {
    title: 'Avinash Gour — Founder, AI Automation Architect & Infotive Solutions',
    description:
      'Architecting autonomous AI agents, n8n/Make workflows, high-converting Webflow & MERN websites, and performance growth systems.',
    keywords:
      'Avinash Gour, Infotive Solutions, AI Automation Architect, AI Agents, n8n Automation, Webflow Development, MERN Stack',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/about': {
    title: 'About Avinash Gour — Infotive Solutions & Code of School',
    description:
      'Meet Avinash Gour and the engineering, automation, marketing, and creative team behind Infotive Solutions.',
    keywords: 'Avinash Gour, Infotive Solutions founder, Code of School, AI engineering team',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/expertise': {
    title: 'Core Expertise — AI Automation, Web Dev, Marketing & Video',
    description:
      'Explore AI agents, Webflow/MERN web engineering, performance ads, SEO, and studio video production.',
    keywords: 'AI automation services, Webflow agency, MERN development, digital marketing SEO, video production',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/portfolio': {
    title: 'Portfolio & Case Studies — Infotive Solutions',
    description:
      'Real AI, automation, Webflow, MERN, and growth case studies deployed across 11 countries.',
    keywords: 'AI automation case studies, Webflow portfolio, n8n project examples, Infotive Solutions work',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/ai-lab': {
    title: 'AI Lab & Live Prototypes — Avinash Gour',
    description: 'Interactive R&D prototypes for Voice-to-CRM, RAG advisors, and AI workflows.',
    keywords: 'AI Lab, RAG chatbot demo, Voice to CRM agent, AI workflow prototypes',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/use-cases': {
    title: 'AI & Web Use Cases by Business Type — Infotive Solutions',
    description:
      'See real workflows for n8n CRM automation, Webflow + AI sites, MERN portals, performance ads, and brand films.',
    keywords: 'AI automation use cases, n8n CRM workflow, Webflow AI integration, digital marketing funnels',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/business-ai': {
    title: 'Business AI Workflow Demos — Infotive Solutions',
    description:
      'Interactive walkthroughs showing how customer requests move from AI chat into your CRM with human approval.',
    keywords: 'business AI demos, AI intake workflow, CRM handoff automation',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/blog': {
    title: 'Blog & Playbooks — Avinash Gour & Infotive Solutions',
    description:
      'Field-tested blueprints on AI agents, workflow automation, web engineering, SEO, and digital growth.',
    keywords: 'AI agents blog, n8n automation guide, Webflow engineering, digital growth playbooks',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/ai-map': {
    title: 'Free Growth Plan — Find Your Biggest Automation Opportunity',
    description:
      'Generate a tailored AI automation & digital growth roadmap for your business in 2 minutes.',
    keywords: 'free AI growth plan, business automation roadmap, workflow audit',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/tools/seo-checker': {
    title: 'Free Website SEO Checker — Infotive Solutions',
    description:
      'Audit meta tags, heading hierarchy, canonical URLs, Open Graph, and SEO readiness for your website.',
    keywords: 'free SEO checker, website SEO audit, meta tag checker, Infotive Solutions',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/tools/accessibility-checker': {
    title: 'Free Website Accessibility Checker — Infotive Solutions',
    description:
      'Check WCAG compliance, keyboard navigation, contrast, and ARIA accessibility issues across your pages.',
    keywords: 'accessibility checker, WCAG audit tool, web accessibility scan',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/tools/who-hosts-my-website': {
    title: 'Who Hosts My Website Lookup Tool — Infotive Solutions',
    description:
      'Check hosting infrastructure, CDN provider, DNS records, and stack details for any website domain.',
    keywords: 'who hosts my website, website hosting lookup, CDN and DNS checker',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/insights': {
    title: 'Insights & Strategy Notes — Avinash Gour',
    description:
      'Practical perspectives on AI agents, system architecture, and compounding operational growth.',
    keywords: 'Avinash Gour insights, AI architecture notes, automation strategy',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/contact': {
    title: 'Book a Strategy Call — Avinash Gour & Infotive Solutions',
    description: 'Tell us what you want to automate, build, or scale. Response within 24 hours.',
    keywords: 'book strategy call Avinash Gour, contact Infotive Solutions, hire AI automation agency',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
};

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
  chatbotFaqs: DEFAULT_CHATBOT_FAQS.map((item) => ({ ...item })),
  seo: { ...DEFAULT_SEO_PAGES },
  settings: {
    announcementBanner: '',
    footerCtaHeading: 'Ready to scale your operations?',
    footerCtaSub: 'Book a strategy call with Avinash Gour & the Infotive Solutions team.',
    webhookUrl: '',
    alertEmail: '',
    autoReplyEnabled: true,
    autoReplySubject: 'Thanks for reaching out to Avinash Gour • Infotive Solutions',
    autoReplyMessage:
      'Hi {{name}},\n\nThank you for connecting with Infotive Solutions! We have received your inquiry and our team will reach back to you within 24 hours.\n\nBest regards,\nAvinash Gour',
    whatsappNumber: '',
    whatsappPrefill: "Hi Avinash, I'm interested in discussing an AI/Automation or Web project.",
    whatsappAutoOpen: false,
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
  chatbotFaqs:
    Array.isArray(overrides.chatbotFaqs) && overrides.chatbotFaqs.length > 0
      ? overrides.chatbotFaqs
      : DEFAULT_SITE_CONTENT.chatbotFaqs,
  seo: { ...DEFAULT_SITE_CONTENT.seo, ...(overrides.seo || {}) },
  settings: { ...DEFAULT_SITE_CONTENT.settings, ...(overrides.settings || {}) },
});

const SiteContentContext = createContext({
  siteContent: DEFAULT_SITE_CONTENT,
  saveSiteContentSection: async () => ({ ok: true }),
  resetAllSiteContent: async () => ({ ok: true }),
  isPageHidden: () => false,
});

const CMS_SYNC_TTL_MS = 5 * 60 * 1000;
const CMS_SYNC_AT_KEY = 'ag_site_content_synced_at';

export const SiteContentProvider = ({ children }) => {
  const [overrides, setOverrides] = useState(() => readLocalCms());

  useEffect(() => {
    let active = true;
    const syncFromServer = (force = false) => {
      try {
        const lastAt = Number(localStorage.getItem(CMS_SYNC_AT_KEY) || 0);
        const hasLocal = Object.keys(readLocalCms()).length > 0;
        if (!force && hasLocal && Date.now() - lastAt < CMS_SYNC_TTL_MS) {
          return;
        }
      } catch {
        // ignore
      }
      fetch('/api/site-content')
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (!active || !res?.data || typeof res.data !== 'object') return;
          try {
            localStorage.setItem(CMS_SYNC_AT_KEY, String(Date.now()));
          } catch {
            // ignore
          }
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

    syncFromServer(false);
    const onStorage = (e) => {
      if (e.key === LOCAL_CMS_KEY) setOverrides(readLocalCms());
    };
    let bc;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('ag_cms_sync');
      bc.onmessage = () => setOverrides(readLocalCms());
    }
    window.addEventListener('storage', onStorage);
    return () => {
      active = false;
      window.removeEventListener('storage', onStorage);
      if (bc) bc.close();
    };
  }, []);

  const siteContent = useMemo(() => mergeSiteContent(overrides), [overrides]);

  const saveSiteContentSection = async (sectionKey, value) => {
    const nextOverrides = { ...overrides, [sectionKey]: value };
    setOverrides(nextOverrides);
    try {
      localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify(nextOverrides));
      localStorage.setItem(CMS_SYNC_AT_KEY, String(Date.now()));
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
          if (res.status === 404) {
            return {
              ok: false,
              error:
                'Backend route /api/site-content (404) not active yet. Restart backend server (npm run dev:all) or git push to update Render.',
            };
          }
          return {
            ok: false,
            error: err.error || `Failed to save to server (HTTP ${res.status}).`,
          };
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
