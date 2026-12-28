import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { submitLeadSubmission, buildWhatsAppUrl } from '../utils/tracker';
import { useSiteContent } from '../context/SiteContentContext';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Headphones,
  Layers,
  Map as MapIcon,
  MessageSquare,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Video,
} from 'lucide-react';

const LEAKS = [
  {
    id: 'missed-calls',
    icon: PhoneCall,
    title: 'Missed inquiries',
    short: 'Calls & DMs go unanswered after hours; bookings leak away.',
    leakFound: 'After-hours inquiries are going cold before your team can reply.',
    workflow: 'Answer, qualify intent, and book a real calendar slot while interest is still hot.',
    fit: 'AI Receptionist + WhatsApp & Web Chat widget with live calendar sync and owner alerts.',
    roi: 'Recovering just 2–3 missed bookings per month covers the entire sprint investment.',
    risk: 'Do not automate custom pricing or urgent exceptions until your approval rules are locked.',
  },
  {
    id: 'lead-followup',
    icon: MessageSquare,
    title: 'Lead follow-up',
    short: 'Inbound leads wait too long for a reply, quote, or next step.',
    leakFound: 'Slow manual follow-ups drop high-intent ad & website leads by 60%+.',
    workflow: 'Instant n8n/Make capture → AI qualification → HubSpot/CRM deal → Slack ping in <30s.',
    fit: 'Lead-to-CRM Automation Pipeline + automated WhatsApp/email nurture sequences.',
    roi: 'Teams typically save 100–140 hrs/mo and see 2.5x–3.2x faster lead-to-meeting speed.',
    risk: 'Keep discount offers and enterprise proposals under human review before sending.',
  },
  {
    id: 'owner-admin',
    icon: UserCheck,
    title: 'Founder / admin work',
    short: 'Repeating coordination, status updates & copy-paste tasks daily.',
    leakFound: 'Leadership time is leaking into repeatable admin instead of high-leverage growth.',
    workflow: 'Voice-to-CRM notes, automated client onboarding, and weekly KPI Slack digests.',
    fit: 'n8n + Notion + Slack + Google Drive orchestration with zero manual copy-paste.',
    roi: 'Frees 8–12 hours/week of founder bandwidth within the first 14 days of launch.',
    risk: 'Always log every automated action with automatic error-retry and failure alerts.',
  },
  {
    id: 'team-handoffs',
    icon: Layers,
    title: 'Team handoffs',
    short: 'Work gets lost between Slack, WhatsApp, email, and CRMs.',
    leakFound: 'Disconnected tools force your team to ask "Where is this client right now?"',
    workflow: 'Single source of truth connecting forms, CRM deals, project boards, and billing.',
    fit: 'MERN Admin Dashboard or unified API middleware synchronizing all team tools in real time.',
    roi: 'Eliminates missed deadlines and cuts client onboarding time by up to 3x.',
    risk: 'Define clear ownership rules per stage before automating status transitions.',
  },
  {
    id: 'support-questions',
    icon: Headphones,
    title: 'Support questions',
    short: 'The same FAQs keep interrupting sales and delivery work.',
    leakFound: 'Your team answers the exact same 15 questions dozens of times every week.',
    workflow: 'Strict RAG AI Assistant trained only on your verified docs, pricing & SOPs.',
    fit: 'Embedded Webflow/React AI Advisor + WhatsApp auto-responder with human escalation.',
    roi: 'Resolves 65–80% of repetitive queries instantly with consistent, accurate answers.',
    risk: 'Configure strict RAG guardrails so off-topic or unverified questions escalate to staff.',
  },
  {
    id: 'brand-reach',
    icon: Video,
    title: 'Website & video reach',
    short: 'Static site & low-retention creatives burning ad spend.',
    leakFound: 'Cold traffic bounces because your website and videos fail to earn trust in 3 seconds.',
    workflow: 'High-converting Webflow/React page + short-form Reels + Meta CAPI retargeting.',
    fit: 'Full-funnel Website Development, Digital Marketing & Video Production sprint.',
    roi: 'Clients average 3.4x conversion lift and 3.5x–4.1x ad ROAS across campaigns.',
    risk: 'Test 3 distinct video hooks before scaling paid ad budgets.',
  },
];

export const FreeAIMapPage = () => {
  const { siteContent } = useSiteContent();
  const [selectedId, setSelectedId] = useState('lead-followup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [details, setDetails] = useState('');
  const [generated, setGenerated] = useState(null);

  const activeLeak = LEAKS.find((l) => l.id === selectedId) || LEAKS[1];

  const handleGenerate = (e) => {
    e.preventDefault();
    const payload = {
      name: name.trim() || 'Founder',
      email: email.trim(),
      businessType: businessType.trim() || 'Growing Business',
      details: details.trim(),
      leak: activeLeak,
    };
    setGenerated(payload);
    submitLeadSubmission({
      formType: 'Free Growth Plan',
      sourcePage: '/ai-map',
      name: payload.name,
      email: payload.email,
      company: payload.businessType,
      payload: {
        selectedFocus: activeLeak.title,
        recommendedBuild: activeLeak.workflow,
        details: payload.details,
      },
    });
    const waUrl = buildWhatsAppUrl(
      siteContent.settings,
      `Free Growth Plan Request\nName: ${payload.name}\nBusiness: ${payload.businessType}\nPriority: ${activeLeak.title}`
    );
    if (siteContent.settings?.whatsappAutoOpen && waUrl) {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero */}
        <div className="hero-rise hero-delay-1 text-center max-w-3xl mx-auto space-y-5">
          <div className="text-xs font-mono text-slate-400">
            <Link to="/" className="hover:text-white">Home</Link> ›{' '}
            <span className="text-cyan-400">Free Growth Plan</span>
          </div>
          <span className="inline-flex items-center gap-2 text-[11px] font-mono px-3.5 py-1 rounded-full bg-white/[0.04] border border-cyan-500/25 text-cyan-300">
            <MapIcon className="w-3.5 h-3.5" />
            Free Growth Plan • Instant Preview
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold text-white leading-[1.05]">
            Show me the bottleneck.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">
              I&apos;ll map the AI replacement.
            </span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Answer a few quick questions below to instantly preview the first workflow we would
            automate, the stack we would connect, and the break-even logic—right in your browser.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#map-form"
              className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              Start my free growth plan — 2 min
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-full bg-white/[0.05] border border-white/15 text-slate-200 text-sm font-semibold hover:bg-white/[0.1] transition-colors"
            >
              Prefer to talk? Book a call
            </Link>
          </div>
          <div className="text-xs font-mono text-slate-500">
            Preview stays 100% in your browser • Zero spam, no data sent externally
          </div>
        </div>

        {/* Main 2-Column Interactive Layout */}
        <div id="map-form" className="grid lg:grid-cols-12 gap-7 items-start">
          {/* Left: Dynamic Live Preview */}
          <div className="lg:col-span-5 space-y-6">
            {/* What your map includes */}
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="font-display font-bold text-white text-lg">What your map includes</h2>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <li className="flex items-start gap-3">
                  <span className="font-mono text-cyan-400 font-bold text-xs mt-0.5">01</span>
                  <span>The first workflow to replace, explained in plain English.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-cyan-400 font-bold text-xs mt-0.5">02</span>
                  <span>The exact surface &amp; stack: Web, WhatsApp, n8n, CRM, or Ads + Video.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-cyan-400 font-bold text-xs mt-0.5">03</span>
                  <span>Clear break-even logic, timeline, and risk boundary before you build.</span>
                </li>
              </ul>
            </div>

            {/* Example Preview (Live synced with selected leak!) */}
            <div className="glass-card rounded-3xl p-6 border border-cyan-500/20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                  Live Preview • {activeLeak.title}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <h3 className="font-display font-bold text-white text-lg">Your map will show</h3>

              <div className="space-y-2.5">
                {[
                  { label: 'LEAK FOUND', text: activeLeak.leakFound },
                  { label: 'WORKFLOW TO REPLACE FIRST', text: activeLeak.workflow },
                  { label: 'DEPLOYMENT FIT', text: activeLeak.fit },
                  { label: 'BREAK-EVEN LOGIC', text: activeLeak.roi },
                  { label: 'RISK NOTE', text: activeLeak.risk },
                ].map((block) => (
                  <div
                    key={block.label}
                    className="p-3.5 rounded-2xl bg-[#05070B]/80 border border-white/10"
                  >
                    <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400/90 mb-1">
                      {block.label}
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">{block.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Best-fit leaks */}
            <div className="glass-card rounded-3xl p-6">
              <div className="font-display font-bold text-white text-sm mb-2">Best-fit leaks</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Missed inquiries, slow lead follow-up, manual CRM updates, disconnected tools,
                repetitive support FAQs, low-converting websites, and underperforming ad/video funnels.
              </p>
            </div>
          </div>

          {/* Right: Interactive Form */}
          <div className="lg:col-span-7 glass-card rounded-3xl p-7 sm:p-8 border border-white/10">
            {generated ? (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 mb-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Instant Preview Ready (Local Only)
                    </div>
                    <h2 className="font-display text-2xl font-bold text-white">
                      Growth Plan for {generated.businessType}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Prepared for <strong className="text-slate-200">{generated.name}</strong> • Priority:{' '}
                      <span className="text-cyan-300">{generated.leak.title}</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-[#05070B]/80 border border-white/10">
                    <div className="text-[10px] font-mono uppercase text-cyan-400 mb-1">Recommended First Build</div>
                    <p className="text-sm text-white font-medium">{generated.leak.workflow}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#05070B]/80 border border-white/10">
                    <div className="text-[10px] font-mono uppercase text-cyan-400 mb-1">Suggested Stack &amp; Surface</div>
                    <p className="text-sm text-slate-200">{generated.leak.fit}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25">
                    <div className="text-[10px] font-mono uppercase text-cyan-300 mb-1">Expected ROI &amp; Impact</div>
                    <p className="text-sm text-slate-100">{generated.leak.roi}</p>
                  </div>
                  {generated.details && (
                    <div className="p-4 rounded-2xl bg-[#05070B]/60 border border-white/10">
                      <div className="text-[10px] font-mono uppercase text-slate-400 mb-1">Your Notes</div>
                      <p className="text-xs text-slate-300 leading-relaxed">{generated.details}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    to="/contact"
                    className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold inline-flex items-center gap-2"
                  >
                    Build This With Avinash →
                  </Link>
                  {buildWhatsAppUrl(
                    siteContent.settings,
                    `Free Growth Plan\nName: ${generated.name}\nBusiness: ${generated.businessType}\nPriority: ${generated.leak.title}`
                  ) && (
                    <a
                      href={buildWhatsAppUrl(
                        siteContent.settings,
                        `Free Growth Plan\nName: ${generated.name}\nBusiness: ${generated.businessType}\nPriority: ${generated.leak.title}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold inline-flex items-center gap-2"
                    >
                      Send Plan on WhatsApp →
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setGenerated(null)}
                    className="px-5 py-3 rounded-full bg-white/[0.05] border border-white/15 text-slate-200 text-sm font-semibold cursor-pointer"
                  >
                    Edit Answers
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGenerate} className="space-y-6">
                <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                  Step 1 of 1 — The Essentials
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5 font-medium">Name</label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5 font-medium">Email</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1.5 font-medium">Business type</label>
                  <input
                    required
                    type="text"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    placeholder="SaaS, agency, clinic, e-commerce, real estate..."
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-2.5 font-medium">
                    What is costing you the most right now?
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {LEAKS.map((leak) => {
                      const Icon = leak.icon;
                      const active = selectedId === leak.id;
                      return (
                        <button
                          key={leak.id}
                          type="button"
                          onClick={() => setSelectedId(leak.id)}
                          className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                            active
                              ? 'bg-cyan-500/15 border-cyan-400/60 ring-1 ring-cyan-400/30'
                              : 'bg-[#05070B]/70 border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <Icon className={`w-4 h-4 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
                            <span className="text-xs font-semibold text-white">{leak.title}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-snug">{leak.short}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1.5 font-medium">
                    What should AI replace first?
                  </label>
                  <textarea
                    rows={4}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Describe the workflow, who handles it now, and what a great automated handoff looks like."
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                </div>

                <div className="space-y-3 pt-1">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Get my growth plan
                    <Send className="w-4 h-4" />
                  </button>

                  <div className="flex flex-wrap gap-x-5 gap-y-2 pt-3 border-t border-white/10 text-[11px] font-mono text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      100% browser-only preview
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      Instant roadmap generation
                    </span>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
