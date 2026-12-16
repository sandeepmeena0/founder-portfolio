import React, { useState } from 'react';
import { Bot, Globe, Workflow, ArrowRight, Rotate3d, Zap } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const LAYERS = [
  {
    id: 'webflow',
    title: 'Webflow Experience Layer',
    subtitle: 'High-Velocity Frontend & CMS',
    icon: Globe,
    color: 'from-blue-500/20 to-indigo-500/10 border-blue-400/40',
    badge: '01 • Interface',
    details:
      'Captures visitor intent, interactive forms, and dynamic CMS content—sending real-time webhook payloads in <50ms.',
    nodes: ['Interactive UI', 'Webflow CMS', 'Webhook Trigger'],
  },
  {
    id: 'automation',
    title: 'Automation Orchestrator',
    subtitle: 'n8n • Make • Custom APIs',
    icon: Workflow,
    color: 'from-cyan-500/20 to-teal-500/10 border-cyan-400/40',
    badge: '02 • Middleware',
    details:
      'Routes, enriches, and validates data across HubSpot, Slack, Notion, and PostgreSQL with zero manual intervention.',
    nodes: ['n8n / Make', 'Data Enrichment', 'CRM & Slack Sync'],
  },
  {
    id: 'ai',
    title: 'Autonomous AI Core',
    subtitle: 'LLMs • RAG • Voice & Chat Agents',
    icon: Bot,
    color: 'from-purple-500/20 to-cyan-500/10 border-purple-400/40',
    badge: '03 • Intelligence',
    details:
      'Reasons over your company knowledge base, qualifies leads, drafts proposals, and executes tool calls autonomously.',
    nodes: ['OpenAI / Claude', 'Vector RAG', 'Tool-Calling Agents'],
  },
];

export const BehindTheSystems3D = () => {
  const { t } = useLang();
  const [activeLayer, setActiveLayer] = useState('automation');
  const [is3D, setIs3D] = useState(true);

  const current = LAYERS.find((l) => l.id === activeLayer) || LAYERS[1];

  return (
    <section id="systems-3d" className="py-20 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-micro-dots" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              {t.homeSections.sysEyebrow}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
              {t.homeSections.sysTitle}
            </h2>
            <p className="text-slate-400 mt-2 max-w-2xl text-sm sm:text-base">
              {t.homeSections.sysSub}
            </p>
          </div>

          <button
            onClick={() => setIs3D(!is3D)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs font-mono text-cyan-300 hover:border-cyan-400/50 transition-all cursor-pointer w-fit"
          >
            <Rotate3d className="w-4 h-4" />
            {is3D ? '3D Perspective: ON' : 'Flat View: ON'}
          </button>
        </div>

        {/* 3D Connected Pipeline */}
        <div className="perspective-1200 py-4">
          <div
            className={`grid lg:grid-cols-3 gap-6 transition-transform duration-700 preserve-3d ${
              is3D ? 'lg:[transform:rotateX(10deg)_rotateY(-4deg)]' : ''
            }`}
          >
            {LAYERS.map((layer, idx) => {
              const Icon = layer.icon;
              const isSelected = activeLayer === layer.id;
              return (
                <div
                  key={layer.id}
                  onClick={() => setActiveLayer(layer.id)}
                  className={`relative rounded-3xl p-6 border bg-gradient-to-br ${layer.color} backdrop-blur-xl cursor-pointer transition-all duration-300 ${
                    isSelected
                      ? 'scale-[1.03] shadow-2xl shadow-cyan-500/20 ring-1 ring-cyan-400/50'
                      : 'opacity-85 hover:opacity-100 hover:-translate-y-1'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-black/40 text-cyan-300 border border-white/10">
                      {layer.badge}
                    </span>
                    <Icon className="w-5 h-5 text-white" />
                  </div>

                  <h3 className="font-display text-xl font-bold text-white">{layer.title}</h3>
                  <p className="text-xs font-mono text-slate-300 mt-1">{layer.subtitle}</p>

                  <div className="mt-5 space-y-2">
                    {layer.nodes.map((node) => (
                      <div
                        key={node}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#05070B]/70 border border-white/10 text-xs text-slate-200"
                      >
                        <span>{node}</span>
                        <Zap className="w-3.5 h-3.5 text-cyan-400" />
                      </div>
                    ))}
                  </div>

                  {/* Connector arrow on desktop */}
                  {idx < 2 && (
                    <div className="hidden lg:flex absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#05070B] border border-cyan-400/40 items-center justify-center shadow-lg">
                      <ArrowRight className="w-4 h-4 text-cyan-400 animate-pulse" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Layer Inspector */}
        <div className="mt-8 glass-card rounded-2xl p-5 sm:p-6 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-cyan-400 uppercase">
              Inspecting: {current.title}
            </span>
            <p className="text-sm text-slate-200 mt-1">{current.details}</p>
          </div>
          <a
            href="#contact"
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-all"
          >
            Request Architecture Audit
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
};
