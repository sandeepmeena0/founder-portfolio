import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Cpu } from 'lucide-react';
import { CHALLENGES } from '../data/portfolioData';
import { useLang } from '../context/LanguageContext';

export const ChallengeSelector = () => {
  const { t } = useLang();
  const [selectedId, setSelectedId] = useState(CHALLENGES[0].id);
  const current = CHALLENGES.find((c) => c.id === selectedId) || CHALLENGES[0];

  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            {t.homeSections.chalEyebrow}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            {t.homeSections.chalTitle}
          </h2>
          <p className="text-slate-400 mt-2 max-w-2xl text-sm sm:text-base">
            {t.homeSections.chalSub}
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Problem Selector */}
          <div className="lg:col-span-5 space-y-3">
            {CHALLENGES.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer ${
                    active
                      ? 'bg-cyan-500/15 border-cyan-400/50 text-white shadow-lg shadow-cyan-500/10'
                      : 'glass-card text-slate-300 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle
                      className={`w-5 h-5 shrink-0 ${
                        active ? 'text-cyan-400' : 'text-slate-500'
                      }`}
                    />
                    <span className="font-medium text-sm sm:text-base">{item.label}</span>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      active ? 'text-cyan-400 translate-x-1' : 'text-slate-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Tailored Solution */}
          <div
            key={current.id}
            className="animate-tab-swap lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-cyan-500/20 flex flex-col justify-between"
          >
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 text-xs font-mono mb-4">
                <span className="text-cyan-400 font-semibold">Challenge:</span> {current.painPoint}
              </div>

              <div className="flex items-center gap-2.5 mb-3">
                <Cpu className="w-6 h-6 text-cyan-400" />
                <h3 className="font-display text-2xl font-bold text-white">
                  {current.solutionTitle}
                </h3>
              </div>

              <p className="text-slate-300 leading-relaxed text-sm sm:text-base mb-6">
                {current.solutionSummary}
              </p>

              <div className="mb-6">
                <div className="text-xs font-mono text-slate-400 uppercase mb-2.5">
                  Recommended Tech Stack
                </div>
                <div className="flex flex-wrap gap-2">
                  {current.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-xs font-mono text-cyan-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Expected Impact: {current.impactMetric}
              </div>
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold hover:from-cyan-400 hover:to-blue-500 transition-all"
              >
                Build This For My Business
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
