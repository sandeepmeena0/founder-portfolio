import React, { useState } from 'react';
import { Globe2, MapPin, Activity } from 'lucide-react';
import { MAP_NODES } from '../data/portfolioData';

export const DigitalImpactMap = () => {
  const [selected, setSelected] = useState(MAP_NODES[0]);
  const hub = MAP_NODES[0]; // India

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-micro-dots" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Global Footprint
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
              Digital Impact Map
            </h2>
            <p className="text-slate-400 mt-2 max-w-xl text-sm sm:text-base">
              Engineered in India, deployed globally. Click any node to inspect active AI &amp; automation connections.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full glass-card text-xs font-mono text-cyan-300">
            <Globe2 className="w-4 h-4 text-cyan-400" />
            57+ Global Deployments
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive SVG Map */}
          <div className="lg:col-span-8 glass-card rounded-3xl p-4 sm:p-6 relative overflow-hidden min-h-[340px] flex items-center justify-center">
            <svg
              viewBox="0 0 100 85"
              className="w-full h-auto max-h-[380px] select-none"
              aria-label="India and Global Business Connections Map"
            >
              {/* Subtle latitude/longitude grid */}
              {[15, 30, 45, 60, 75].map((y) => (
                <line
                  key={`h-${y}`}
                  x1="0"
                  y1={y}
                  x2="100"
                  y2={y}
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="0.25"
                />
              ))}
              {[20, 40, 60, 80].map((x) => (
                <line
                  key={`v-${x}`}
                  x1={x}
                  y1="0"
                  x2={x}
                  y2="85"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="0.25"
                />
              ))}

              {/* Animated Connection Arcs from India Hub */}
              {MAP_NODES.filter((n) => !n.isHub).map((node) => {
                const midX = (hub.x + node.x) / 2;
                const midY = Math.min(hub.y, node.y) - 12;
                const isSelected = selected.id === node.id;
                return (
                  <path
                    key={`arc-${node.id}`}
                    d={`M ${hub.x} ${hub.y} Q ${midX} ${midY} ${node.x} ${node.y}`}
                    fill="none"
                    stroke={isSelected ? '#22D3EE' : 'rgba(56, 189, 248, 0.35)'}
                    strokeWidth={isSelected ? '0.6' : '0.35'}
                    className="animate-pulse-line"
                  />
                );
              })}

              {/* Nodes */}
              {MAP_NODES.map((node) => {
                const isSelected = selected.id === node.id;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelected(node)}
                    className="cursor-pointer"
                  >
                    {node.isHub && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="3.8"
                        fill="rgba(34, 211, 238, 0.2)"
                        className="animate-ping"
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.isHub ? '2.2' : isSelected ? '1.9' : '1.4'}
                      fill={node.isHub ? '#22D3EE' : isSelected ? '#60A5FA' : '#94A3B8'}
                      stroke="#05070B"
                      strokeWidth="0.4"
                    />
                    <text
                      x={node.x}
                      y={node.y - 3}
                      textAnchor="middle"
                      fontSize="2.6"
                      fill={isSelected ? '#FFFFFF' : '#94A3B8'}
                      className="font-mono font-medium"
                    >
                      {node.country.replace(' (HQ)', '')}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Node Details */}
          <div className="lg:col-span-4 glass-card rounded-3xl p-6 flex flex-col justify-between border border-cyan-500/20">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
                  <MapPin className="w-3.5 h-3.5" />
                  {selected.isHub ? 'HQ Engineering Hub' : 'Client Node'}
                </span>
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>

              <h3 className="font-display text-2xl font-bold text-white">
                {selected.country}
              </h3>
              <p className="text-sm text-cyan-300 font-mono mt-0.5">{selected.city}</p>

              <div className="mt-6 p-4 rounded-2xl bg-[#05070B]/70 border border-white/10">
                <div className="text-xs text-slate-400 font-mono uppercase">Primary Focus</div>
                <div className="text-sm text-slate-200 mt-1 font-medium">{selected.focus}</div>
              </div>

              <div className="mt-4 p-4 rounded-2xl bg-[#05070B]/70 border border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono uppercase">Active Systems</span>
                <span className="font-display text-2xl font-bold text-cyan-400">
                  {selected.projects}+
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {MAP_NODES.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setSelected(n)}
                  className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    selected.id === n.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-white'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {n.country.replace(' (HQ)', '')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
