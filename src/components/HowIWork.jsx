import React, { useState } from 'react';
import { Compass, Cpu, Rocket, Search, Check } from 'lucide-react';
import { HOW_I_WORK } from '../data/portfolioData';
import { useLang } from '../context/LanguageContext';

const ICONS = [Search, Compass, Cpu, Rocket];

export const HowIWork = () => {
  const { t } = useLang();
  const [activeIdx, setActiveIdx] = useState(0);
  const activeStep = HOW_I_WORK[activeIdx];

  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            {t.homeSections.workEyebrow}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            {t.homeSections.workTitle}
          </h2>
          <p className="text-slate-400 mt-3 text-sm sm:text-base">
            {t.homeSections.workSub}
          </p>
        </div>

        {/* 4-Step Selector */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {HOW_I_WORK.map((step, idx) => {
            const Icon = ICONS[idx];
            const isActive = idx === activeIdx;
            return (
              <button
                key={step.id}
                onClick={() => setActiveIdx(idx)}
                className={`text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-br from-cyan-500/15 to-blue-600/10 border-cyan-400/50 shadow-lg shadow-cyan-500/10'
                    : 'glass-card hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`font-mono text-xs font-bold ${
                      isActive ? 'text-cyan-300' : 'text-slate-500'
                    }`}
                  >
                    {step.number}
                  </span>
                  <Icon
                    className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`}
                  />
                </div>
                <h3 className="font-display text-lg font-bold text-white">{step.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{step.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Active Step Detail Card */}
        <div
          key={activeStep.id}
          className="animate-tab-swap glass-card rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8"
        >
          <div className="max-w-2xl">
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-2">
              Stage {activeStep.number} — {activeStep.title}
            </div>
            <h3 className="font-display text-2xl font-bold text-white mb-3">
              {activeStep.subtitle}
            </h3>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              {activeStep.description}
            </p>
          </div>

          <div className="w-full lg:w-auto shrink-0 bg-[#05070B]/70 border border-white/10 rounded-2xl p-5 min-w-[260px]">
            <div className="text-xs font-mono text-slate-400 uppercase mb-3">
              Key Deliverables
            </div>
            <ul className="space-y-2.5">
              {activeStep.deliverables.map((d) => (
                <li key={d} className="flex items-center gap-2.5 text-sm text-slate-200">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-cyan-400" />
                  </span>
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
