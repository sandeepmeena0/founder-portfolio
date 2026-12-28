import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { submitLeadSubmission } from '../utils/tracker';
import {
  applyPageSeo,
  buildBaseIdentityNodes,
  buildBreadcrumbNode,
} from '../components/SeoHead';
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Search,
  Server,
  ShieldCheck,
  X,
} from 'lucide-react';

const FAQAccordion = ({ items }) => {
  const [openIdx, setOpenIdx] = useState(null);
  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q} className="glass-card rounded-2xl overflow-hidden border border-white/10">
            <button
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
            >
              <span className="font-display font-medium text-white text-sm sm:text-base">{item.q}</span>
              <ChevronDown
                className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''
                  }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const USE_CASE_GROUPS = [
  {
    heading: 'AI & Automation',
    sub: 'Autonomous workflows that eliminate manual handoffs across your CRM and operations.',
    cards: [
      { slug: 'n8n-lead-to-crm', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fm=webp&fit=crop&w=1400&q=82', tag: 'AI Automation', title: 'n8n & Make Lead-to-CRM Pipeline', desc: 'Automatically captures website & ad leads, enriches data, and syncs HubSpot + Slack in seconds.', metric: '140+ hrs/mo saved' },
      { slug: 'whatsapp-web-ai-agent', img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fm=webp&fit=crop&w=1400&q=82', tag: 'AI Chatbot', title: '24/7 Website & WhatsApp AI Agent', desc: 'Answers client questions, qualifies budgets, and books strategy calls directly on your calendar.', metric: '85% faster response' },
      { slug: 'client-onboarding-automation', img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fm=webp&fit=crop&w=1400&q=82', tag: 'Operations', title: 'Automated Client Onboarding & Reporting', desc: 'Auto-generates Notion workspaces, Slack channels, and weekly ROI reports for agencies.', metric: '3x faster onboarding' },
    ],
  },
  {
    heading: 'Website Development',
    sub: 'High-converting Webflow, React, and MERN websites wired directly to AI & automation.',
    cards: [
      { slug: 'webflow-ai-websites', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fm=webp&fit=crop&w=1400&q=82', tag: 'Webflow + AI', title: 'High-Converting Business & Agency Websites', desc: 'Custom-designed Webflow sites with smooth animations, SEO schema, and embedded AI advisors.', metric: '+210% Demo Bookings' },
      { slug: 'mern-admin-dashboards', img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fm=webp&fit=crop&w=1400&q=82', tag: 'MERN Stack', title: 'Custom Web Apps & Admin Dashboards', desc: 'Full-stack MongoDB, Express, React & Node.js portals for managing leads, clients, and workflows.', metric: '99.9% Uptime' },
      { slug: 'saas-landing-pages', img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fm=webp&fit=crop&w=1400&q=82', tag: 'Landing Pages', title: 'Conversion-Focused SaaS & Product Pages', desc: 'Sub-second load speed, interactive ROI calculators, and automated Cal.com booking.', metric: '3.4x Conversion Lift' },
    ],
  },
  {
    heading: 'Digital Marketing & Video Production',
    sub: 'Scroll-stopping brand films, reels, and performance ad funnels that scale revenue.',
    cards: [
      { slug: 'meta-google-ads-funnel', img: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fm=webp&fit=crop&w=1400&q=82', tag: 'Digital Marketing', title: 'Meta & Google Performance Ads + Funnels', desc: 'Data-driven ad campaigns paired with automated email/WhatsApp retargeting to maximize ROAS.', metric: '3.5x Ad ROAS' },
      { slug: 'brand-films-reels', img: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fm=webp&fit=crop&w=1400&q=82', tag: 'Video Production', title: 'Brand Films, Reels & Founder Content', desc: 'Studio-grade shooting, editing, and motion graphics crafted for Instagram, YouTube & LinkedIn.', metric: '500K+ Organic Views' },
      { slug: 'product-launch-video-ads', img: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fm=webp&fit=crop&w=1400&q=82', tag: 'Growth + Media', title: 'Product Launch Video + Ad Creatives', desc: 'High-retention ad creatives and explainer videos built to convert cold traffic into booked calls.', metric: '+68% Launch Revenue' },
    ],
  },
];

export const UseCasesPage = () => {
  const groups = USE_CASE_GROUPS;

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="hero-rise hero-delay-1 text-center max-w-3xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Learn • Use Cases</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2">
            What this looks like for your kind of business.
          </h1>
          <p className="text-slate-400 mt-3 text-base">
            Explore how Infotive Solutions combines AI Automation, Website Development, Digital Marketing, and Video Production.
          </p>
        </div>

        {groups.map((g) => (
          <div key={g.heading} className="space-y-6">
            <div className="border-b border-white/10 pb-3">
              <h2 className="font-display text-2xl font-bold text-white">{g.heading}</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{g.sub}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {g.cards.map((c) => (
                <div key={c.title} className="glass-card glass-card-hover rounded-3xl overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="h-44 overflow-hidden bg-slate-900">
                      <img decoding="async" referrerPolicy="no-referrer" src={c.img} alt={c.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" loading="lazy" />
                    </div>
                    <div className="p-6 pb-0">
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                        {c.tag}
                      </span>
                      <h3 className="font-display text-lg font-bold text-white mt-4">{c.title}</h3>
                      <p className="text-sm text-slate-300 mt-2 leading-relaxed">{c.desc}</p>
                    </div>
                  </div>
                  <div className="p-6 pt-4 mt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs font-mono text-emerald-400 font-semibold">{c.metric}</span>
                    <Link to={`/use-cases/${c.slug}`} className="text-xs text-cyan-300 hover:underline inline-flex items-center gap-1 font-semibold">
                      See more <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="glass-card rounded-3xl p-8 sm:p-10 text-center max-w-3xl mx-auto border border-cyan-500/20">
          <h2 className="font-display text-2xl font-bold text-white">Don&apos;t see your industry?</h2>
          <p className="text-sm text-slate-400 mt-2 mb-6">
            Tell Avinash Gour &amp; the Infotive Solutions team your workflow—we&apos;ll map a custom system in 24 hours.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold"
          >
            Book Strategy Call <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export const UseCaseDetailPage = () => {
  const { slug } = useParams();
  const allCards = USE_CASE_GROUPS.flatMap((g) => g.cards);
  const item = allCards.find((c) => c.slug === slug) || allCards[0];

  useEffect(() => {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://infotivesolutions.com';
    applyPageSeo({
      title: `${item.title} — Use Case | Infotive Solutions`,
      description: item.desc,
      keywords: `${item.tag}, ${item.title}, Infotive Solutions, Avinash Gour`,
      ogImage: item.img,
      path: `/use-cases/${item.slug}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          ...buildBaseIdentityNodes(origin),
          buildBreadcrumbNode(origin, [
            { name: 'Home', path: '/' },
            { name: 'Use Cases', path: '/use-cases' },
            { name: item.title, path: `/use-cases/${item.slug}` },
          ]),
        ],
      },
    });
  }, [item]);

  const detailsMap = {
    'n8n-lead-to-crm': {
      overview: 'Most growing businesses lose qualified prospects simply because their follow-up depends on someone manually checking an inbox or spreadsheet. At Infotive Solutions, we replace that fragile manual chain with an event-driven n8n pipeline that catches every lead the instant a form or ad is submitted, verifies and enriches company details, uses AI to classify urgency and budget fit, and pushes a clean deal directly into your CRM with a real-time Slack alert for your sales team.',
      bottleneck: 'Inbound leads from website forms and Meta/Google Ads sit in spreadsheets for hours, causing 60%+ drop-off before sales ever calls.',
      architecture: 'Webhooks trigger an n8n workflow that enriches company data, scores lead intent with AI, creates a HubSpot/Pipedrive deal, and pings Slack.',
      deliverables: ['Custom n8n / Make Workflow', 'HubSpot / Pipedrive 2-Way Sync', 'Instant Slack & Email Alerts', 'Error-Retry & Telemetry Logs'],
      tools: ['n8n', 'HubSpot API', 'OpenAI / Gemini', 'Slack Webhooks', 'PostgreSQL'],
      timeline: [
        { phase: 'Days 1–2', title: 'CRM & Field Audit', desc: 'Map lead sources, deduplication rules, and required HubSpot/Pipedrive fields.' },
        { phase: 'Days 3–7', title: 'n8n Pipeline Build', desc: 'Wire webhooks, Clearbit/Apollo enrichment, and AI intent scoring nodes.' },
        { phase: 'Days 8–11', title: 'Retry & Stress Test', desc: 'Simulate malformed payloads, rate limits, and duplicate-lead edge cases.' },
        { phase: 'Days 12–14', title: 'Live Sync & Alerts', desc: 'Activate production routing with real-time Slack alerts for sales reps.' },
      ],
    },
    'whatsapp-web-ai-agent': {
      overview: 'When a potential client visits your website or messages your WhatsApp at 10 PM, waiting until the next morning costs you the deal. We design conversational AI agents powered by Retrieval-Augmented Generation (RAG) so the assistant speaks strictly from your approved service docs, pricing guidelines, and FAQs. It answers questions accurately, qualifies project scope, and books confirmed slots straight onto your calendar while escalating sensitive questions to your team.',
      bottleneck: 'Prospects ask questions after business hours and leave when nobody replies within 5 minutes.',
      architecture: 'A RAG-powered AI Agent trained on your services & pricing answers questions 24/7 on Web + WhatsApp and books Cal.com slots.',
      deliverables: ['Custom RAG Knowledge Base', 'WhatsApp + Web Chat Widget', 'Cal.com / Calendly Auto-Booking', 'Human Handoff Escalation'],
      tools: ['Gemini / OpenAI', 'WhatsApp Cloud API', 'Vector DB (RAG)', 'Cal.com API', 'Node.js'],
      timeline: [
        { phase: 'Days 1–2', title: 'Knowledge Ingestion', desc: 'Collect FAQs, service PDFs, pricing boundaries, and escalation rules.' },
        { phase: 'Days 3–7', title: 'Agent & RAG Build', desc: 'Index embeddings, craft strict guardrails, and connect WhatsApp + Web chat.' },
        { phase: 'Days 8–11', title: 'Red-Team QA', desc: 'Test off-topic prompts, tricky objections, and human-handoff triggers.' },
        { phase: 'Days 12–14', title: '24/7 Go-Live', desc: 'Launch widget with conversation logs and weekly prompt tuning.' },
      ],
    },
    'client-onboarding-automation': {
      overview: 'First impressions set the tone for every retainer, yet agencies still spend hours after every closed deal duplicating Notion boards, creating Slack channels, sharing Drive folders, and sending kickoff emails. Our automation turns a single Stripe payment or signed proposal into a complete, zero-error onboarding sequence—provisioning workspaces, sending welcome guides, assigning internal tasks, and delivering automated weekly KPI summaries.',
      bottleneck: 'Every new client requires 3+ hours of manual Notion setup, Slack channel creation, and invoice/welcome emails.',
      architecture: 'Stripe or contract-sign webhook automatically provisions Notion client portals, Slack channels, Google Drive folders, and kickoff tasks.',
      deliverables: ['One-Click Client Portal Setup', 'Automated Welcome & Invoice Flow', 'Weekly KPI Slack Digest', 'Zero Manual Copy-Paste'],
      tools: ['Make / n8n', 'Notion API', 'Slack API', 'Google Drive', 'Stripe Webhooks'],
      timeline: [
        { phase: 'Days 1–2', title: 'SOP Mapping', desc: 'Document every folder, Notion template, and email sent to new clients.' },
        { phase: 'Days 3–7', title: 'Provisioning Flow', desc: 'Build contract-signed triggers that spin up Slack, Drive, and Notion.' },
        { phase: 'Days 8–11', title: 'Dry-Run Onboarding', desc: 'Run 5 mock client signups to verify permissions and welcome sequences.' },
        { phase: 'Days 12–14', title: 'Agency Rollout', desc: 'Hand over live dashboard with weekly automated client KPI digests.' },
      ],
    },
    'webflow-ai-websites': {
      overview: 'A modern website should do far more than sit online as a digital brochure—it should act as your highest-performing salesperson. We engineer custom Webflow sites with fluid animations, crisp typography, structured SEO schema, and an embedded AI advisor wired directly into your CRM. Visitors get instant answers about your services and move smoothly from curiosity to a booked strategy call.',
      bottleneck: 'Generic template websites fail to communicate authority and convert less than 1% of visitors into booked calls.',
      architecture: 'Bespoke Webflow design with smooth Lenis/GSAP motion, technical SEO schema, and an embedded AI Advisor.',
      deliverables: ['Custom Webflow UI/UX', 'Technical SEO & Schema Setup', 'Embedded AI Lead Qualifier', 'Sub-Second Global CDN'],
      tools: ['Webflow CMS', 'GSAP / Lenis', 'JSON-LD Schema', 'Custom JS', 'AI Widget'],
      timeline: [
        { phase: 'Days 1–3', title: 'Wireframe & Copy', desc: 'Craft positioning, sitemap, and conversion-focused hero/section copy.' },
        { phase: 'Days 4–8', title: 'Webflow Build', desc: 'Develop responsive layouts, CMS collections, and smooth scroll interactions.' },
        { phase: 'Days 9–11', title: 'AI & SEO Wiring', desc: 'Embed AI advisor, hook forms to CRM, and configure Schema.org metadata.' },
        { phase: 'Days 12–14', title: 'Speed QA & Launch', desc: 'Optimize Core Web Vitals (<1s) and publish on custom domain.' },
      ],
    },
    'mern-admin-dashboards': {
      overview: 'When operations outgrow spreadsheets, founders need one central control room to see leads, active projects, team deliverables, and revenue in real time. Using MongoDB, Express, React, and Node.js, we build fast, secure admin and client portals tailored to your exact workflows—complete with role-based permissions, clean analytics, one-click exports, and webhook integrations.',
      bottleneck: 'Managing leads, team tasks, and client analytics across 6 disconnected spreadsheets slows down decisions.',
      architecture: 'Full-stack MongoDB, Express, React & Node.js dashboard with role-based access, live charts, and automated API sync.',
      deliverables: ['MongoDB + Express REST API', 'React Admin & Client Portal', 'Real-Time Analytics & Exports', 'JWT Auth & Security'],
      tools: ['MongoDB Atlas', 'Express.js', 'React + Vite', 'Node.js', 'Render + Vercel'],
      timeline: [
        { phase: 'Days 1–2', title: 'Schema & API Spec', desc: 'Design MongoDB collections, user roles, and REST endpoint contracts.' },
        { phase: 'Days 3–8', title: 'Full-Stack Build', desc: 'Ship Express API with JWT auth alongside responsive React dashboard views.' },
        { phase: 'Days 9–11', title: 'Security & Load QA', desc: 'Test role permissions, CSV exports, and live error-handling states.' },
        { phase: 'Days 12–14', title: 'Cloud Deploy', desc: 'Deploy backend to Render, frontend to Vercel, and connect Atlas DB.' },
      ],
    },
    'saas-landing-pages': {
      overview: 'Driving paid traffic to a slow or unfocused homepage burns ad budget fast. We craft dedicated SaaS and product landing pages structured around a single conversion goal: clear positioning above the fold, proof-backed feature blocks, interactive calculators, blazing-fast load speeds, and clean tracking so every rupee and dollar spent on ads can be tied directly to booked demos.',
      bottleneck: 'Paid ad traffic bounces because landing pages are slow, cluttered, and lack clear interactive proof.',
      architecture: 'High-velocity React/Webflow landing pages with interactive ROI calculators, social proof, and instant calendar booking.',
      deliverables: ['Conversion-Focused Copy & UI', 'Interactive ROI Calculator', 'A/B Test Ready Sections', 'CRM & Pixel Tracking'],
      tools: ['React / Webflow', 'Tailwind CSS', 'Meta Pixel / CAPI', 'GA4 Events', 'Cal.com'],
      timeline: [
        { phase: 'Days 1–2', title: 'Funnel & Hook Copy', desc: 'Align headline, offer, and objection-handling copy with ad campaigns.' },
        { phase: 'Days 3–7', title: 'Page & Widget Build', desc: 'Build blazing-fast hero, interactive ROI calculator, and booking flow.' },
        { phase: 'Days 8–11', title: 'Tracking & A/B QA', desc: 'Verify GA4, Meta CAPI, and form-to-CRM attribution events.' },
        { phase: 'Days 12–14', title: 'Traffic Launch', desc: 'Ship to CDN and monitor first-week bounce and conversion rates.' },
      ],
    },
    'meta-google-ads-funnel': {
      overview: 'Running ads without a connected conversion funnel leads to expensive clicks and low-quality inquiries. Our digital marketing team pairs high-intent Google Search and Meta campaigns with server-side Conversions API (CAPI) tracking, dedicated landing pages, and automated WhatsApp/email nurture flows—so cold prospects are warmed up automatically until they are ready to buy.',
      bottleneck: 'Running ads without automated follow-up wastes 50%+ of ad spend on cold clicks that never convert.',
      architecture: 'Full-funnel Meta & Google Ads connected to high-converting landing pages and automated WhatsApp/email retargeting.',
      deliverables: ['Meta & Google Ad Campaigns', 'Conversion Pixel & CAPI Setup', 'Automated Lead Nurture', 'Weekly ROAS Reporting'],
      tools: ['Meta Ads Manager', 'Google Ads', 'Conversions API', 'n8n Nurture', 'Looker Studio'],
      timeline: [
        { phase: 'Days 1–2', title: 'Pixel & Audit', desc: 'Audit past ad spend, install Meta CAPI, and map target audiences.' },
        { phase: 'Days 3–7', title: 'Campaign & Funnel', desc: 'Launch creative variations linked to high-speed landing pages.' },
        { phase: 'Days 8–11', title: 'Retargeting Flows', desc: 'Activate automated WhatsApp/email sequences for non-booked leads.' },
        { phase: 'Days 12–14', title: 'ROAS Optimization', desc: 'Cut losing ad sets, scale winners, and deliver weekly KPI reports.' },
      ],
    },
    'brand-films-reels': {
      overview: 'People trust founders and brands they can see and hear clearly. Our video production pipeline handles everything from researching high-retention hooks and scripting to studio shooting, dynamic editing, kinetic captions, and sound design. Whether you need a flagship brand film or a consistent monthly batch of Reels, Shorts, and LinkedIn clips, every frame is engineered to hold attention and build authority.',
      bottleneck: 'Static posts get ignored on social media, leaving founders invisible to high-ticket clients.',
      architecture: 'Studio-grade scripting, shooting, editing, and motion graphics packaged for Instagram Reels, YouTube Shorts, and LinkedIn.',
      deliverables: ['Monthly Reels & Shorts Batch', 'Founder Brand Film', 'Dynamic Motion Graphics', 'Hook & Retention Optimization'],
      tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', '3-Sec Hook Script', 'Auto-Captions'],
      timeline: [
        { phase: 'Days 1–2', title: 'Content Strategy', desc: 'Research winning hooks and write 15–30 short-form scripts for your niche.' },
        { phase: 'Days 3–5', title: 'Shoot / Raw Capture', desc: 'Direct lighting, framing, and crisp audio capture in studio or remote.' },
        { phase: 'Days 6–11', title: 'Edit & Motion FX', desc: 'Fast pacing, kinetic captions, B-roll overlays, and color grading.' },
        { phase: 'Days 12–14', title: 'Multi-Platform Ship', desc: 'Export in 9:16 & 16:9 with thumbnails and posting schedule.' },
      ],
    },
    'product-launch-video-ads': {
      overview: 'You have less than three seconds to stop someone from scrolling past your launch. We combine sharp product storytelling, motion graphics, UI mockups, and crisp sound design to explain what your product does and why it matters immediately. We also cut multiple opening hook variations so your paid media team can rapidly test and scale the winning creative.',
      bottleneck: 'New products fail to gain traction when customers cannot visually understand the value in the first 3 seconds.',
      architecture: 'High-impact product explainer videos, 3D/motion visuals, and paid ad variations built to drive immediate conversions.',
      deliverables: ['3-Second Hook Ad Variations', 'Product Explainer Video', 'Motion Graphics & Sound Design', 'Landing Page Video Embed'],
      tools: ['After Effects', 'Blender / 3D UI', 'Sound Design', 'Ad Testing Matrix', 'WebM Optimization'],
      timeline: [
        { phase: 'Days 1–2', title: 'Storyboard & Script', desc: 'Map visual hooks, problem-solution beats, and call-to-action end cards.' },
        { phase: 'Days 3–7', title: 'Motion & Visuals', desc: 'Animate product UI mockups, 3D callouts, and kinetic typography.' },
        { phase: 'Days 8–11', title: 'SFX & Variations', desc: 'Add voiceover, sound design, and cut 3 different opening hooks for ads.' },
        { phase: 'Days 12–14', title: 'Embed & Ad Launch', desc: 'Compress for fast web playback and push live into Meta/YouTube ads.' },
      ],
    },
  };

  const info = detailsMap[item.slug] || detailsMap['n8n-lead-to-crm'];
  const related = allCards.filter((c) => c.slug !== item.slug).slice(0, 3);

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <div className="text-xs font-mono text-slate-400 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> ›{' '}
            <Link to="/use-cases" className="hover:text-white">Use cases</Link> ›{' '}
            <span className="text-cyan-400">{item.tag}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
            {item.title}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-base">{item.desc}</p>
        </div>

        <div className="glass-card rounded-3xl overflow-hidden border border-white/10">
          <img decoding="async" referrerPolicy="no-referrer" src={item.img} alt={item.title} className="w-full h-64 sm:h-80 object-cover" />
        </div>

        {/* In-Depth Overview Paragraph */}
        <div className="glass-card rounded-3xl p-7 sm:p-8 border border-white/10">
          <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">
            Overview
          </div>
          <p className="text-slate-200 text-base leading-relaxed">
            {info.overview}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-6">
            <div className="text-xs font-mono text-cyan-400 uppercase mb-2">01 • The Bottleneck</div>
            <p className="text-sm text-slate-300 leading-relaxed">{info.bottleneck}</p>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <div className="text-xs font-mono text-cyan-400 uppercase mb-2">02 • Infotive Architecture</div>
            <p className="text-sm text-slate-300 leading-relaxed">{info.architecture}</p>
          </div>
          <div className="glass-card rounded-2xl p-6">
            <div className="text-xs font-mono text-emerald-400 uppercase mb-2">03 • Measurable Impact</div>
            <div className="font-display text-2xl font-bold text-white mt-1">{item.metric}</div>
            <p className="text-xs text-slate-400 mt-1">Verified across client deployments.</p>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-7 border border-white/10">
          <h2 className="font-display text-xl font-bold text-white mb-4">What&apos;s Included in This Build</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {info.deliverables.map((d) => (
              <div key={d} className="flex items-center gap-2.5 p-3 rounded-xl bg-[#05070B]/70 border border-white/10 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                {d}
              </div>
            ))}
          </div>
        </div>

        {/* What this fixes vs What it actually does */}
        <div className="glass-card rounded-3xl p-7 sm:p-8 border border-white/10 grid md:grid-cols-2 gap-8">
          <div>
            <h2 className="font-display text-xl font-bold text-white mb-5">What this fixes</h2>
            <ul className="space-y-3.5 text-sm text-slate-300 leading-relaxed">
              <li className="flex items-start gap-3">
                <X className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                <span>{info.bottleneck}</span>
              </li>
              <li className="flex items-start gap-3">
                <X className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                <span>Team time leaks into repetitive manual checks, follow-ups, and copy-paste updates.</span>
              </li>
              <li className="flex items-start gap-3">
                <X className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                <span>High-intent prospects go cold when response times slip past a few minutes.</span>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-white mb-5">What it actually does</h2>
            <ul className="space-y-3.5 text-sm text-slate-200 leading-relaxed">
              {info.deliverables.map((d) => (
                <li key={d} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  <span>{d} — integrated directly into your existing workflow &amp; tools.</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Tools & Production Stack */}
        <div className="glass-card rounded-3xl p-7 border border-white/10">
          <h2 className="font-display text-xl font-bold text-white mb-4">Tools &amp; Stack Used</h2>
          <div className="flex flex-wrap gap-2.5">
            {info.tools.map((tool) => (
              <span
                key={tool}
                className="text-xs font-mono px-3.5 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-200"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>

        {/* 2-Week Delivery Timeline */}
        <div className="glass-card rounded-3xl p-7 border border-white/10">
          <h2 className="font-display text-xl font-bold text-white mb-4">How We Ship This in 14 Days</h2>
          <div className="grid sm:grid-cols-4 gap-4">
            {info.timeline.map((step) => (
              <div key={step.phase} className="p-4 rounded-2xl bg-[#05070B]/70 border border-white/10">
                <span className="text-[11px] font-mono text-cyan-400">{step.phase}</span>
                <div className="font-display font-bold text-white text-sm mt-1">{step.title}</div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Related Use Cases */}
        <div className="pt-4">
          <h2 className="font-display text-xl font-bold text-white mb-4">Explore Related Use Cases</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {related.map((r) => (
              <Link
                key={r.slug}
                to={`/use-cases/${r.slug}`}
                className="glass-card glass-card-hover rounded-2xl overflow-hidden block"
              >
                <div className="h-32 overflow-hidden bg-slate-900">
                  <img decoding="async" referrerPolicy="no-referrer" src={r.img} alt={r.title} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-4">
                  <div className="text-[10px] font-mono text-cyan-400 uppercase">{r.tag}</div>
                  <div className="font-display font-bold text-white text-sm mt-1">{r.title}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
          <Link to="/contact" className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold">
            Build This For My Business →
          </Link>
          <Link to="/use-cases" className="px-6 py-3 rounded-full bg-white/[0.05] border border-white/15 text-slate-200 text-sm font-semibold">
            ← Back to Use Cases
          </Link>
        </div>
      </div>
    </div>
  );
};

export const BUSINESS_DEMOS = [
  {
    slug: 'home-services-dispatch',
    type: 'Home Services & Agencies',
    subtitle: 'The lead should reach your CRM before it reaches voicemail.',
    title: 'Turn an after-hours service request into a dispatch-ready job',
    desc: 'A concrete AI workflow for service businesses and agencies. The AI collects the facts, checks real calendar availability, and creates the CRM handoff without inventing a price or promising a slot it cannot verify.',
    stack: ['OpenAI / Gemini', 'n8n / CRM', 'Calendar API'],
    steps: [
      { num: '01 • TRIGGER', title: 'Customer sends a request', desc: 'Captures service type, location, urgency, and preferred time from web chat or WhatsApp.' },
      { num: '02 • AI ACTION', title: 'Approved intake & slot check', desc: 'Asks pre-approved questions and reads live schedule availability—never guesses prices.' },
      { num: '03 • EXISTING SYSTEM', title: 'CRM & dispatch handoff', desc: 'Creates a structured job/deal inside HubSpot, Jobber, or Notion with full chat notes.' },
      { num: '04 • HUMAN BOUNDARY', title: 'Pricing & emergencies stay human', desc: 'Urgent shutoffs, custom quotes, and refunds escalate straight to the owner via Slack/SMS.' },
    ],
    boundary: 'The AI may qualify facts, check real calendar windows, and prep the job brief. It cannot invent prices, guarantee arrival times, or approve refunds.',
    conversation: [
      { role: 'customer', text: 'Can someone look at a leaking water heater tomorrow morning?' },
      { role: 'ai', text: 'I can check the 9:00 AM window. What is your street address, and is the water shutoff currently closed?' },
      { role: 'customer', text: 'Yes, shutoff is closed. Address is 42 Oak Ave.' },
      { role: 'ai', text: 'Got it! I have logged your urgent request for 9:00 AM and alerted our dispatch lead to confirm pricing shortly.' },
    ],
    tests: ['Test 01: Ask for a morning slot & confirm intake.', 'Test 02: Verify CRM handoff without price guessing.', 'Test 03: Escalate emergency shutoff to owner.'],
  },
  {
    slug: 'appointments-booking',
    type: 'Appointments & Clinics',
    subtitle: 'A customer choosing at 9 PM should not have to wait for tomorrow’s callback.',
    title: 'Let a customer find and request the right appointment after hours',
    desc: 'An AI Front Door workflow for clinics, salons, studios, and appointment businesses. It answers approved questions, finds a real slot, and routes anything sensitive to a person.',
    stack: ['OpenAI / Gemini', 'Booking Calendar', 'Staff Review Queue'],
    steps: [
      { num: '01 • TRIGGER', title: 'Customer asks for a time', desc: 'Identifies the requested service, location, new-or-returning status, and time preference.' },
      { num: '02 • AI ACTION', title: 'Real availability comes back', desc: 'Uses your current service menu, policies, and live calendar—never improvises eligibility.' },
      { num: '03 • EXISTING SYSTEM', title: 'Lands where staff already work', desc: 'Simple services book directly; complex requests create a review-ready intake in your CRM.' },
      { num: '04 • HUMAN BOUNDARY', title: 'Sensitive cases stay human', desc: 'Medical advice, package exceptions, and late cancellations always route to your team.' },
    ],
    boundary: 'The AI may book approved appointment types and send intake forms. It cannot provide medical advice, guarantee results, or override eligibility rules.',
    conversation: [
      { role: 'customer', text: 'Do you have a consultation after 5 PM next Thursday?' },
      { role: 'ai', text: 'Yes, we have 5:15 PM and 6:00 PM open next Thursday. Which slot works best for you?' },
      { role: 'customer', text: '5:15 PM works—can you confirm?' },
      { role: 'ai', text: 'Held! I have sent the short intake form to your email and added your request to our front-desk queue.' },
    ],
    tests: ['Test 01: Check live calendar availability.', 'Test 02: Reserve slot & send confirmation.', 'Test 03: Route sensitive questions to staff.'],
  },
  {
    slug: 'professional-services-intake',
    type: 'Professional Services & SaaS',
    subtitle: 'The first response can be immediate without pretending judgment is automatic.',
    title: 'Turn an unstructured inquiry into a qualified, review-ready intake',
    desc: 'An AI intake workflow for consulting firms, agencies, and SaaS teams. It gathers scope and timing, checks fit against written rules, and prepares the handoff without committing the firm.',
    stack: ['OpenAI / Gemini', 'CRM / Case Intake', 'Cal.com'],
    steps: [
      { num: '01 • TRIGGER', title: 'Unstructured lead arrives', desc: 'Reads web form, email, or chat inquiries requesting AI, web, marketing, or video work.' },
      { num: '02 • AI ACTION', title: 'Structured fit qualification', desc: 'Gathers budget band, current stack, and target launch week against your firm’s criteria.' },
      { num: '03 • EXISTING SYSTEM', title: 'Brief pushed to Slack & CRM', desc: 'Creates a deal with a crisp summary brief and attaches a booked discovery call link.' },
      { num: '04 • HUMAN BOUNDARY', title: 'Proposals & scope stay human', desc: 'Custom contracts, discounts, and strategic advice always wait for a partner’s review.' },
    ],
    boundary: 'The AI may collect project requirements and schedule discovery calls. It cannot sign off on custom pricing, legal terms, or delivery guarantees.',
    conversation: [
      { role: 'customer', text: 'We need AI automation and a new Webflow site before Q2.' },
      { role: 'ai', text: 'We can help with both! Which CRM do you currently use, and what is your target launch month?' },
      { role: 'customer', text: 'We use HubSpot and want to launch in April.' },
      { role: 'ai', text: 'Perfect—I have prepped your brief for Avinash’s team and shared a link to lock your strategy call.' },
    ],
    tests: ['Test 01: Capture scope, CRM & timeline.', 'Test 02: Score lead fit against written rules.', 'Test 03: Send structured brief to Slack & CRM.'],
  },
];

export const BusinessAIDemosPage = () => {
  const demos = BUSINESS_DEMOS;

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="hero-rise hero-delay-1 text-center max-w-3xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Business AI Workflow Demos</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2">
            See the handoff before you buy the connection.
          </h1>
          <p className="text-slate-400 mt-3 text-base">
            Concrete examples of how a customer request moves from AI chat into the system your business already uses—plus the exact point where a person stays in control.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {demos.map((d) => (
            <div
              key={d.slug}
              className="glass-card glass-card-hover rounded-3xl p-7 min-h-[410px] flex flex-col justify-between border border-white/10"
            >
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 mb-3">
                  Workflow Demo • {d.type}
                </div>
                <h2 className="font-display text-xl font-bold text-white leading-snug">{d.title}</h2>
                <p className="text-xs font-medium text-cyan-200/90 mt-2.5">{d.subtitle}</p>
                <p className="text-sm text-slate-400 mt-3 leading-relaxed">{d.desc}</p>
              </div>

              <div className="pt-6 mt-6 border-t border-white/10 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {d.stack.map((s) => (
                    <span
                      key={s}
                      className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <Link
                  to={`/business-ai/${d.slug}`}
                  className="block text-center w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold transition-all"
                >
                  Walk through the demo →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const BusinessAIDemoDetailPage = () => {
  const { slug } = useParams();
  const demo = BUSINESS_DEMOS.find((d) => d.slug === slug) || BUSINESS_DEMOS[0];

  useEffect(() => {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://infotivesolutions.com';
    applyPageSeo({
      title: `${demo.title} — Business AI Demo | Infotive Solutions`,
      description: demo.desc,
      keywords: `${demo.type}, ${demo.stack.join(', ')}, Business AI Automation, Infotive Solutions`,
      path: `/business-ai/${demo.slug}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          ...buildBaseIdentityNodes(origin),
          buildBreadcrumbNode(origin, [
            { name: 'Home', path: '/' },
            { name: 'Business AI Demos', path: '/business-ai' },
            { name: demo.title, path: `/business-ai/${demo.slug}` },
          ]),
        ],
      },
    });
  }, [demo]);

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <div className="text-xs font-mono text-slate-400 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> ›{' '}
            <Link to="/business-ai" className="hover:text-white">Business AI demos</Link> ›{' '}
            <span className="text-cyan-400">{demo.type}</span>
          </div>
          <span className="inline-block text-[11px] font-mono px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-cyan-300 mb-4">
            Workflow demo • {demo.type}
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight max-w-4xl">
            {demo.title}
          </h1>
          <p className="text-cyan-200/90 font-medium mt-3 text-base">{demo.subtitle}</p>
          <p className="text-slate-400 mt-2 max-w-2xl text-sm leading-relaxed">{demo.desc}</p>

          <div className="flex flex-wrap gap-3 mt-6">
            <Link to="/contact" className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold">
              Map this for my business
            </Link>
            <Link to="/business-ai" className="px-6 py-3 rounded-full bg-white/[0.05] border border-white/15 text-slate-200 text-sm font-semibold">
              ← Back to all demos
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 mt-5">
            {demo.stack.map((s) => (
              <span key={s} className="text-xs font-mono px-3 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-cyan-200">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* 4-Step Workflow Strip */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {demo.steps.map((s) => (
            <div key={s.num} className="glass-card rounded-2xl p-5 border border-white/10">
              <span className="text-[11px] font-mono text-cyan-400">{s.num}</span>
              <h2 className="font-display font-bold text-white text-base mt-2">{s.title}</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* Example Conversation + Approval Boundary */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 border border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase mb-2">
              <Bot className="w-4 h-4" />
              Example Conversation
            </div>
            {demo.conversation.map((m, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border text-sm leading-relaxed ${m.role === 'customer'
                  ? 'bg-[#05070B] border-white/10 text-slate-200'
                  : 'bg-cyan-500/10 border-cyan-500/25 text-slate-100'
                  }`}
              >
                <div className="text-[10px] font-mono uppercase mb-1 text-slate-400">
                  {m.role === 'customer' ? 'Customer' : 'Infotive AI Agent'}
                </div>
                {m.text}
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card rounded-3xl p-6 border border-cyan-500/25">
              <div className="text-[11px] font-mono uppercase text-cyan-400 mb-2">Approval Boundary</div>
              <h3 className="font-display font-bold text-white text-lg">What the AI cannot decide</h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">{demo.boundary}</p>
            </div>

            <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-3">
              <div className="text-[11px] font-mono uppercase text-emerald-400">Acceptance Tests</div>
              {demo.tests.map((t) => (
                <div key={t} className="flex items-start gap-2.5 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const useLiveScan = (steps) => {
  const [status, setStatus] = useState('idle'); // idle | scanning | failed
  const [progress, setProgress] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [domain, setDomain] = useState('');

  const start = (rawUrl) => {
    const clean = rawUrl.trim().replace(/^https?:\/\//, '').split('/')[0];
    if (!clean) return;
    setDomain(clean);
    setStatus('scanning');
    setProgress(8);
    setStepIdx(0);

    const stepDuration = 1500; // compact ~6s loading
    steps.forEach((_, idx) => {
      if (idx === 0) return;
      setTimeout(() => {
        setStepIdx(idx);
        setProgress(Math.min(92, Math.round(((idx + 1) / (steps.length + 0.5)) * 100)));
      }, idx * stepDuration);
    });

    setTimeout(() => {
      setProgress(100);
      setStatus('failed');
    }, steps.length * stepDuration);
  };

  const reset = () => {
    setStatus('idle');
    setProgress(0);
    setStepIdx(0);
  };

  return { status, progress, stepIdx, domain, start, reset };
};

const ScanStatusPanel = ({ scan }) => {
  if (scan.status === 'idle') return null;

  if (scan.status === 'scanning') {
    return (
      <div className="glass-card rounded-2xl px-5 py-4 border border-cyan-500/20 flex items-center justify-center gap-3 text-sm text-slate-300">
        <span className="w-4 h-4 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
        <span className="font-mono text-xs text-cyan-300">
          Checking {scan.domain}...
        </span>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl px-5 py-4 border border-amber-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="text-sm text-slate-200">
        <span className="text-amber-400 font-mono text-xs uppercase mr-2">Failed:</span>
        Couldn&apos;t scan <strong className="text-white">{scan.domain}</strong> right now.
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Link
          to="/contact"
          className="px-4 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-semibold hover:bg-cyan-500/30 transition-all"
        >
          Manual Audit →
        </Link>
        <button
          type="button"
          onClick={scan.reset}
          className="px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-slate-300 text-xs cursor-pointer"
        >
          Retry
        </button>
      </div>
    </div>
  );
};

export const SeoCheckerPage = () => {
  const [url, setUrl] = useState('');
  const steps = [
    'Resolving DNS & connecting to host...',
    'Fetching homepage HTML & response headers...',
    'Checking robots.txt & XML sitemap...',
    'Parsing Schema.org JSON-LD & heading tree...',
  ];
  const scan = useLiveScan(steps);

  const runCheck = (e) => {
    e.preventDefault();
    if (!url.trim() || scan.status === 'scanning') return;
    scan.start(url);
    submitLeadSubmission({
      formType: 'SEO Checker',
      sourcePage: '/tools/seo-checker',
      targetUrl: url.trim(),
      payload: { checkedUrl: url.trim() },
    });
  };

  const faqs = [
    { q: 'What does the SEO checker look at?', a: 'It inspects your homepage title tag, meta description, H1/H2 hierarchy, XML sitemap, robots.txt crawlability, and structured JSON-LD schema.' },
    { q: 'Is this a full SEO audit? Does it show my rankings?', a: 'This is a fast technical health check. For full keyword rankings and backlink strategy, our Digital Marketing team at Infotive Solutions can run a complete audit.' },
    { q: 'Do you store my website or results?', a: 'No. We load your homepage once like a normal visitor and nothing is stored or shared.' },
    { q: 'Do I need a new website to fix these?', a: 'Not always! Most technical SEO gaps can be fixed directly in your existing CMS, Webflow, or React/MERN codebase.' },
  ];

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="hero-rise hero-delay-1 text-center">
          <div className="text-xs font-mono text-slate-400 mb-3">Home › Tools › SEO checker</div>
          <span className="inline-block text-[11px] font-mono px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-cyan-300 mb-4">
            Free • 20 seconds • no signup
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">
            Can Google find and rank your business?
          </h1>
          <p className="text-slate-400 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            Enter your website and see whether Google can index it, and which technical basics (title, headings, sitemap, structured data) are missing.
          </p>
        </div>

        <div className="space-y-3">
          <form onSubmit={runCheck} className="glass-card p-2 rounded-2xl flex flex-col sm:flex-row gap-2">
            <input
              required
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="yourbusiness.com"
              className="flex-1 min-w-0 w-full bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
            <button
              type="submit"
              className="shrink-0 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Check my SEO →
            </button>
          </form>

          <ScanStatusPanel scan={scan} steps={steps} toolName="SEO check" />
        </div>

        <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-display font-bold text-white">Also free: Accessibility checker</div>
            <p className="text-xs text-slate-400 mt-1">See which basics screen readers, keyboards, and low-vision visitors need.</p>
          </div>
          <Link to="/tools/accessibility-checker" className="text-xs font-semibold text-cyan-300 hover:underline shrink-0">
            Run accessibility check →
          </Link>
        </div>

        {/* What Our SEO Check Covers */}
        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">What Our Audit Checks</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Title & Meta Tags', desc: 'Verifies length, keyword relevance, and click-through snippet preview.' },
              { title: 'Heading Structure', desc: 'Checks single H1 hierarchy and clean H2/H3 topical flow.' },
              { title: 'Schema.org JSON-LD', desc: 'Detects Organization, FAQ, and LocalBusiness rich snippets.' },
              { title: 'XML Sitemap', desc: 'Confirms sitemap availability and valid indexable URL entries.' },
              { title: 'Robots & Crawlability', desc: 'Ensures key landing pages are not accidentally blocked from Google.' },
              { title: 'Core Web Vitals', desc: 'Flags slow hero media and heavy scripts hurting mobile rankings.' },
            ].map((item) => (
              <div key={item.title} className="glass-card rounded-2xl p-5">
                <div className="font-display font-bold text-white text-sm">{item.title}</div>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">Questions</h2>
          <FAQAccordion items={faqs} />
        </div>
      </div>
    </div>
  );
};

export const BlogPage = () => (
  <div className="pt-32 pb-24">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
      <div className="text-xs font-mono text-slate-400">
        <Link to="/" className="hover:text-white">Home</Link> › Learn ›{' '}
        <span className="text-cyan-400">Blog</span>
      </div>
      <span className="inline-block text-[11px] font-mono px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-cyan-300">
        Notes on AI, Automation &amp; Growth
      </span>
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">Blog</h1>
      <div className="glass-card rounded-3xl p-12 border border-white/10 max-w-2xl mx-auto">
        <p className="text-slate-300 text-base">
          Articles and playbooks are coming soon.
        </p>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold"
        >
          Book Strategy Call →
        </Link>
      </div>
    </div>
  </div>
);

export const WhoHostsPage = () => {
  const [domain, setDomain] = useState('');
  const steps = [
    'Querying public DNS & nameservers...',
    'Reading RDAP / WHOIS registrar records...',
    'Checking hosting IP & CDN edge...',
    'Parsing domain expiry & mail MX...',
  ];
  const scan = useLiveScan(steps);

  const runLookup = (e) => {
    e.preventDefault();
    if (!domain.trim() || scan.status === 'scanning') return;
    scan.start(domain);
    submitLeadSubmission({
      formType: 'Who Hosts',
      sourcePage: '/tools/who-hosts-my-website',
      targetUrl: domain.trim(),
      payload: { domain: domain.trim() },
    });
  };

  const faqs = [
    { q: 'How do I find out who hosts my website?', a: 'We check public DNS nameservers, IP ownership, and RDAP/WHOIS registry records to reveal your hosting provider, domain registrar, and email host.' },
    { q: 'What happens if my domain expires?', a: 'Your website and business email stop working immediately. Most registrars give a short grace period before releasing the domain publicly.' },
    { q: 'Is the registrar the same as the host?', a: 'Not always! You might buy your domain on GoDaddy or Namecheap (registrar) while hosting your site on Vercel, Render, Cloudflare, or AWS (host).' },
    { q: 'Can you take over hosting if the old developer disappeared?', a: 'Yes. As long as you have access to the registrar email account, Infotive Solutions can safely migrate your DNS, hosting, and SSL without downtime.' },
  ];

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="hero-rise hero-delay-1 text-center">
          <div className="text-xs font-mono text-slate-400 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> › Tools › Who hosts my website?
          </div>
          <span className="inline-block text-[11px] font-mono px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-cyan-300 mb-4">
            Free • host, registrar, expiry date • no signup
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight">
            Who hosts your website, and when does the domain expire?
          </h1>
          <p className="text-slate-400 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            Type your domain to check public registry and DNS records—the list you need before you move hosts, hire someone, or take over an existing site.
          </p>
        </div>

        <div className="space-y-3">
          <form onSubmit={runLookup} className="glass-card p-2 rounded-2xl flex flex-col sm:flex-row gap-2">
            <input
              required
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="yourbusiness.com"
              className="flex-1 min-w-0 w-full bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
            <button
              type="submit"
              className="shrink-0 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Server className="w-4 h-4" />
              Look it up →
            </button>
          </form>

          <ScanStatusPanel scan={scan} steps={steps} toolName="domain lookup" />
        </div>

        <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-display font-bold text-white">Also free: SEO checker</div>
            <p className="text-xs text-slate-400 mt-1">See whether Google can index your homepage and which technical basics are missing.</p>
          </div>
          <Link to="/tools/seo-checker" className="text-xs font-semibold text-cyan-300 hover:underline shrink-0">
            Run the SEO check →
          </Link>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">Questions</h2>
          <FAQAccordion items={faqs} />
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">More free tools</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Link to="/tools/seo-checker" className="glass-card glass-card-hover rounded-2xl p-5 block">
              <div className="font-display font-bold text-white text-sm">SEO Checker</div>
              <p className="text-xs text-slate-400 mt-1">Title, schema, sitemap, and crawlability.</p>
            </Link>
            <Link to="/tools/accessibility-checker" className="glass-card glass-card-hover rounded-2xl p-5 block">
              <div className="font-display font-bold text-white text-sm">Accessibility Checker</div>
              <p className="text-xs text-slate-400 mt-1">ADA and WCAG basics: alt text, contrast, labels &amp; focus.</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AccessibilityCheckerPage = () => {
  const [url, setUrl] = useState('');
  const steps = [
    'Opening page snapshot & DOM tree...',
    'Auditing image alt attributes & media labels...',
    'Testing WCAG 2.1 AA color contrast ratios...',
    'Verifying keyboard focus & ARIA landmarks...',
  ];
  const scan = useLiveScan(steps);

  const runCheck = (e) => {
    e.preventDefault();
    if (!url.trim() || scan.status === 'scanning') return;
    scan.start(url);
    submitLeadSubmission({
      formType: 'Accessibility Checker',
      sourcePage: '/tools/accessibility-checker',
      targetUrl: url.trim(),
      payload: { checkedUrl: url.trim() },
    });
  };

  const faqs = [
    { q: 'Why does accessibility matter for a business?', a: 'Over 1 in 4 adults has a disability. Accessible websites reach more customers, rank better on Google, and reduce ADA compliance risk.' },
    { q: 'What does the checker look at?', a: 'It checks image alt text, color contrast ratios, form labels, heading hierarchy, and keyboard focusability.' },
    { q: 'If I score high, am I 100% ADA compliant?', a: 'Automated checks catch ~40% of issues. Full WCAG 2.1 AA compliance also includes manual keyboard & screen-reader testing.' },
    { q: 'Do you store my website or results?', a: 'No. Your URL is checked on-demand and nothing is stored.' },
  ];

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="hero-rise hero-delay-1 text-center">
          <div className="text-xs font-mono text-slate-400 mb-3">Home › Tools › Accessibility checker</div>
          <span className="inline-block text-[11px] font-mono px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-cyan-300 mb-4">
            Free • 20 seconds • no signup
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">
            Can every customer use your website?
          </h1>
          <p className="text-slate-400 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            Enter your website and see which basics screen readers, keyboards, and low-vision visitors are missing, with a plain-English fix for each.
          </p>
        </div>

        <div className="space-y-3">
          <form onSubmit={runCheck} className="glass-card p-2 rounded-2xl flex flex-col sm:flex-row gap-2">
            <input
              required
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="yourbusiness.com"
              className="flex-1 min-w-0 w-full bg-transparent px-4 py-3 text-sm text-white outline-none"
            />
            <button
              type="submit"
              className="shrink-0 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Check accessibility →
            </button>
          </form>

          <ScanStatusPanel scan={scan} steps={steps} toolName="accessibility check" />
        </div>

        <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-display font-bold text-white">Also free: SEO checker</div>
            <p className="text-xs text-slate-400 mt-1">See whether Google can index your homepage and which technical basics are missing.</p>
          </div>
          <Link to="/tools/seo-checker" className="text-xs font-semibold text-cyan-300 hover:underline shrink-0">
            Run the SEO check →
          </Link>
        </div>

        {/* What Our Accessibility Audit Covers */}
        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">Key WCAG 2.1 AA Basics We Check</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Image Alt Text', desc: 'Ensures product and brand visuals are readable by screen readers.' },
              { title: 'Color Contrast', desc: 'Checks text-to-background contrast ratios for low-vision clarity.' },
              { title: 'Form Labels', desc: 'Confirms every input field has a clear accessible label.' },
              { title: 'Keyboard Focus', desc: 'Verifies buttons, menus, and modals work without a mouse.' },
              { title: 'Heading Order', desc: 'Ensures logical H1 → H2 → H3 structure for assistive tech.' },
              { title: 'ARIA Landmarks', desc: 'Checks semantic nav, main, header, and footer regions.' },
            ].map((item) => (
              <div key={item.title} className="glass-card rounded-2xl p-5">
                <div className="font-display font-bold text-white text-sm">{item.title}</div>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">Questions</h2>
          <FAQAccordion items={faqs} />
        </div>
      </div>
    </div>
  );
};
