import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Mail,
  MapPin,
  Maximize2,
  Monitor,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';

export const CmsPagePreview = ({
  subTab,
  founder = {},
  home = {},
  about = {},
  expertise = {},
  ventures = [],
  portfolioMeta = {},
  caseStudies = [],
  aiLabMeta = {},
  aiLabItems = [],
  contact = {},
  settings = {},
  customPage = null,
}) => {
  const [viewport, setViewport] = useState('desktop'); // 'desktop' | 'mobile'
  const [expanded, setExpanded] = useState(false);

  const routeMap = {
    founder: '/',
    about: '/about',
    expertise: '/expertise',
    ventures: '/#ventures',
    caseStudies: '/portfolio',
    aiLab: '/ai-lab',
    contact: '/contact',
    customPage: customPage ? `/p/${customPage.slug}` : '/p/custom',
  };
  const liveRoute = routeMap[subTab] || '/';

  const renderPreviewBody = () => {
    if (subTab === 'founder') {
      const metrics = home.metrics || [];
      const testimonials = home.testimonials || [];
      return (
        <div className="space-y-6">
          {/* Hero Preview */}
          <div className={`grid gap-5 items-center ${viewport === 'mobile' ? 'grid-cols-1' : 'sm:grid-cols-12'}`}>
            <div className={viewport === 'mobile' ? 'space-y-3' : 'sm:col-span-7 space-y-3'}>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[10px] font-mono text-cyan-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {home.badge || 'AI & Full-Stack Growth Systems'}
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
                {home.h1a || 'Designing'}{' '}
                <span className="text-cyan-300">{home.h1b || 'Autonomous AI'}</span>{' '}
                {home.h1c || '& Growth Systems.'}
              </h1>
              <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                {home.subheadline ||
                  'AI Automation, Website Development, Digital Marketing, and Video Production under one roof.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="px-3 py-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 text-[11px] font-semibold">
                  {home.btn1 || 'Explore Systems'} →
                </span>
                <span className="px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-slate-200 text-[11px]">
                  {home.btn2 || 'Ask AI Advisor'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10">
                {metrics.slice(0, 3).map((m, i) => (
                  <div key={i}>
                    <div className={`font-display text-base font-bold ${i === 1 ? 'text-cyan-400' : 'text-white'}`}>
                      {m.val}
                    </div>
                    <div className="text-[9px] font-mono text-slate-400 truncate">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className={viewport === 'mobile' ? '' : 'sm:col-span-5'}>
              <div className="rounded-2xl border border-white/15 bg-[#070B14] p-2 space-y-2">
                <div className="aspect-[4/4] rounded-xl overflow-hidden bg-slate-900 relative">
                  <img
                    src={founder.image || '/avinash-gour.jpg'}
                    alt={founder.name || 'Founder'}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-x-1.5 bottom-1.5 rounded-lg bg-black/75 backdrop-blur px-2.5 py-1.5 border border-white/10">
                    <div className="text-xs font-bold text-white truncate">{founder.name || 'Avinash Gour'}</div>
                    <div className="text-[9px] font-mono text-cyan-300 truncate">
                      {founder.title || 'Founder & AI Architect'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Client Outcomes Preview */}
          <div className="pt-4 border-t border-white/10 space-y-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
              {home.testimonialsEyebrow || 'Client Outcomes'}
            </div>
            <div className="font-display text-sm font-bold text-white">
              {home.testimonialsTitle || 'Trusted by Founders & Teams'}
            </div>
            <div className={`grid gap-2.5 ${viewport === 'mobile' ? 'grid-cols-1' : 'sm:grid-cols-3'}`}>
              {testimonials.slice(0, 3).map((item, i) => (
                <div key={i} className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-2">
                  <p className="text-[10px] text-slate-300 italic line-clamp-3">{item.quote}</p>
                  <div className="text-[10px] font-semibold text-white truncate">{item.author}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Strip Preview */}
          <div className="rounded-xl bg-[#04060A] border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2 text-[10px]">
            <div className="min-w-0">
              <div className="font-semibold text-white truncate">
                {settings.footerCtaHeading || 'Ready to scale your operations?'}
              </div>
              <div className="text-slate-400 truncate">
                {founder.tagline || settings.footerCtaSub}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
              Footer Preview
            </span>
          </div>
        </div>
      );
    }

    if (subTab === 'about') {
      return (
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
              {about.eyebrow}
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
              {about.headline}
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              {about.bio ||
                `I'm ${founder.name || 'Avinash Gour'}, Founder & CEO of Infotive Solutions and Code of School.`}
            </p>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
              {(about.stats || []).slice(0, 3).map((s, i) => (
                <div key={i}>
                  <div className={`font-display text-base font-bold ${i === 1 ? 'text-cyan-400' : 'text-white'}`}>
                    {s.val}
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 truncate">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border-l-2 border-cyan-400 bg-white/[0.02] pl-3 py-2 space-y-1">
            <div className="text-[10px] font-mono text-cyan-400">DIGITAL PHILOSOPHY</div>
            <p className="text-xs text-slate-100 font-medium line-clamp-3">{about.philosophy}</p>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase text-cyan-400">
              Journey Milestones ({(about.journey || []).length})
            </div>
            <div className="space-y-1.5">
              {(about.journey || []).slice(0, 3).map((j, i) => (
                <div key={i} className="rounded-lg bg-white/[0.03] border border-white/10 px-3 py-2 flex items-baseline gap-2.5 text-xs">
                  <span className="font-mono text-cyan-400 font-bold">{j.year}</span>
                  <span className="font-semibold text-white truncate">{j.title}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(about.principles || []).slice(0, 4).map((p, i) => (
              <div key={i} className="rounded-lg bg-white/[0.03] border border-white/10 p-2">
                <div className="text-[9px] font-mono text-cyan-400">{p.num}</div>
                <div className="text-[11px] font-bold text-white truncate">{p.title}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (subTab === 'expertise') {
      const pillars = expertise.pillars || [];
      return (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
              {expertise.eyebrow}
            </span>
            <h1 className="font-display text-xl font-bold text-white leading-tight">
              {expertise.headline}
            </h1>
            <p className="text-xs text-slate-300 line-clamp-2">{expertise.subheadline}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
            {(expertise.stats || []).slice(0, 3).map((s, i) => (
              <div key={i}>
                <div className="font-display text-sm font-bold text-cyan-300">{s.val}</div>
                <div className="text-[9px] font-mono text-slate-400 truncate">{s.label}</div>
              </div>
            ))}
          </div>
          <div className={`grid gap-2.5 ${viewport === 'mobile' ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
            {pillars.map((p, i) => (
              <div key={i} className="rounded-xl bg-white/[0.03] border border-white/10 overflow-hidden">
                {p.img && (
                  <div className="h-20 w-full overflow-hidden bg-slate-900">
                    <img src={p.img} alt={p.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-2.5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-cyan-400">{p.num || String(i + 1).padStart(2, '0')}</span>
                    <span className="text-emerald-400">{p.metric}</span>
                  </div>
                  <div className="text-xs font-bold text-white truncate">{p.title}</div>
                  <p className="text-[10px] text-slate-400 line-clamp-2">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (subTab === 'ventures') {
      return (
        <div className="space-y-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
            Home Ventures Ecosystem ({ventures.length})
          </div>
          <div className={`grid gap-2.5 ${viewport === 'mobile' ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
            {ventures.map((v, i) => (
              <div key={i} className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 space-y-1.5">
                <span className="inline-block px-2 py-0.5 rounded-full bg-cyan-500/15 text-[9px] font-mono text-cyan-300">
                  {v.badge || 'Venture'}
                </span>
                <div className="font-display text-sm font-bold text-white truncate">{v.name}</div>
                <div className="text-[10px] font-mono text-slate-400">{v.role} • {v.metric}</div>
                <p className="text-[11px] text-slate-300 line-clamp-2">{v.tagline}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (subTab === 'caseStudies') {
      return (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
              {portfolioMeta.eyebrow}
            </span>
            <h1 className="font-display text-xl font-bold text-white leading-tight">
              {portfolioMeta.headline}
            </h1>
            <p className="text-xs text-slate-400 line-clamp-2">{portfolioMeta.subheadline}</p>
          </div>
          <div className={`grid gap-2.5 ${viewport === 'mobile' ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
            {caseStudies.slice(0, 4).map((cs, i) => (
              <div key={i} className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden">
                {cs.image && (
                  <div className="h-24 w-full overflow-hidden bg-slate-900">
                    <img src={cs.image} alt={cs.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-3 space-y-1">
                  <div className="flex items-center justify-between text-[9px] font-mono">
                    <span className="text-cyan-300 truncate">{cs.category}</span>
                    <span className="text-emerald-400 shrink-0">{cs.metric || cs.impact}</span>
                  </div>
                  <div className="text-xs font-bold text-white truncate">{cs.title}</div>
                  <p className="text-[10px] text-slate-400 line-clamp-2">{cs.description || cs.summary}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10">
            {(portfolioMeta.stats || []).map((s, i) => (
              <div key={i}>
                <div className="font-display text-sm font-bold text-white">{s.val}</div>
                <div className="text-[9px] font-mono text-cyan-400 truncate">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (subTab === 'aiLab') {
      return (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-cyan-400">
              <FlaskConical className="w-3.5 h-3.5" />
              {aiLabMeta.eyebrow}
            </div>
            <h1 className="font-display text-xl font-bold text-white leading-tight">
              {aiLabMeta.headline}
            </h1>
            <p className="text-xs text-slate-400 line-clamp-2">{aiLabMeta.subheadline}</p>
          </div>
          <div className={`grid gap-2.5 ${viewport === 'mobile' ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
            {aiLabItems.slice(0, 4).map((item, i) => (
              <div key={i} className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-1.5">
                <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-500/15 text-[9px] font-mono text-indigo-300">
                  {item.status}
                </span>
                <div className="text-xs font-bold text-white truncate">{item.name || item.title}</div>
                <p className="text-[10px] text-slate-400 line-clamp-2">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (subTab === 'contact') {
      return (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
              {contact.eyebrow}
            </span>
            <h1 className="font-display text-xl font-bold text-white">{contact.heading}</h1>
            <p className="text-xs text-slate-300">{contact.subheading}</p>
          </div>
          <div className="rounded-2xl bg-[#05070B]/80 border border-white/10 p-4 space-y-2.5">
            <div className="h-8 rounded-lg bg-white/[0.04] border border-white/10 px-3 flex items-center text-[11px] text-slate-500">
              Your Name
            </div>
            <div className="h-8 rounded-lg bg-white/[0.04] border border-white/10 px-3 flex items-center text-[11px] text-slate-500">
              Work Email
            </div>
            <div className="h-14 rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2 text-[11px] text-slate-500">
              Project Requirements...
            </div>
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-[11px] font-semibold text-white">
              <Mail className="w-3 h-3" /> Send Message
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-[10px] font-mono text-slate-400">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3 text-cyan-400" /> {contact.location}
            </span>
            <span>• {contact.responseNote}</span>
          </div>
        </div>
      );
    }

    if (subTab === 'customPage' && customPage) {
      return (
        <div className="space-y-4">
          {customPage.badge && (
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-[10px] font-mono text-cyan-300">
              {customPage.badge}
            </span>
          )}
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
            {customPage.title || 'Custom Page Title'}
          </h1>
          {customPage.subtitle && (
            <p className="text-xs text-slate-300 leading-relaxed">{customPage.subtitle}</p>
          )}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2.5">
            {String(customPage.body || '')
              .split(/\n{2,}/)
              .filter(Boolean)
              .slice(0, 4)
              .map((para, idx) => (
                <p key={idx} className="text-xs text-slate-200 leading-relaxed">
                  {para}
                </p>
              ))}
            {customPage.ctaText && (
              <div className="pt-1">
                <span className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-[11px] font-semibold text-white">
                  {customPage.ctaText} <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }

    return null;
  };

  const browserFrame = (isModal = false) => (
    <div
      className={`rounded-2xl border border-cyan-500/25 bg-[#05070B] overflow-hidden shadow-2xl mx-auto transition-all ${
        viewport === 'mobile' && !isModal
          ? 'max-w-[360px]'
          : viewport === 'mobile' && isModal
          ? 'max-w-[390px]'
          : 'w-full'
      }`}
    >
      {/* Simulated Browser Chrome */}
      <div className="px-3 py-2 border-b border-white/10 bg-[#0A0F1A] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-2 h-2 rounded-full bg-rose-400/70" />
          <span className="w-2 h-2 rounded-full bg-amber-400/70" />
          <span className="w-2 h-2 rounded-full bg-emerald-400/70" />
        </div>
        <div className="flex-1 min-w-0 px-2.5 py-0.5 rounded-md bg-[#05070B] border border-white/10 text-[10px] font-mono text-slate-400 truncate text-center">
          infotivesolutions.com{liveRoute}
        </div>
        <a
          href={liveRoute}
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 hover:text-cyan-300 shrink-0"
          title="Open actual live page"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Preview Body */}
      <div
        data-lenis-prevent
        className={`p-4 sm:p-5 overflow-y-auto overscroll-contain ${
          isModal ? 'max-h-[75vh]' : 'max-h-[calc(100vh-14rem)] min-h-[320px]'
        }`}
      >
        {renderPreviewBody()}
      </div>
    </div>
  );

  return (
    <>
      <div className="glass-card rounded-3xl p-4 sm:p-5 border border-cyan-500/25 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-cyan-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Page Preview
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Instant preview as you edit — click Save to publish live.
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-lg bg-white/[0.04] border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewport === 'desktop' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'
                }`}
                title="Desktop preview"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewport === 'mobile' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'
                }`}
                title="Mobile preview"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="p-1.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-slate-300 hover:text-cyan-300 cursor-pointer"
              title="Expand full preview"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {browserFrame(false)}
      </div>

      {expanded &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-lenis-prevent
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center overflow-y-auto overscroll-contain"
          >
            <div className="w-full max-w-5xl space-y-3 my-auto">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-mono text-cyan-300">
                  <Sparkles className="w-4 h-4" />
                  Full Interactive Preview ({viewport})
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewport((v) => (v === 'desktop' ? 'mobile' : 'desktop'))}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.08] border border-white/15 text-slate-200 hover:text-white cursor-pointer"
                  >
                    Switch to {viewport === 'desktop' ? 'Mobile' : 'Desktop'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-500/35 text-rose-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Close
                  </button>
                </div>
              </div>
              {browserFrame(true)}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
