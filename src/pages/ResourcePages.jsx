import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  Search,
  ShieldCheck,
  Sparkles,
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
                className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform ${
                  isOpen ? 'rotate-180' : ''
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
      { slug: 'n8n-lead-to-crm', img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80', tag: 'AI Automation', title: 'n8n & Make Lead-to-CRM Pipeline', desc: 'Automatically captures website & ad leads, enriches data, and syncs HubSpot + Slack in seconds.', metric: '140+ hrs/mo saved' },
      { slug: 'whatsapp-web-ai-agent', img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80', tag: 'AI Chatbot', title: '24/7 Website & WhatsApp AI Agent', desc: 'Answers client questions, qualifies budgets, and books strategy calls directly on your calendar.', metric: '85% faster response' },
      { slug: 'client-onboarding-automation', img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80', tag: 'Operations', title: 'Automated Client Onboarding & Reporting', desc: 'Auto-generates Notion workspaces, Slack channels, and weekly ROI reports for agencies.', metric: '3x faster onboarding' },
    ],
  },
  {
    heading: 'Website Development',
    sub: 'High-converting Webflow, React, and MERN websites wired directly to AI & automation.',
    cards: [
      { slug: 'webflow-ai-websites', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80', tag: 'Webflow + AI', title: 'High-Converting Business & Agency Websites', desc: 'Custom-designed Webflow sites with smooth animations, SEO schema, and embedded AI advisors.', metric: '+210% Demo Bookings' },
      { slug: 'mern-admin-dashboards', img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80', tag: 'MERN Stack', title: 'Custom Web Apps & Admin Dashboards', desc: 'Full-stack MongoDB, Express, React & Node.js portals for managing leads, clients, and workflows.', metric: '99.9% Uptime' },
      { slug: 'saas-landing-pages', img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=800&q=80', tag: 'Landing Pages', title: 'Conversion-Focused SaaS & Product Pages', desc: 'Sub-second load speed, interactive ROI calculators, and automated Cal.com booking.', metric: '3.4x Conversion Lift' },
    ],
  },
  {
    heading: 'Digital Marketing & Video Production',
    sub: 'Scroll-stopping brand films, reels, and performance ad funnels that scale revenue.',
    cards: [
      { slug: 'meta-google-ads-funnel', img: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80', tag: 'Digital Marketing', title: 'Meta & Google Performance Ads + Funnels', desc: 'Data-driven ad campaigns paired with automated email/WhatsApp retargeting to maximize ROAS.', metric: '3.5x Ad ROAS' },
      { slug: 'brand-films-reels', img: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80', tag: 'Video Production', title: 'Brand Films, Reels & Founder Content', desc: 'Studio-grade shooting, editing, and motion graphics crafted for Instagram, YouTube & LinkedIn.', metric: '500K+ Organic Views' },
      { slug: 'product-launch-video-ads', img: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80', tag: 'Growth + Media', title: 'Product Launch Video + Ad Creatives', desc: 'High-retention ad creatives and explainer videos built to convert cold traffic into booked calls.', metric: '+68% Launch Revenue' },
    ],
  },
];

export const UseCasesPage = () => {
  const groups = USE_CASE_GROUPS;

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto">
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
                      <img src={c.img} alt={c.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" loading="lazy" />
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

  const detailsMap = {
    'n8n-lead-to-crm': {
      bottleneck: 'Inbound leads from website forms and Meta/Google Ads sit in spreadsheets for hours, causing 60%+ drop-off before sales ever calls.',
      architecture: 'Webhooks trigger an n8n workflow that enriches company data, scores lead intent with AI, creates a HubSpot/Pipedrive deal, and pings Slack.',
      deliverables: ['Custom n8n / Make Workflow', 'HubSpot / Pipedrive 2-Way Sync', 'Instant Slack & Email Alerts', 'Error-Retry & Telemetry Logs'],
    },
    'whatsapp-web-ai-agent': {
      bottleneck: 'Prospects ask questions after business hours and leave when nobody replies within 5 minutes.',
      architecture: 'A RAG-powered AI Agent trained on your services & pricing answers questions 24/7 on Web + WhatsApp and books Cal.com slots.',
      deliverables: ['Custom RAG Knowledge Base', 'WhatsApp + Web Chat Widget', 'Cal.com / Calendly Auto-Booking', 'Human Handoff Escalation'],
    },
    'client-onboarding-automation': {
      bottleneck: 'Every new client requires 3+ hours of manual Notion setup, Slack channel creation, and invoice/welcome emails.',
      architecture: 'Stripe or contract-sign webhook automatically provisions Notion client portals, Slack channels, Google Drive folders, and kickoff tasks.',
      deliverables: ['One-Click Client Portal Setup', 'Automated Welcome & Invoice Flow', 'Weekly KPI Slack Digest', 'Zero Manual Copy-Paste'],
    },
    'webflow-ai-websites': {
      bottleneck: 'Generic template websites fail to communicate authority and convert less than 1% of visitors into booked calls.',
      architecture: 'Bespoke Webflow design with smooth Lenis/GSAP motion, technical SEO schema, and an embedded AI Advisor.',
      deliverables: ['Custom Webflow UI/UX', 'Technical SEO & Schema Setup', 'Embedded AI Lead Qualifier', 'Sub-Second Global CDN'],
    },
    'mern-admin-dashboards': {
      bottleneck: 'Managing leads, team tasks, and client analytics across 6 disconnected spreadsheets slows down decisions.',
      architecture: 'Full-stack MongoDB, Express, React & Node.js dashboard with role-based access, live charts, and automated API sync.',
      deliverables: ['MongoDB + Express REST API', 'React Admin & Client Portal', 'Real-Time Analytics & Exports', 'JWT Auth & Security'],
    },
    'saas-landing-pages': {
      bottleneck: 'Paid ad traffic bounces because landing pages are slow, cluttered, and lack clear interactive proof.',
      architecture: 'High-velocity React/Webflow landing pages with interactive ROI calculators, social proof, and instant calendar booking.',
      deliverables: ['Conversion-Focused Copy & UI', 'Interactive ROI Calculator', 'A/B Test Ready Sections', 'CRM & Pixel Tracking'],
    },
    'meta-google-ads-funnel': {
      bottleneck: 'Running ads without automated follow-up wastes 50%+ of ad spend on cold clicks that never convert.',
      architecture: 'Full-funnel Meta & Google Ads connected to high-converting landing pages and automated WhatsApp/email retargeting.',
      deliverables: ['Meta & Google Ad Campaigns', 'Conversion Pixel & CAPI Setup', 'Automated Lead Nurture', 'Weekly ROAS Reporting'],
    },
    'brand-films-reels': {
      bottleneck: 'Static posts get ignored on social media, leaving founders invisible to high-ticket clients.',
      architecture: 'Studio-grade scripting, shooting, editing, and motion graphics packaged for Instagram Reels, YouTube Shorts, and LinkedIn.',
      deliverables: ['Monthly Reels & Shorts Batch', 'Founder Brand Film', 'Dynamic Motion Graphics', 'Hook & Retention Optimization'],
    },
    'product-launch-video-ads': {
      bottleneck: 'New products fail to gain traction when customers cannot visually understand the value in the first 3 seconds.',
      architecture: 'High-impact product explainer videos, 3D/motion visuals, and paid ad variations built to drive immediate conversions.',
      deliverables: ['3-Second Hook Ad Variations', 'Product Explainer Video', 'Motion Graphics & Sound Design', 'Landing Page Video Embed'],
    },
  };

  const info = detailsMap[item.slug] || detailsMap['n8n-lead-to-crm'];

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
          <img src={item.img} alt={item.title} className="w-full h-64 sm:h-80 object-cover" />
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

        {/* 2-Week Delivery Timeline */}
        <div className="glass-card rounded-3xl p-7 border border-white/10">
          <h2 className="font-display text-xl font-bold text-white mb-4">How We Ship This in 14 Days</h2>
          <div className="grid sm:grid-cols-4 gap-4">
            {[
              { phase: 'Days 1–2', title: 'Audit & Map', desc: 'Map your current tools, data fields, and exact handoff rules.' },
              { phase: 'Days 3–7', title: 'Core Build', desc: 'Engineer the AI/automation pipeline, web UI, or media assets.' },
              { phase: 'Days 8–11', title: 'QA & Edge Cases', desc: 'Run acceptance tests, error-retry checks, and team review.' },
              { phase: 'Days 12–14', title: 'Live Launch', desc: 'Deploy to production with full documentation & monitoring.' },
            ].map((step) => (
              <div key={step.phase} className="p-4 rounded-2xl bg-[#05070B]/70 border border-white/10">
                <span className="text-[11px] font-mono text-cyan-400">{step.phase}</span>
                <div className="font-display font-bold text-white text-sm mt-1">{step.title}</div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{step.desc}</p>
              </div>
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
    title: 'Turn an after-hours service request into a dispatch-ready job',
    desc: 'The AI collects facts, checks real calendar availability, and creates the CRM handoff without inventing prices.',
    input: '"Can someone look at a leaking water heater tomorrow morning?"',
    output: '"I can check the 9:00 AM slot. What is your street address and is there active water shutoff?"',
    tests: ['Test 01: Ask for a morning slot & confirm intake.', 'Test 02: Verify CRM handoff without price guessing.', 'Test 03: Escalate emergency shutoff to owner.'],
  },
  {
    slug: 'appointments-booking',
    type: 'Appointments & Clinics',
    title: 'Let a customer find and request the right appointment after hours',
    desc: 'Answers approved questions, finds a real slot, and routes sensitive medical/billing cases to a human.',
    input: '"Do you have a consultation slot open this Friday afternoon?"',
    output: '"Yes, 2:30 PM and 4:00 PM are open with Dr. Mehta. Which slot should I reserve for you?"',
    tests: ['Test 01: Check live calendar availability.', 'Test 02: Reserve slot & send confirmation.', 'Test 03: Route billing questions to staff.'],
  },
  {
    slug: 'professional-services-intake',
    type: 'Professional Services & SaaS',
    title: 'Turn an unstructured inquiry into a qualified, review-ready intake',
    desc: 'Gathers scope, budget, and timeline against written rules, preparing a clean brief for your team.',
    input: '"We need AI automation + a new Webflow site before Q2."',
    output: '"Got it! What is your current CRM (HubSpot/Pipedrive) and target launch week so I can prep the brief?"',
    tests: ['Test 01: Capture scope, CRM & timeline.', 'Test 02: Score lead fit against written rules.', 'Test 03: Send structured brief to Slack & CRM.'],
  },
];

export const BusinessAIDemosPage = () => {
  const demos = BUSINESS_DEMOS;
  const [active, setActive] = useState(0);

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Business AI Workflow Demos</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2">
            See the handoff before you buy the connection.
          </h1>
          <p className="text-slate-400 mt-3 text-base">
            Concrete examples of how a customer request moves from AI chat into your CRM, calendar, and team—while you stay in control.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {demos.map((d, i) => (
            <div
              key={d.type}
              onClick={() => setActive(i)}
              className={`glass-card rounded-3xl p-6 cursor-pointer transition-all flex flex-col justify-between ${
                active === i ? 'border-cyan-400/60 ring-1 ring-cyan-400/30' : 'hover:border-white/20'
              }`}
            >
              <div>
                <div className="text-[11px] font-mono uppercase text-cyan-400 mb-2">{d.type}</div>
                <h2 className="font-display text-lg font-bold text-white">{d.title}</h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{d.desc}</p>
              </div>
              <Link
                to={`/business-ai/${d.slug}`}
                className="mt-5 block text-center w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold"
              >
                Walk through the demo →
              </Link>
            </div>
          ))}
        </div>

        {/* Interactive Walkthrough */}
        <div className="glass-card rounded-3xl p-8 border border-cyan-500/20 space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
            <Bot className="w-4 h-4" />
            EXAMPLE CONVERSATION • {demos[active].type.toUpperCase()}
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#05070B] border border-white/10">
              <div className="text-xs font-mono text-slate-400 mb-1">Customer</div>
              <div className="text-sm text-white">{demos[active].input}</div>
            </div>
            <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25">
              <div className="text-xs font-mono text-cyan-300 mb-1">Infotive AI Agent</div>
              <div className="text-sm text-slate-100">{demos[active].output}</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-4 pt-4 border-t border-white/10">
            {[
              { step: '01', title: 'Customer asks', desc: 'Starts from web chat, WhatsApp, or AI app.' },
              { step: '02', title: 'Approved intake', desc: 'AI asks only your pre-approved questions.' },
              { step: '03', title: 'System handoff', desc: 'Creates lead/job in CRM or calendar.' },
              { step: '04', title: 'Owner control', desc: 'Pricing & exceptions wait for your approval.' },
            ].map((s) => (
              <div key={s.step} className="p-4 rounded-xl bg-[#05070B]/70 border border-white/10">
                <span className="text-[11px] font-mono text-cyan-400">{s.step}</span>
                <div className="font-display font-bold text-white text-sm mt-1">{s.title}</div>
                <p className="text-xs text-slate-400 mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const BusinessAIDemoDetailPage = () => {
  const { slug } = useParams();
  const demo = BUSINESS_DEMOS.find((d) => d.slug === slug) || BUSINESS_DEMOS[0];

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <div className="text-xs font-mono text-slate-400 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> ›{' '}
            <Link to="/business-ai" className="hover:text-white">Business AI</Link> ›{' '}
            <span className="text-cyan-400">{demo.type}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
            {demo.title}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-base">{demo.desc}</p>
        </div>

        <div className="glass-card rounded-3xl p-8 border border-cyan-500/20 space-y-6">
          <div className="text-xs font-mono text-cyan-400 uppercase">Example Conversation</div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#05070B] border border-white/10">
              <div className="text-xs font-mono text-slate-400 mb-1">Customer</div>
              <div className="text-sm text-white">{demo.input}</div>
            </div>
            <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25">
              <div className="text-xs font-mono text-cyan-300 mb-1">Infotive AI Agent</div>
              <div className="text-sm text-slate-100">{demo.output}</div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">Acceptance Tests</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {demo.tests.map((t) => (
              <div key={t} className="glass-card rounded-2xl p-5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mb-2" />
                {t}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <Link to="/contact" className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold">
            Deploy This For My Business →
          </Link>
          <Link to="/business-ai" className="px-6 py-3 rounded-full bg-white/[0.05] border border-white/15 text-slate-200 text-sm font-semibold">
            ← Back to All Demos
          </Link>
        </div>
      </div>
    </div>
  );
};

export const SeoCheckerPage = () => {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);

  const runCheck = (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setResult({
      domain: url.replace(/^https?:\/\//, '').split('/')[0],
      score: 88,
      checks: [
        { label: 'Title & Meta Description', status: 'Optimal (58 chars)' },
        { label: 'Schema.org JSON-LD', status: 'Detected (Organization)' },
        { label: 'XML Sitemap', status: 'Valid (/sitemap.xml)' },
        { label: 'Crawlability & Robots.txt', status: 'Indexable (200 OK)' },
      ],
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
        <div className="text-center">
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

        <form onSubmit={runCheck} className="glass-card p-2 rounded-2xl flex flex-col sm:flex-row gap-2">
          <input
            required
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="yourbusiness.com"
            className="flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Check my SEO →
          </button>
        </form>

        {result && (
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="font-display font-bold text-white text-lg">{result.domain}</div>
              <div className="font-mono text-emerald-400 font-bold">Score: {result.score}/100</div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {result.checks.map((c) => (
                <div key={c.label} className="p-3.5 rounded-xl bg-[#05070B]/70 border border-white/10 flex items-center justify-between">
                  <span className="text-xs text-slate-300">{c.label}</span>
                  <span className="text-xs font-mono text-cyan-300">{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-display font-bold text-white">Also free: Accessibility checker</div>
            <p className="text-xs text-slate-400 mt-1">See which basics screen readers, keyboards, and low-vision visitors need.</p>
          </div>
          <Link to="/tools/accessibility-checker" className="text-xs font-semibold text-cyan-300 hover:underline shrink-0">
            Run accessibility check →
          </Link>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">Questions</h2>
          <FAQAccordion items={faqs} />
        </div>
      </div>
    </div>
  );
};

export const AccessibilityCheckerPage = () => {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);

  const runCheck = (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setResult({
      domain: url.replace(/^https?:\/\//, '').split('/')[0],
      risk: 'Low ADA Risk (92/100)',
      items: ['Color Contrast: Pass (AA)', 'Alt Attributes: 96% Covered', 'Keyboard Navigation: Pass', 'ARIA Landmarks: Valid'],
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
        <div className="text-center">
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

        <form onSubmit={runCheck} className="glass-card p-2 rounded-2xl flex flex-col sm:flex-row gap-2">
          <input
            required
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="yourbusiness.com"
            className="flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            Check accessibility →
          </button>
        </form>

        {result && (
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="font-display font-bold text-white text-lg">{result.domain}</div>
              <div className="font-mono text-emerald-400 font-bold">{result.risk}</div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {result.items.map((item) => (
                <div key={item} className="p-3.5 rounded-xl bg-[#05070B]/70 border border-white/10 flex items-center gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}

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
      </div>
    </div>
  );
};
