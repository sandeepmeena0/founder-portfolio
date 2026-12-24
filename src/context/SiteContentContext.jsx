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
      'Explore custom AI agents, n8n workflows, Webflow/MERN web engineering, performance ads, SEO, and studio video production services.',
    keywords: 'AI automation services, Webflow agency, MERN development, digital marketing SEO, video production',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/portfolio': {
    title: 'Portfolio & Case Studies — Infotive Solutions',
    description:
      'Browse real AI agents, n8n automation systems, Webflow builds, MERN portals, and digital growth case studies across 11 countries.',
    keywords: 'AI automation case studies, Webflow portfolio, n8n project examples, Infotive Solutions work',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/ai-lab': {
    title: 'AI Lab & Live Prototypes — Avinash Gour',
    description:
      'Test interactive R&D prototypes for Voice-to-CRM agents, RAG knowledge advisors, and custom AI automation workflows live.',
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
      'Answer a few quick questions to generate a tailored AI automation, lead-capture, and digital growth roadmap in 2 minutes.',
    keywords: 'free AI growth plan, business automation roadmap, workflow audit',
    ogImage: '/avinash-gour.jpg',
    robots: 'index, follow',
  },
  '/tools/seo-checker': {
    title: 'Free Website SEO Checker — Infotive Solutions',
    description:
      'Instantly audit meta tags, heading hierarchy, canonical URLs, Open Graph previews, and technical SEO readiness for any website.',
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
      'Quickly look up hosting infrastructure, cloud provider, CDN network, DNS records, and tech stack details for any website domain.',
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
    description:
      'Tell Avinash Gour and Infotive Solutions what you want to automate, build, or scale. Fast response within 24 business hours.',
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
    metrics: [
      { val: '40+', label: 'Systems Deployed' },
      { val: '12K+', label: 'Hours Automated' },
      { val: '11', label: 'Countries Served' },
    ],
    testimonialsEyebrow: '',
    testimonialsTitle: '',
    testimonials: [
      {
        quote:
          '“Avinash and the Infotive team automated our entire HubSpot + Slack lead pipeline in 12 days. We saved 140+ hours in month one.”',
        author: 'Marcus Vance',
        role: 'COO, CloudScale SaaS (USA)',
      },
      {
        quote:
          '“Our new Webflow site paired with their RAG AI Advisor doubled our qualified demo bookings within 4 weeks of launch.”',
        author: 'Elena Rostova',
        role: 'Managing Partner, Apex FinTech (UK)',
      },
      {
        quote:
          '“Their combination of Video Production, Meta Ads, and WhatsApp automation delivered a 4.1x ROAS on our Dubai campaign.”',
        author: 'Tariq Al-Mansoor',
        role: 'Director, Horizon Properties (UAE)',
      },
    ],
  },
  about: {
    eyebrow: 'About The Founder & Team',
    headline: 'Building the AI-First Operating System for Modern Businesses.',
    bio: '',
    stats: [
      { val: '40+', label: 'Systems Shipped' },
      { val: '1,500+', label: 'Code of School Learners' },
      { val: '11', label: 'Countries Served' },
    ],
    missionEyebrow: '01 • Founder Thinking & Vision',
    missionHeading: 'The Mind Behind the Mission',
    missionPara1:
      'I believe modern businesses rarely suffer from a lack of effort—they suffer from fragmented tools, slow manual handoffs, and disconnected execution. My mission is to bring clarity, automation, and creative momentum under one roof so founders can focus on strategy and customers instead of repetitive ops.',
    missionPara2:
      'Whether it is an autonomous AI agent qualifying leads at midnight, a sub-second website, a performance ad funnel, or a brand film that builds instant credibility, I think in connected systems—not isolated deliverables.',
    philosophy:
      'Technology builds speed. Trust builds longevity. When AI and automation are designed with human judgment and transparency, businesses scale without losing their soul.',
    journey: [
      {
        year: '2017',
        title: 'First Steps in Code & Curiosity',
        desc: 'Started exploring programming, web fundamentals, and how software solves everyday problems.',
        lesson: 'Lesson: Strong fundamentals compound faster than chasing shortcuts.',
      },
      {
        year: '2018',
        title: 'Early Freelance & Client Projects',
        desc: 'Delivered first websites and digital setups for local businesses and growing creators.',
        lesson: 'Lesson: Listening to the customer matters more than showing off code.',
      },
      {
        year: '2020',
        title: 'Digital Marketing & Growth Foundations',
        desc: 'Expanded into performance ads, SEO, and online funnels during the digital-first shift.',
        lesson: 'Lesson: Great products stay invisible without distribution and storytelling.',
      },
      {
        year: '2021',
        title: 'Web, Product & Media Systems',
        desc: 'Built custom websites, landing pages, and video-led digital campaigns for early-stage startups.',
        lesson: 'Lesson: Fast, clean execution earns more trust than slide decks.',
      },
      {
        year: '2022',
        title: 'First Automation & AI Workflows',
        desc: 'Connected forms, CRMs, and marketing tools with no-code automation to save teams hours weekly.',
        lesson: 'Lesson: Removing repetitive work unlocks leverage no extra hire can match.',
      },
      {
        year: '2023',
        title: 'Founded Infotive Solutions',
        desc: 'Brought AI Automation, Website Development, Digital Marketing, and Video Production under one unified roof.',
        lesson: 'Lesson: Clients want one accountable partner, not four disconnected vendors.',
      },
      {
        year: '2024',
        title: 'Launched Code of School',
        desc: 'Created an EdTech ecosystem empowering 1,500+ learners with practical AI, Automation, and coding skills.',
        lesson: 'Lesson: Teaching sharpens your own systems thinking faster than anything else.',
      },
      {
        year: '2026',
        title: 'Autonomous AI Systems Globally',
        desc: '40+ enterprise AI agents, n8n/Make pipelines, and growth ecosystems deployed across 11 countries.',
        lesson: 'Lesson: Reliability and human guardrails beat flashy AI demos every time.',
      },
    ],
    principles: [
      { num: '01', title: 'Think Long Term', desc: 'Choose scalable architecture and lasting partnerships over short-term shortcuts.' },
      { num: '02', title: 'Build with Purpose', desc: 'Every workflow, website, or video must solve a real, measurable business problem.' },
      { num: '03', title: 'Trust Before Growth', desc: 'Honest communication and transparency always come before chasing bigger deals.' },
      { num: '04', title: 'Innovate Continuously', desc: 'Keep testing new AI models, automation tools, and creative formats every week.' },
      { num: '05', title: 'Focus on Real Impact', desc: 'Measure success by hours saved, leads converted, and revenue generated—never hype.' },
    ],
    teamRoles: [
      { role: 'Mentors & Advisors', focus: 'Industry leaders guiding long-term strategy, product discipline, and ethical AI adoption.' },
      { role: 'AI & Automation Team', focus: 'Engineers crafting RAG agents, n8n/Make pipelines, and fault-tolerant APIs.' },
      { role: 'Web, Growth & Video Crew', focus: 'Webflow/MERN developers, performance marketers, and creative filmmakers working as one.' },
      { role: 'Clients & Collaborators', focus: 'Founders across 11 countries co-creating systems that deliver real operational leverage.' },
    ],
  },
  expertise: {
    eyebrow: 'What We Do Best',
    headline: 'Four integrated capabilities under one roof.',
    subheadline:
      'Most agencies split technology, marketing, and creative into disconnected silos. Infotive Solutions unites AI Automation, Website Development, Digital Marketing, and Video Production into one cohesive growth engine.',
    stats: [
      { val: '4', label: 'Core Pillars' },
      { val: '14 Days', label: 'Avg. Sprint Delivery' },
      { val: '100%', label: 'Client Ownership' },
    ],
    pillars: [
      {
        num: '01',
        title: 'AI & Automation',
        metric: '140+ hrs/mo saved',
        img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fm=webp&fit=crop&w=1400&q=82',
        desc: 'We build production-grade AI agents (RAG chatbots, Voice-to-CRM, WhatsApp bots) and fault-tolerant n8n/Make pipelines with error-retry, logging, and human-in-the-loop approvals.',
        deliverables: [
          'Custom RAG Chatbots trained on your docs',
          'n8n & Make CRM / Slack orchestration',
          'WhatsApp & Web 24/7 lead qualification',
          'Voice-to-CRM & automated reporting',
        ],
        tools: ['OpenAI / Gemini', 'n8n & Make', 'Vector DB (RAG)', 'Python & Node APIs', 'WhatsApp Cloud'],
      },
      {
        num: '02',
        title: 'Website Development',
        metric: '3.4x conversion lift',
        img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fm=webp&fit=crop&w=1400&q=82',
        desc: 'Sub-second Webflow, React, and MERN stack websites engineered for conversion—complete with Schema.org JSON-LD, Lenis smooth scroll, and live API/AI integrations.',
        deliverables: [
          'Custom Webflow CMS & animated UI',
          'Full-stack React / MERN web apps',
          'Admin dashboards & client portals',
          'Technical SEO & Core Web Vitals (<1s)',
        ],
        tools: ['Webflow + CMS', 'React / Vite', 'MongoDB & Express', 'Tailwind CSS', 'JSON-LD Schema'],
      },
      {
        num: '03',
        title: 'Digital Marketing',
        metric: '3.5x–4.1x ad ROAS',
        img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fm=webp&fit=crop&w=1400&q=82',
        desc: 'Full-funnel performance marketing combining Meta Conversions API (CAPI), Google Search/YouTube Ads, technical SEO, and automated WhatsApp/email nurture sequences.',
        deliverables: [
          'Meta & Google performance ad campaigns',
          'Server-side CAPI & GA4 attribution',
          'Automated email & WhatsApp retargeting',
          'Conversion rate optimization & weekly KPIs',
        ],
        tools: ['Meta CAPI & Pixel', 'Google Ads', 'Technical SEO', 'Looker Studio', 'CRM Funnels'],
      },
      {
        num: '04',
        title: 'Video Production',
        metric: '1.2M+ organic views',
        img: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fm=webp&fit=crop&w=1400&q=82',
        desc: 'End-to-end video production from 3-second hook scripting and studio shoots to high-retention Reels, brand films, and motion graphics built to convert cold traffic.',
        deliverables: [
          'Flagship brand films & founder stories',
          'Monthly Reels, Shorts & LinkedIn clips',
          'Motion graphics & UI product explainers',
          '3-second hook variations for paid ads',
        ],
        tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Hook Scripting', 'Sound Design'],
      },
    ],
  },
  portfolioMeta: {
    eyebrow: 'Selected Work • 2023–2026',
    headline: 'Systems built to perform in the real world.',
    subheadline:
      'Every project combines engineering rigor, measurable ROI, and sleek execution across AI, Web, Marketing, and Video.',
    stats: [
      { val: '40+', label: 'Production Systems' },
      { val: '12,000+', label: 'Hours Automated' },
      { val: '3.5x', label: 'Avg. Campaign ROAS' },
      { val: '11', label: 'Countries Served' },
    ],
    ctaHeading: 'Have a project that deserves this level of execution?',
    ctaSub: 'Talk directly with Avinash Gour & the Infotive Solutions engineering team.',
  },
  aiLabMeta: {
    eyebrow: 'Experimental R&D Lab',
    headline: "Where tomorrow's autonomous tools are prototyped.",
    subheadline:
      'Internal agents, automation experiments, and AI utilities built by Avinash Gour & the Infotive Solutions lab before rolling out to clients.',
    ctaHeading: 'Want a custom AI prototype?',
    ctaSub: 'We ship working MVP agents in 7–14 days.',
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
    footerCopyright: '',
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
  home: {
    ...DEFAULT_SITE_CONTENT.home,
    ...(overrides.home || {}),
    metrics:
      Array.isArray(overrides.home?.metrics) && overrides.home.metrics.length > 0
        ? overrides.home.metrics
        : DEFAULT_SITE_CONTENT.home.metrics,
    testimonials:
      Array.isArray(overrides.home?.testimonials) && overrides.home.testimonials.length > 0
        ? overrides.home.testimonials
        : DEFAULT_SITE_CONTENT.home.testimonials,
  },
  about: {
    ...DEFAULT_SITE_CONTENT.about,
    ...(overrides.about || {}),
    stats:
      Array.isArray(overrides.about?.stats) && overrides.about.stats.length > 0
        ? overrides.about.stats
        : DEFAULT_SITE_CONTENT.about.stats,
    journey:
      Array.isArray(overrides.about?.journey) && overrides.about.journey.length > 0
        ? overrides.about.journey
        : DEFAULT_SITE_CONTENT.about.journey,
    principles:
      Array.isArray(overrides.about?.principles) && overrides.about.principles.length > 0
        ? overrides.about.principles
        : DEFAULT_SITE_CONTENT.about.principles,
    teamRoles:
      Array.isArray(overrides.about?.teamRoles) && overrides.about.teamRoles.length > 0
        ? overrides.about.teamRoles
        : DEFAULT_SITE_CONTENT.about.teamRoles,
  },
  expertise: {
    ...DEFAULT_SITE_CONTENT.expertise,
    ...(overrides.expertise || {}),
    stats:
      Array.isArray(overrides.expertise?.stats) && overrides.expertise.stats.length > 0
        ? overrides.expertise.stats
        : DEFAULT_SITE_CONTENT.expertise.stats,
    pillars:
      Array.isArray(overrides.expertise?.pillars) && overrides.expertise.pillars.length > 0
        ? overrides.expertise.pillars
        : DEFAULT_SITE_CONTENT.expertise.pillars,
  },
  portfolioMeta: {
    ...DEFAULT_SITE_CONTENT.portfolioMeta,
    ...(overrides.portfolioMeta || {}),
    stats:
      Array.isArray(overrides.portfolioMeta?.stats) && overrides.portfolioMeta.stats.length > 0
        ? overrides.portfolioMeta.stats
        : DEFAULT_SITE_CONTENT.portfolioMeta.stats,
  },
  aiLabMeta: {
    ...DEFAULT_SITE_CONTENT.aiLabMeta,
    ...(overrides.aiLabMeta || {}),
  },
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

  const saveSiteContentBundle = async (updatesObj) => {
    if (!updatesObj || typeof updatesObj !== 'object') return { ok: true };
    const nextOverrides = { ...overrides, ...updatesObj };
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
          body: JSON.stringify({ data: updatesObj }),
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
        return { ok: false, error: 'Backend server unreachable. Changes not saved to database.' };
      }
    }
    return { ok: true };
  };

  const saveSiteContentSection = async (sectionKey, value) =>
    saveSiteContentBundle({ [sectionKey]: value });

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
      value={{
        siteContent,
        saveSiteContentSection,
        saveSiteContentBundle,
        resetAllSiteContent,
        isPageHidden,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => useContext(SiteContentContext);
