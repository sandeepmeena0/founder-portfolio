import React, { useEffect, useRef } from 'react';
import { ArrowRight, Bot, Layers, Zap, Sparkles, CheckCircle2, Cpu } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useLang } from '../context/LanguageContext';
import { CountUpMetric } from './MotionPrimitives';
import { ScrollReveal } from './ScrollReveal';

export const Hero = () => {
  const { t } = useLang();
  const { siteContent } = useSiteContent();
  const founder = siteContent.founder;
  const ventures = siteContent.ventures;
  const home = siteContent.home || {};
  const portraitRef = useRef(null);

  // Subtle GPU-only scroll parallax on founder portrait
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const el = portraitRef.current;
      if (!el) return;
      const y = window.scrollY;
      if (y > 1100) return;
      el.style.transform = `translate3d(0, ${Math.round(y * 0.08 * 10) / 10}px, 0)`;
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateParallax);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return (
    <section id="home" className="relative pt-24 pb-20 lg:pt-28 lg:pb-24 overflow-hidden">
      {/* Hero-only subtle faded grid */}
      <div className="pointer-events-none absolute inset-0 bg-hero-grid" />
      {/* Deep Aurora Ambient Glows */}
      <div className="pointer-events-none absolute -top-40 left-1/4 w-[620px] h-[620px] bg-cyan-500/12 rounded-full blur-[140px]" />
      <div className="pointer-events-none absolute top-10 right-1/5 w-[480px] h-[480px] bg-indigo-600/15 rounded-full blur-[140px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-14 items-center">
          {/* Left: Positioning & Headline */}
          <div className="lg:col-span-7 space-y-8">
            <div className="hero-rise hero-delay-1 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.04] border border-cyan-500/30 text-cyan-300 text-xs font-mono tracking-wider shadow-inner">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {home.badge || t.hero.badge}
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-bold tracking-tight text-white leading-[1.04]">
              <span className="hero-mask-wrap">
                <span className="hero-mask-line hero-delay-1">{home.h1a || t.hero.h1a}</span>
              </span>{' '}
              <span className="hero-mask-wrap">
                <span className="hero-mask-line hero-delay-2 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-400">
                  {home.h1b || t.hero.h1b}
                </span>
              </span>{' '}
              <span className="hero-mask-wrap">
                <span className="hero-mask-line hero-delay-3">{home.h1c || t.hero.h1c}</span>
              </span>
            </h1>

            <p className="hero-rise hero-delay-3 text-base sm:text-lg text-slate-300/90 max-w-2xl leading-relaxed font-normal">
              {home.subheadline || t.hero.sub}
            </p>

            {/* Dual CTAs */}
            <div className="hero-rise hero-delay-4 flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#systems-3d"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-semibold text-sm bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 hover:from-cyan-300 hover:to-blue-500 shadow-[0_0_30px_rgba(34,211,238,0.35)] transition-all duration-300"
              >
                {home.btn1 || t.hero.btn1}
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#ai-chatbot"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-semibold text-sm bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 text-slate-100 backdrop-blur-md transition-all duration-300"
              >
                <Bot className="w-4 h-4 text-cyan-400" />
                {home.btn2 || t.hero.btn2}
              </a>
            </div>

            {/* Precision Metrics Bar */}
            <div className="hero-rise hero-delay-5 grid grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-lg">
              {(home.metrics && home.metrics.length > 0
                ? home.metrics
                : [
                    { val: '40+', label: t.hero.m1 },
                    { val: '12K+', label: t.hero.m2 },
                    { val: '11', label: t.hero.m3 },
                  ]
              ).map((m, idx) => {
                const defaultLabels = ['Systems Deployed', 'Hours Automated', 'Countries Served'];
                const fallbackTranslated = [t.hero.m1, t.hero.m2, t.hero.m3][idx] || m.label;
                const displayLabel =
                  m.label && m.label !== defaultLabels[idx] ? m.label : fallbackTranslated;
                return (
                  <div key={idx}>
                    <div
                      className={`font-display text-3xl font-bold ${
                        idx === 1 ? 'text-cyan-400' : 'text-white'
                      }`}
                    >
                      <CountUpMetric value={m.val} />
                    </div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5 uppercase tracking-wider">
                      {displayLabel}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Founder Portrait with Floating Telemetry HUD */}
          <div className="hero-rise hero-delay-6 lg:col-span-5 flex justify-center lg:justify-end">
            <div ref={portraitRef} className="relative w-full max-w-[400px] will-change-transform">
              {/* Subtle ambient halo */}
              <div className="absolute -inset-2 rounded-[28px] bg-gradient-to-tr from-cyan-500/30 via-blue-500/15 to-indigo-500/30 blur-xl opacity-75" />

              {/* Floating Top-Left HUD Pill */}
              <div className="hidden sm:flex absolute -left-8 top-10 z-20 glass-card rounded-2xl px-3.5 py-2.5 items-center gap-2.5 border border-cyan-500/30 animate-float-slow">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Core Stack</div>
                  <div className="text-xs font-semibold text-white">AI + n8n + Webflow</div>
                </div>
              </div>

              <div className="relative glass-card rounded-[28px] p-3 overflow-hidden">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-slate-950">
                  <img
                    src={founder.image}
                    alt={founder.name}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030508] via-[#030508]/20 to-transparent opacity-90" />

                  {/* Bottom Identity Card */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3.5 sm:left-3.5 sm:right-3.5 glass-card rounded-xl sm:rounded-2xl px-3 py-2.5 sm:p-3.5 border border-white/15">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display font-bold text-white text-base sm:text-lg leading-tight truncate">
                        {founder.name}
                      </p>
                      <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] sm:text-[11px] font-mono">
                        <CheckCircle2 className="w-3 h-3" />
                        Online
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-cyan-300 font-mono mt-0.5 leading-snug">
                      {founder.title}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ventures Ecosystem */}
        <div className="mt-20 pt-12 border-t border-white/10">
          <div className="flex items-center gap-2.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-cyan-400 mb-7">
            <Sparkles className="w-6 h-6 text-cyan-400" />
            {t.hero.ventures}
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {ventures.map((v, idx) => (
              <ScrollReveal key={v.name} delay={idx * 90} className="h-full">
                <a
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-card glass-card-hover rounded-2xl p-6 h-full flex flex-col justify-between relative overflow-hidden cursor-pointer block"
                >
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                        {v.badge}
                      </span>
                      {idx === 0 ? (
                        <Layers className="w-4 h-4 text-slate-400" />
                      ) : idx === 1 ? (
                        <Zap className="w-4 h-4 text-cyan-400" />
                      ) : (
                        <Bot className="w-4 h-4 text-indigo-400" />
                      )}
                    </div>
                    <h3 className="font-display font-bold text-white text-xl">{v.name}</h3>
                    <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">{v.tagline}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">{v.role}</span>
                    <span className="font-mono text-cyan-300 font-semibold">{v.metric}</span>
                  </div>
                </a>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
