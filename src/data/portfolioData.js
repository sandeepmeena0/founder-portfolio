export const FOUNDER_INFO = {
  name: 'Avinash Gour',
  title: 'Founder & AI Automation Architect',
  company: 'Infotive Solutions',
  location: 'India • Serving Global Enterprises',
  headline: 'Architecting Autonomous AI Systems That Scale Businesses.',
  subheadline:
    'I lead a specialized team at Infotive Solutions delivering AI Automation, Website Development, Digital Marketing, and Video Production for modern, high-growth brands.',
  image: '/avinash-gour.jpg',
};

export const VENTURES = [
  {
    name: 'Infotive Solutions',
    role: 'Founder & CEO',
    tagline: 'AI Agents, Enterprise Automation & Custom Web Engineering',
    metric: '40+ Systems Deployed',
    badge: 'Core Agency',
    url: 'https://infotivesolutions.com/',
  },
  {
    name: 'Code of School',
    role: 'Founder & Managing Director',
    tagline: 'Practical AI, Automation & Modern Tech Education Ecosystem',
    metric: '1,500+ Learners',
    badge: 'EdTech Venture',
    url: 'https://www.codeofschool.com/',
  },
  {
    name: 'Webflow + AI Stack',
    role: 'Lead Architect',
    tagline: 'Interactive Webflow frontends wired directly to LLM backends',
    metric: '3.4x Avg. Conversion',
    badge: 'Digital Experience',
    url: 'https://portfolio.infotivesolutions.com/',
  },
];

export const HOW_I_WORK = [
  {
    id: 'understand',
    number: '01',
    title: 'Understand',
    subtitle: 'Deep-Dive Operational Audit',
    description:
      'We map your existing bottlenecks, manual handoffs, CRM data silos, and customer touchpoints to pinpoint where AI and automation create immediate leverage.',
    deliverables: ['Workflow Audit Map', 'ROI & Feasibility Matrix', 'Data Readiness Check'],
  },
  {
    id: 'plan',
    number: '02',
    title: 'Plan',
    subtitle: 'Modular System Architecture',
    description:
      'Before writing a single line of code, we design a fault-tolerant blueprint connecting your Webflow frontend, automation orchestrators, and AI agents.',
    deliverables: ['System Blueprint', 'API & LLM Selection', 'Security & Guardrails'],
  },
  {
    id: 'build',
    number: '03',
    title: 'Build',
    subtitle: 'Rapid Engineering & Integration',
    description:
      'Our team builds custom AI agents, n8n/Make pipelines, and responsive Webflow interfaces in tight weekly sprints with live staging previews.',
    deliverables: ['Custom AI Agents', 'Automated Pipelines', 'Webflow CMS & UI'],
  },
  {
    id: 'launch',
    number: '04',
    title: 'Launch',
    subtitle: 'Deploy, Monitor & Scale',
    description:
      'We ship to production with real-time observability, team training, and continuous optimization so your systems run autonomously 24/7.',
    deliverables: ['Production Deployment', 'Team Playbooks', '24/7 Telemetry'],
  },
];

export const CHALLENGES = [
  {
    id: 'manual-ops',
    label: 'Manual Repetitive Workflows',
    painPoint: 'Your team spends hours copying data between emails, spreadsheets, and CRMs.',
    solutionTitle: 'Autonomous Multi-Step Orchestration',
    solutionSummary:
      'We deploy event-driven n8n & Python pipelines with AI classification that automatically parse, enrich, and sync data across your entire stack in seconds.',
    stack: ['n8n', 'OpenAI / Claude', 'Webhooks', 'CRM API'],
    impactMetric: '85% reduction in manual ops time',
  },
  {
    id: 'lead-conversion',
    label: 'Slow Lead Response & Drop-off',
    painPoint: 'Inbound leads wait hours for a reply, causing high-intent prospects to go cold.',
    solutionTitle: '24/7 AI Qualification & Booking Agent',
    solutionSummary:
      'An intelligent conversational agent embedded on your Webflow site that qualifies visitors, answers technical questions, and books calendar slots instantly.',
    stack: ['Custom RAG', 'Webflow', 'Cal.com / HubSpot', 'Streaming LLM'],
    impactMetric: '3.2x faster lead-to-meeting speed',
  },
  {
    id: 'disconnected-stack',
    label: 'Disconnected Tools & Data Silos',
    painPoint: 'Marketing, sales, and fulfillment tools do not talk to each other.',
    solutionTitle: 'Unified AI Middleware & Sync Engine',
    solutionSummary:
      'A central API & webhook backbone that unifies Notion, Slack, Stripe, and your database into one real-time source of truth.',
    stack: ['Make / n8n', 'REST & GraphQL', 'PostgreSQL', 'Slack Bots'],
    impactMetric: '100% real-time cross-team visibility',
  },
  {
    id: 'static-web',
    label: 'Static, Low-Converting Website',
    painPoint: 'Your website looks generic and fails to communicate complex AI/tech value.',
    solutionTitle: 'High-Velocity Webflow + Interactive AI UX',
    solutionSummary:
      'We engineer bespoke, ultra-smooth Webflow experiences with interactive calculators, AI demos, and CMS-driven case studies.',
    stack: ['Webflow', 'GSAP / Motion', 'Custom JS', 'AI Widgets'],
    impactMetric: '2.8x lift in qualified inbound demos',
  },
  {
    id: 'marketing-video',
    label: 'Low Brand Reach & Video Engagement',
    painPoint: 'Your brand struggles to stand out with static creatives and low ad ROAS.',
    solutionTitle: 'Performance Marketing + High-Impact Video Production',
    solutionSummary:
      'We combine scroll-stopping video production (brand films, reels, motion graphics) with data-driven digital marketing funnels and automated retargeting.',
    stack: ['Video Production', 'Meta & Google Ads', 'Motion Graphics', 'Funnel Automation'],
    impactMetric: '3.5x higher engagement & ad ROAS',
  },
];

export const MAP_NODES = [
  { id: 'india', city: 'Indore / Bengaluru', country: 'India', x: 50, y: 46, isHub: true, projects: 24, focus: 'Core AI, Automation & Web Engineering Hub' },
  { id: 'usa', city: 'San Francisco / NY', country: 'USA', x: 14, y: 34, projects: 12, focus: 'Enterprise LLM Workflows & SaaS Ops' },
  { id: 'uk', city: 'London', country: 'UK', x: 35, y: 24, projects: 8, focus: 'B2B Automation, Webflow & FinTech AI' },
  { id: 'uae', city: 'Dubai', country: 'UAE', x: 36, y: 56, projects: 9, focus: 'Real Estate AI Agents & Video Production' },
  { id: 'sg', city: 'Singapore', country: 'Singapore', x: 70, y: 60, projects: 6, focus: 'E-Commerce & Logistics Automation' },
  { id: 'au', city: 'Sydney', country: 'Australia', x: 84, y: 72, projects: 5, focus: 'Digital Marketing & CRM Orchestration' },
  { id: 'ca', city: 'Toronto', country: 'Canada', x: 20, y: 18, projects: 4, focus: 'AI Chatbots & Growth Funnels' },
  { id: 'de', city: 'Berlin', country: 'Germany', x: 48, y: 20, projects: 5, focus: 'Industrial AI & API Middleware' },
  { id: 'ch', city: 'Zurich', country: 'Switzerland', x: 44, y: 30, projects: 3, focus: 'FinTech Automation & RAG Systems' },
  { id: 'jp', city: 'Tokyo', country: 'Japan', x: 82, y: 36, projects: 4, focus: 'Web Engineering & AI Workflows' },
  { id: 'sa', city: 'Riyadh', country: 'Saudi Arabia', x: 26, y: 50, projects: 4, focus: 'Digital Marketing & Video Campaigns' },
];

export const CASE_STUDIES = [
  {
    title: 'Autonomous Inbound & CRM Engine',
    client: 'US B2B SaaS Platform',
    category: 'AI Agents + n8n',
    metric: '140+ hrs/mo saved',
    description: 'Built an AI lead-enrichment and personalized outreach pipeline connected directly to HubSpot and Slack.',
  },
  {
    title: 'Webflow + AI Knowledge Assistant',
    client: 'FinTech Advisory (UK)',
    category: 'Webflow + RAG',
    metric: '+210% Demo Bookings',
    description: 'Redesigned their entire web presence in Webflow with an embedded RAG chatbot trained on 500+ compliance docs.',
  },
  {
    title: 'End-to-End Operations Autopilot',
    client: 'D2C Logistics Brand (UAE)',
    category: 'Automation',
    metric: '99.4% Order Accuracy',
    description: 'Automated invoice parsing, WhatsApp order updates, and inventory alerts using Make, OpenAI, and custom APIs.',
  },
  {
    title: 'MERN Client Portal & Lead CRM',
    client: 'Global Consulting Agency (Singapore)',
    category: 'Website Development',
    metric: '3.2x Faster Delivery',
    description: 'Engineered a full-stack React, Node.js, and MongoDB client dashboard with automated reporting and billing sync.',
  },
  {
    title: 'Performance Ads + Video Funnel',
    client: 'Luxury Real Estate Group (Dubai)',
    category: 'Digital Marketing',
    metric: '4.1x Ad ROAS',
    description: 'Combined Meta & Google Ads with high-retention reels and automated WhatsApp follow-ups to triple site visits.',
  },
  {
    title: 'Executive Brand Film & Reels Engine',
    client: 'SaaS Founder & EdTech Brand (India)',
    category: 'Video Production',
    metric: '1.2M+ Organic Views',
    description: 'Scripted, shot, and edited 30+ short-form reels and flagship brand films driving inbound consulting calls.',
  },
];

export const AI_LAB_ITEMS = [
  {
    name: 'Voice-to-CRM Agent',
    status: 'Live Prototype',
    desc: 'Transcribes founder voice notes on WhatsApp and updates Notion tasks & CRM deals automatically.',
  },
  {
    name: 'Webflow CMS Auto-Publisher',
    status: 'Internal Tool',
    desc: 'Turns raw Loom/video transcripts into SEO-structured Webflow blog posts with custom thumbnails.',
  },
  {
    name: 'Multi-Agent QA Swarm',
    status: 'R&D',
    desc: 'Autonomous browser + API testing agents that verify automation webhooks before deployment.',
  },
  {
    name: 'AI Ad Creative Analyzer',
    status: 'Live Prototype',
    desc: 'Scores video ad hooks in the first 3 seconds and suggests higher-converting opening frames.',
  },
  {
    name: 'WhatsApp Invoice & Receipt OCR',
    status: 'Production Ready',
    desc: 'Extracts vendor totals, GST/tax, and line items from photos sent on WhatsApp straight into Google Sheets.',
  },
  {
    name: 'Code of School AI Tutor',
    status: 'EdTech Lab',
    desc: 'Interactive coding mentor helping 1,500+ students debug JavaScript, Python, and n8n workflows.',
  },
];

export const INSIGHTS = [
  {
    tag: 'Architecture',
    readTime: '5 min read',
    title: 'Why 80% of AI Chatbots Fail (And How RAG + Guardrails Fix It)',
    date: 'Dec 2026',
  },
  {
    tag: 'Automation',
    readTime: '4 min read',
    title: 'n8n vs Make vs Custom Python: Choosing the Right Orchestrator',
    date: 'Nov 2026',
  },
  {
    tag: 'Webflow',
    readTime: '6 min read',
    title: 'Connecting Webflow Forms to Autonomous AI Qualification Pipelines',
    date: 'Oct 2026',
  },
  {
    tag: 'Digital Marketing',
    readTime: '5 min read',
    title: 'How Meta CAPI + Automated WhatsApp Follow-Ups Double Your Ad ROAS',
    date: 'Sep 2026',
  },
  {
    tag: 'Video Production',
    readTime: '4 min read',
    title: 'The 3-Second Hook Formula Behind 1M+ B2B Founder Reels',
    date: 'Aug 2026',
  },
  {
    tag: 'MERN Stack',
    readTime: '7 min read',
    title: 'Designing Sub-Second Full-Stack Dashboards with React, Express & MongoDB',
    date: 'Jul 2026',
  },
];
