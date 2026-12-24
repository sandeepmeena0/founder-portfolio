import React, { useEffect, useState, useCallback } from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  Clock,
  Download,
  FilePlus2,
  Globe,
  History,
  Image as ImageIcon,
  Inbox,
  MapPin,
  MonitorSmartphone,
  MousePointerClick,
  RefreshCw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { fetchAdminAnalytics } from '../utils/tracker';
import { WORLD_COUNTRIES } from '../data/worldMapCountries';
import { useSiteContent } from '../context/SiteContentContext';

const formatDuration = (sec) => {
  if (!sec || sec <= 0) return '—';
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
};

const formatRelativeTime = (iso) => {
  if (!iso) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
};

const classifySourceChannel = (ev) => {
  if (ev.utmSource || ev.utmMedium || ev.utmCampaign) return 'Campaign';
  const ref = String(ev.referrer || 'Direct').toLowerCase();
  if (!ref || ref === 'direct') return 'Direct';
  if (/google|bing|duckduckgo|yahoo|baidu|yandex|search/.test(ref)) return 'Search';
  if (/facebook|instagram|linkedin|twitter|x\.com|t\.co|youtube|reddit|threads/.test(ref))
    return 'Social';
  return 'Referral';
};

const downloadCsv = (filename, headers, rows) => {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

const useAnalyticsData = (range, selectedPage = '') => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const load = useCallback(
    async (force = false) => {
      setLoading(true);
      const res = await fetchAdminAnalytics(range, selectedPage, force);
      setData(res);
      setLoading(false);
    },
    [range, selectedPage]
  );

  useEffect(() => {
    load(false);
  }, [load]);

  return { loading, data, refresh: () => load(true) };
};

const RangeToolbar = ({ range, setRange, loading, onRefresh, onExport, kpis, onJump30m }) => (
  <div className="space-y-3">
    {/* Live Right Now + Last 30 Minutes Strip */}
    <div className="glass-card rounded-2xl px-4 py-3 border border-emerald-500/25 bg-emerald-500/[0.04] flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="inline-flex items-center gap-2 font-semibold text-emerald-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          {kpis.onlineNow || 0} active right now
        </span>
        <span className="text-slate-300 font-mono">
          <strong className="text-white">{kpis.visitorsLast30Min || 0}</strong> visitors •{' '}
          <strong className="text-cyan-300">{kpis.viewsLast30Min || 0}</strong> views in last 30 mins
        </span>
      </div>
      {onJump30m && (
        <button
          type="button"
          onClick={onJump30m}
          className="text-xs font-mono text-cyan-300 hover:text-white underline cursor-pointer shrink-0"
        >
          View last 30m activity →
        </button>
      )}
    </div>

    {/* Time Pills */}
    <div className="glass-card rounded-2xl p-3 sm:p-3.5 border border-white/10 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { id: '30m', label: '30 mins' },
          { id: '24h', label: '24 hours' },
          { id: '7d', label: '7 days' },
          { id: '30d', label: '30 days' },
          { id: '90d', label: '90 days' },
          { id: 'all', label: 'All time' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setRange(opt.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              range === opt.id
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                : 'bg-white/[0.04] text-slate-400 border border-white/10 hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs text-white cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
        {onExport && (
          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        )}
      </div>
    </div>
  </div>
);

const formatShortDate = (isoDate) => {
  if (!isoDate) return '';
  if (isoDate.includes(' ')) {
    const [, tPart] = isoDate.split(' ');
    const [hh, mm] = tPart.split(':');
    const hourNum = Number(hh);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const h12 = hourNum % 12 || 12;
    if (mm && mm !== '00') return `${h12}:${mm} ${ampm}`;
    return `${h12} ${ampm}`;
  }
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
};

const ServerErrorBanner = ({ data, loading, onRetry }) => {
  if (!data?.serverError) return null;
  return (
    <div className="rounded-2xl px-4 py-3 border border-rose-500/30 bg-rose-500/10 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-200">
      <span>
        {data.errorMessage ||
          'Could not fetch live analytics from backend server right now. Check connection or retry.'}
      </span>
      <button
        type="button"
        onClick={onRetry}
        disabled={loading}
        className="px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/30 text-white font-semibold cursor-pointer shrink-0"
      >
        {loading ? 'Retrying...' : 'Retry Sync'}
      </button>
    </div>
  );
};

const TrafficTrendChart = ({ data = [], onInspectDay }) => {
  const [chartType, setChartType] = useState('area'); // 'area' | 'bars'
  const [metricMode, setMetricMode] = useState('traffic'); // 'traffic' | 'leads'
  const [hoverIdx, setHoverIdx] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(null);

  useEffect(() => {
    setHoverIdx(null);
    setSelectedIdx(null);
  }, [data]);

  if (!data.length) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-slate-400 font-mono">
        No traffic data in this date range yet.
      </div>
    );
  }

  const primaryKey = metricMode === 'leads' ? 'leads' : 'views';
  const maxVal = Math.max(1, ...data.map((d) => Number(d[primaryKey]) || 0));
  const totalViewsSum = data.reduce((acc, d) => acc + (Number(d.views) || 0), 0);
  const peakEntry = data.reduce(
    (best, d, i) => ((Number(d[primaryKey]) || 0) >= (Number(best.val) || 0) ? { idx: i, val: Number(d[primaryKey]) || 0, date: d.date } : best),
    { idx: 0, val: 0, date: data[0]?.date }
  );

  const activeIdx =
    hoverIdx !== null && data[hoverIdx]
      ? hoverIdx
      : selectedIdx !== null && data[selectedIdx]
      ? selectedIdx
      : peakEntry.val > 0
      ? peakEntry.idx
      : data.length - 1;
  const activeDay = data[activeIdx] || data[data.length - 1];
  const dayShare = totalViewsSum > 0 ? Math.round(((activeDay?.views || 0) / totalViewsSum) * 100) : 0;

  const width = 720;
  const height = 228;
  const padX = 32;
  const padY = 20;
  const bottomPad = 28;
  const innerW = width - padX * 2;
  const innerH = height - padY - bottomPad;

  const getPoint = (idx, val) => {
    const x = data.length === 1 ? padX + innerW / 2 : padX + (idx / (data.length - 1)) * innerW;
    const y = padY + innerH - (val / maxVal) * innerH;
    return { x, y };
  };

  const primaryPoints = data.map((d, i) => getPoint(i, Number(d[primaryKey]) || 0));
  const uniquePoints = data.map((d, i) => getPoint(i, Number(d.uniqueVisitors) || 0));
  const toPath = (pts) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${toPath(primaryPoints)} L ${primaryPoints[primaryPoints.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${primaryPoints[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`;

  const primaryStroke = metricMode === 'leads' ? '#f59e0b' : '#22d3ee';
  const hitWidth = Math.max(18, innerW / Math.max(1, data.length));
  const labelStep = data.length <= 8 ? 1 : data.length <= 16 ? 2 : Math.ceil(data.length / 7);

  return (
    <div className="space-y-3">
      {/* Interactive Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMetricMode('traffic')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono cursor-pointer border transition-colors ${
              metricMode === 'traffic'
                ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            Views &amp; Visitors
          </button>
          <button
            type="button"
            onClick={() => setMetricMode('leads')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono cursor-pointer border transition-colors ${
              metricMode === 'leads'
                ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            Form Leads
          </button>
        </div>

        <div className="flex items-center gap-2">
          {peakEntry.val > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-mono text-emerald-300">
              Peak: {formatShortDate(peakEntry.date)} ({peakEntry.val})
            </span>
          )}
          <div className="inline-flex rounded-lg bg-white/[0.04] border border-white/10 p-0.5 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => setChartType('area')}
              className={`px-2 py-0.5 rounded-md cursor-pointer ${
                chartType === 'area' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              Line
            </button>
            <button
              type="button"
              onClick={() => setChartType('bars')}
              className={`px-2 py-0.5 rounded-md cursor-pointer ${
                chartType === 'bars' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              Bars
            </button>
          </div>
        </div>
      </div>

      {/* SVG Graph with Click + Hover Crosshair */}
      <div className="w-full" onMouseLeave={() => setHoverIdx(null)}>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 sm:h-56 select-none">
          <defs>
            <linearGradient id="agViewsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={primaryStroke} stopOpacity="0.38" />
              <stop offset="100%" stopColor={primaryStroke} stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
            const y = padY + innerH * pct;
            const labelVal = Math.round(maxVal * (1 - pct));
            return (
              <g key={pct}>
                <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
                <text x={4} y={y + 4} fill="#64748b" fontSize="10" fontFamily="monospace">
                  {labelVal}
                </text>
              </g>
            );
          })}

          {/* Active vertical crosshair guide */}
          {primaryPoints[activeIdx] && (
            <line
              x1={primaryPoints[activeIdx].x}
              y1={padY}
              x2={primaryPoints[activeIdx].x}
              y2={padY + innerH}
              stroke={primaryStroke}
              strokeOpacity="0.4"
              strokeDasharray="3 3"
            />
          )}

          {chartType === 'area' ? (
            <>
              <path d={areaPath} fill="url(#agViewsGrad)" />
              <path d={toPath(primaryPoints)} fill="none" stroke={primaryStroke} strokeWidth="2.5" strokeLinecap="round" />
              {metricMode === 'traffic' && (
                <path d={toPath(uniquePoints)} fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
              )}
              {primaryPoints.map((p, i) => {
                const isActive = i === activeIdx;
                return (
                  <g key={data[i].date}>
                    {isActive && <circle cx={p.x} cy={p.y} r="9" fill={primaryStroke} fillOpacity="0.2" />}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? '5' : '3'}
                      fill={isActive ? '#ffffff' : primaryStroke}
                      stroke={primaryStroke}
                      strokeWidth={isActive ? '2.5' : '0'}
                    />
                  </g>
                );
              })}
            </>
          ) : (
            primaryPoints.map((p, i) => {
              const isActive = i === activeIdx;
              const barW = Math.max(8, Math.min(28, hitWidth * 0.56));
              const barH = Math.max(2, padY + innerH - p.y);
              return (
                <rect
                  key={data[i].date}
                  x={p.x - barW / 2}
                  y={p.y}
                  width={barW}
                  height={barH}
                  rx="4"
                  fill={primaryStroke}
                  fillOpacity={isActive ? '0.95' : '0.45'}
                  stroke={isActive ? '#ffffff' : 'none'}
                  strokeWidth={isActive ? '1.2' : '0'}
                />
              );
            })
          )}

          {/* X-axis dates */}
          {primaryPoints.map((p, i) => {
            if (i % labelStep !== 0 && i !== data.length - 1) return null;
            return (
              <text
                key={`lbl-${data[i].date}`}
                x={p.x}
                y={height - 6}
                textAnchor="middle"
                fill={i === activeIdx ? '#22d3ee' : '#64748b'}
                fontSize="10"
                fontFamily="monospace"
              >
                {formatShortDate(data[i].date)}
              </text>
            );
          })}

          {/* Interactive hit targets for click & hover */}
          {primaryPoints.map((p, i) => (
            <rect
              key={`hit-${data[i].date}`}
              x={p.x - hitWidth / 2}
              y={padY}
              width={hitWidth}
              height={innerH}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
              onClick={() => setSelectedIdx((prev) => (prev === i ? null : i))}
            />
          ))}
        </svg>
      </div>

      {/* Interactive Selected-Day Breakdown Strip (Click/Tap Any Point on Graph) */}
      <div className="rounded-2xl bg-[#05070B]/70 border border-white/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-mono font-semibold text-white">
            {selectedIdx !== null ? 'Pinned: ' : hoverIdx !== null ? 'Preview: ' : 'Highlight: '}
            <span className="text-cyan-300">{formatShortDate(activeDay?.date)}</span>
          </span>
          <span className="font-mono text-slate-300">
            <strong className="text-cyan-300">{activeDay?.views || 0}</strong> views
          </span>
          <span className="font-mono text-slate-300">
            <strong className="text-blue-400">{activeDay?.uniqueVisitors || 0}</strong> unique
          </span>
          <span className="font-mono text-slate-300">
            <strong className="text-amber-300">{activeDay?.leads || 0}</strong> leads
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            ({dayShare}% of period)
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono">
          {selectedIdx !== null && (
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              Unpin
            </button>
          )}
          {onInspectDay && (
            <button
              type="button"
              onClick={() => onInspectDay(activeDay)}
              className="text-cyan-300 hover:underline cursor-pointer"
            >
              Inspect Visitors →
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 inline-block" style={{ backgroundColor: primaryStroke }} />{' '}
            {metricMode === 'leads' ? 'Form Leads' : 'Page Views'}
          </span>
          {metricMode === 'traffic' && chartType === 'area' && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-blue-500 inline-block" /> Unique Visitors
            </span>
          )}
        </div>
        <span>Click any point on chart to pin day stats</span>
      </div>
    </div>
  );
};

const ArrivalDonutChart = ({ visitors = [] }) => {
  const counts = { Direct: 0, Search: 0, Social: 0, Campaign: 0, Referral: 0 };
  visitors.forEach((v) => {
    const ch = classifySourceChannel(v);
    counts[ch] = (counts[ch] || 0) + 1;
  });
  const total = Math.max(1, visitors.length);
  const segments = [
    { key: 'Direct', color: '#3b82f6', count: counts.Direct },
    { key: 'Search', color: '#10b981', count: counts.Search },
    { key: 'Social', color: '#f97316', count: counts.Social },
    { key: 'Campaign', color: '#8b5cf6', count: counts.Campaign },
    { key: 'Referral', color: '#06b6d4', count: counts.Referral },
  ].filter((s) => s.count > 0 || ['Direct', 'Search', 'Social', 'Campaign'].includes(s.key));

  const radius = 40;
  const circ = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="12" />
          {visitors.length > 0 &&
            segments.map((seg) => {
              const dash = (seg.count / total) * circ;
              const el = (
                <circle
                  key={seg.key}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="12"
                  strokeDasharray={`${dash} ${circ - dash}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += dash;
              return el;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-xl font-bold text-white">{visitors.length}</span>
          <span className="text-[10px] font-mono text-slate-400">visits</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {segments.map((seg) => {
          const pct = visitors.length ? Math.round((seg.count / visitors.length) * 100) : 0;
          return (
            <div key={seg.key} className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                {seg.key}
              </span>
              <span className="font-mono text-slate-300">
                <strong className="text-white">{seg.count}</strong> ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const normalizeCountryName = (name = '') => {
  const n = String(name || '').trim().toLowerCase();
  if (n === 'usa' || n === 'us' || n === 'united states') return 'united states of america';
  if (n === 'uk' || n === 'gb' || n === 'great britain') return 'united kingdom';
  if (n === 'uae') return 'united arab emirates';
  if (n === 'russia') return 'russian federation';
  return n;
};

const MAP_VIEWPORTS = [
  { id: 'world', label: 'World', vb: [0, 0, 1000, 440] },
  { id: 'asia', label: 'India / Asia', vb: [560, 80, 320, 200] },
  { id: 'europe', label: 'Europe', vb: [420, 45, 210, 130] },
  { id: 'americas', label: 'Americas', vb: [100, 35, 310, 330] },
];

const WorldVisitorMap = ({ points = [], countryBreakdown = [] }) => {
  const [hovered, setHovered] = useState(null);
  const [hoveredCountry, setHoveredCountry] = useState(null);
  const [vb, setVb] = useState([0, 0, 1000, 440]);
  const [activeRegion, setActiveRegion] = useState('world');

  const project = (lat, lon) => ({
    x: ((Number(lon) + 180) / 360) * 1000,
    y: Math.max(8, Math.min(432, ((90 - Number(lat)) / 145) * 440)),
  });

  const countryStatsMap = React.useMemo(() => {
    const map = new Map();
    for (const c of countryBreakdown || []) {
      const key = normalizeCountryName(c.country);
      if (key && key !== 'unknown' && key !== 'localhost' && key !== 'local browser') {
        map.set(key, c);
      }
    }
    return map;
  }, [countryBreakdown]);

  const zoomBy = (factor) => {
    setActiveRegion('custom');
    setVb(([x, y, w, h]) => {
      const nw = Math.max(180, Math.min(1000, w * factor));
      const nh = nw * 0.44;
      const cx = x + w / 2;
      const cy = y + h / 2;
      const nx = Math.max(0, Math.min(1000 - nw, cx - nw / 2));
      const ny = Math.max(0, Math.min(440 - nh, cy - nh / 2));
      return [nx, ny, nw, nh];
    });
  };

  const selectRegion = (reg) => {
    setActiveRegion(reg.id);
    setVb(reg.vb);
  };

  const showPinLabels = vb[2] <= 420 || points.length <= 6;

  return (
    <div className="space-y-3">
      {/* Map Region & Zoom Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {MAP_VIEWPORTS.map((reg) => (
            <button
              key={reg.id}
              type="button"
              onClick={() => selectRegion(reg)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer transition-colors ${
                activeRegion === reg.id
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {reg.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono">
          <button
            type="button"
            onClick={() => zoomBy(0.72)}
            className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-slate-200 cursor-pointer"
            title="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1.38)}
            className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-slate-200 cursor-pointer"
            title="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => selectRegion(MAP_VIEWPORTS[0])}
            className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-slate-300 cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Real 176-Country Geographic Map Canvas */}
      <div className="admin-map-canvas relative rounded-2xl border border-white/10 overflow-hidden p-2 sm:p-3">
        <svg viewBox={vb.join(' ')} className="w-full h-60 sm:h-88 select-none transition-all duration-300">
          {/* Latitude & Longitude Graticule */}
          {[75, 150, 225, 300, 375].map((y) => (
            <line key={`h-${y}`} x1="0" y1={y} x2="1000" y2={y} className="admin-map-grid" strokeDasharray="3 4" strokeWidth="0.6" />
          ))}
          {[166, 333, 500, 666, 833].map((x) => (
            <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="440" className="admin-map-grid" strokeDasharray="3 4" strokeWidth="0.6" />
          ))}

          {/* 176 Real Country Borders with Choropleth Activity */}
          {WORLD_COUNTRIES.map((c) => {
            const match = countryStatsMap.get(normalizeCountryName(c.name));
            return (
              <path
                key={c.id + c.name}
                d={c.d}
                className={`${match ? 'admin-map-land-active' : 'admin-map-land'} cursor-pointer`}
                onMouseEnter={() =>
                  setHoveredCountry({
                    name: c.name,
                    views: match?.views || 0,
                    uniqueVisitors: match?.uniqueVisitors || 0,
                  })
                }
                onMouseLeave={() => setHoveredCountry(null)}
              />
            );
          })}

          {/* Exact City / IP Visitor Pins */}
          {points.map((pt) => {
            const { x, y } = project(pt.lat, pt.lon);
            const scale = vb[2] / 1000;
            const r = Math.min(11, 4.2 + Math.sqrt(pt.views || 1) * 1.3) * Math.max(0.45, scale);
            const isActive = hovered?.key === pt.key;
            return (
              <g
                key={pt.key}
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                onMouseEnter={() => setHovered(pt)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setHovered(isActive ? null : pt)}
                className="cursor-pointer"
              >
                <circle r={r * 2.1} fill="rgba(34, 211, 238, 0.25)" className="animate-ping" />
                <circle
                  r={r}
                  fill={isActive ? '#10b981' : '#06b6d4'}
                  stroke="#ffffff"
                  strokeWidth={1.3 * Math.max(0.45, scale)}
                />
                {showPinLabels && pt.city && (
                  <text
                    y={-r - 3 * Math.max(0.5, scale)}
                    textAnchor="middle"
                    fontSize={9.5 * Math.max(0.5, scale)}
                    fontFamily="monospace"
                    fill="#38bdf8"
                    fontWeight="600"
                  >
                    {pt.city}
                  </text>
                )}
                <title>{[pt.city, pt.region, pt.country].filter(Boolean).join(', ')} • {pt.views} views</title>
              </g>
            );
          })}
        </svg>

        {/* City Pin Tooltip */}
        {hovered && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-xs rounded-xl bg-[#070B14]/95 border border-cyan-400/40 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md">
            <div className="font-semibold text-white">
              {[hovered.city, hovered.region, hovered.country].filter(Boolean).join(', ') || 'Unknown'}
            </div>
            <div className="text-[11px] font-mono text-cyan-300 mt-0.5">
              {hovered.views} views • {hovered.uniqueVisitors} unique visitors
            </div>
            {hovered.isp && (
              <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                Network: {hovered.isp}
              </div>
            )}
          </div>
        )}

        {/* Country Hover Pill */}
        {!hovered && hoveredCountry && (
          <div className="absolute bottom-3 left-3 rounded-xl bg-[#070B14]/90 border border-white/15 px-3 py-1.5 text-xs backdrop-blur-md">
            <span className="font-semibold text-white">{hoveredCountry.name}</span>
            <span className="font-mono text-[11px] text-cyan-300 ml-2">
              {hoveredCountry.views > 0
                ? `${hoveredCountry.views} views • ${hoveredCountry.uniqueVisitors} unique`
                : '0 visits in range'}
            </span>
          </div>
        )}
      </div>

      {/* Active Countries Quick Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" /> Exact City Pin ({points.length})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500/45 border border-cyan-400/60 inline-block" /> Active Country ({countryStatsMap.size})
          </span>
        </div>
        {points.length === 0 && (
          <span>Live public visitor IPs plot exact city pins automatically (hover any country for stats)</span>
        )}
      </div>
    </div>
  );
};

// 1. EXECUTIVE DASHBOARD HOME (Interactive & High-Signal)
export const AdminDashboardOverview = ({
  blogStats,
  blogs = [],
  newLeadsCount,
  onNavigate,
}) => {
  const { siteContent } = useSiteContent();
  const [dashRange, setDashRange] = useState('7d');
  const { loading, data, refresh } = useAnalyticsData(dashRange);
  const kpis = data?.kpis || {};
  const topPages = (data?.pageBreakdown || []).slice(0, 4);
  const maxPageViews = Math.max(1, ...topPages.map((p) => p.views || 0));
  const devices = data?.deviceBreakdown || [];
  const totalDevices = Math.max(1, devices.reduce((a, b) => a + (b.count || 0), 0));
  const topSources = (data?.sourceBreakdown || []).slice(0, 4);
  const latestVisits = (data?.recentVisitors || []).slice(0, 4);
  const recentLeads = data?.recentLeads || [];
  const formBreakdown = data?.formBreakdown || [];
  const topClickedCtas = data?.topClickedCtas || [];
  const recentAudit = data?.recentAudit || [];
  const mapPoints = data?.mapPoints || [];
  const hiddenPagesCount = Object.values(siteContent.hiddenPages || {}).filter(Boolean).length;
  const customPagesCount = (siteContent.customPages || []).length;
  const recentBlogs = (blogs || []).slice(0, 4);
  const rangeTitle =
    dashRange === '30m'
      ? 'Last 30 Minutes'
      : dashRange === '24h'
      ? 'Last 24 Hours'
      : dashRange === '7d'
      ? 'Last 7 Days'
      : dashRange === '30d'
      ? 'Last 30 Days'
      : 'All Time';

  return (
    <div className="space-y-6">
      <ServerErrorBanner data={data} loading={loading} onRetry={refresh} />
      {/* Live Activity Strip + Quick Range Bar */}
      <div className="glass-card rounded-2xl px-4 py-3 border border-emerald-500/25 bg-emerald-500/[0.04] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {kpis.onlineNow || 0} active right now
          </span>
          <span className="text-slate-300 font-mono">
            <strong className="text-white">{kpis.visitorsLast30Min || 0}</strong> visitors •{' '}
            <strong className="text-cyan-300">{kpis.viewsLast30Min || 0}</strong> views in last 30m
          </span>
          <span className="hidden md:inline text-slate-400 font-mono">
            Avg. Time: <strong className="text-slate-200">{formatDuration(kpis.avgTimeSec)}</strong> • Scroll:{' '}
            <strong className="text-cyan-300">{kpis.avgScrollPct || 0}%</strong> • Returning:{' '}
            <strong className="text-indigo-300">{kpis.returningPct || 0}%</strong> • Lead Rate:{' '}
            <strong className="text-emerald-300">{kpis.conversionRate || 0}%</strong>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-white/[0.05] border border-white/10 p-0.5 text-[11px] font-mono">
            {[
              { id: '30m', label: '30m' },
              { id: '24h', label: '24h' },
              { id: '7d', label: '7d' },
              { id: '30d', label: '30d' },
              { id: 'all', label: 'All' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDashRange(opt.id)}
                className={`px-2.5 py-0.5 rounded-full cursor-pointer transition-colors ${
                  dashRange === opt.id
                    ? 'bg-cyan-500/25 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('visitors')}
            className="text-xs font-mono text-cyan-300 hover:text-white underline cursor-pointer"
          >
            Live visitors →
          </button>
        </div>
      </div>

      {/* Actionable Unread Leads Banner */}
      {newLeadsCount > 0 && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-amber-200">
            <strong className="font-semibold text-amber-300">{newLeadsCount}</strong> new form submission
            {newLeadsCount === 1 ? ' is' : 's are'} waiting on a reply.
          </div>
          <button
            type="button"
            onClick={() => onNavigate('leads')}
            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer shrink-0"
          >
            Review Leads →
          </button>
        </div>
      )}

      {/* Clean 4 Key Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: `Page Views (${dashRange === 'all' ? 'All Time' : dashRange})`,
            val: kpis.totalViews || 0,
            sub: `${kpis.uniqueVisitors || 0} unique visitors • Avg ${formatDuration(kpis.avgTimeSec)}`,
            color: 'text-cyan-400',
            iconBg: 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400',
            accent: 'from-cyan-400 to-blue-500',
            icon: Activity,
            tab: 'traffic',
          },
          {
            label: 'New Form Leads',
            val: newLeadsCount || 0,
            sub: `${kpis.totalLeads || 0} total • ${kpis.conversionRate || 0}% conversion`,
            color: 'text-amber-400',
            iconBg: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
            accent: 'from-amber-400 to-orange-500',
            icon: Inbox,
            tab: 'leads',
          },
          {
            label: 'Reader Engagement',
            val: `${kpis.avgScrollPct || 0}%`,
            sub: `Avg Scroll • ${kpis.returningPct || 0}% returning • ${kpis.bounceRatePct || 0}% bounce`,
            color: 'text-indigo-400',
            iconBg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400',
            accent: 'from-indigo-400 to-purple-500',
            icon: Users,
            tab: 'visitors',
          },
          {
            label: 'Published Blogs',
            val: `${blogStats.published || 0} Live`,
            sub: `Top country: ${kpis.topCountry || '—'} • ${blogStats.scheduled || 0} scheduled`,
            color: 'text-emerald-400',
            iconBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
            accent: 'from-emerald-400 to-teal-500',
            icon: BookOpen,
            tab: 'history',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="relative overflow-hidden min-w-0 text-left glass-card rounded-2xl p-3.5 sm:p-5 border border-white/10 hover:border-cyan-400/40 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/5 transition-all duration-200 cursor-pointer group"
            >
              <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${card.accent} opacity-75 group-hover:opacity-100 transition-opacity`} />
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 truncate">
                  {card.label}
                </div>
                <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${card.iconBg}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className={`font-display text-2xl sm:text-3xl font-bold mt-2 truncate ${card.color}`}>
                {card.val}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 truncate">{card.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Interactive Traffic Graph + Quick Shortcuts */}
      <div className="grid lg:grid-cols-12 gap-6 min-w-0">
        <div className="lg:col-span-8 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Website Traffic ({rangeTitle})</h2>
              <p className="text-xs text-slate-400">Hover or click any point to inspect daily views, unique visitors &amp; leads</p>
            </div>
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="text-xs font-mono text-cyan-300 hover:text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync
            </button>
          </div>
          <TrafficTrendChart
            data={data?.dailyTrend || []}
            onInspectDay={() => onNavigate('visitors')}
          />
        </div>

        <div className="lg:col-span-4 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
          <h2 className="font-display text-lg font-bold text-white">Quick Shortcuts</h2>
          <div className="space-y-2">
            {[
              { label: 'Write & Publish Blog', desc: 'Open editor with Smart Paste & SEO', tab: 'editor', icon: FilePlus2 },
              { label: 'Manage Pages & SEO', desc: `${customPagesCount} custom • ${hiddenPagesCount} hidden pages`, tab: 'cms', icon: SlidersHorizontal },
              { label: 'View All Form Leads', desc: 'Calls, SEO & Growth Plan CRM', tab: 'leads', icon: Inbox },
              { label: 'World Map & Locations', desc: `${mapPoints.length} live cities plotted`, tab: 'locations', icon: MapPin },
              { label: 'Media Library & Photos', desc: 'Reuse cover & founder photos', tab: 'media', icon: ImageIcon },
              { label: 'Alerts, Webhook & Audit', desc: 'WhatsApp, Auto-Reply & logs', tab: 'activity', icon: ShieldCheck },
            ].map((sc) => {
              const Icon = sc.icon;
              return (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => onNavigate(sc.tab)}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-cyan-400/40 text-left transition-colors cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{sc.label}</div>
                    <div className="text-[11px] text-slate-400 truncate">{sc.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3-Column Quick Intelligence Row (Zero extra API hits) */}
      <div className="grid md:grid-cols-3 gap-4 sm:gap-5 min-w-0">
        {/* 1. Top Pages */}
        <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
              <MousePointerClick className="w-3.5 h-3.5" />
              Top Pages
            </div>
            <button
              type="button"
              onClick={() => onNavigate('traffic')}
              className="text-[11px] font-mono text-slate-400 hover:text-cyan-300 cursor-pointer"
            >
              All Pages →
            </button>
          </div>
          {topPages.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No page views recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {topPages.map((pg) => {
                const pct = Math.max(6, Math.round(((pg.views || 0) / maxPageViews) * 100));
                return (
                  <div key={pg.path} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-200 truncate">{pg.path}</span>
                      <span className="font-mono text-cyan-300 shrink-0">
                        {pg.views} <span className="text-slate-500">({pg.avgScrollPct || 0}% scroll)</span>
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. Devices & Sources */}
        <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
              <MonitorSmartphone className="w-3.5 h-3.5" />
              Devices &amp; Sources
            </div>
            <button
              type="button"
              onClick={() => onNavigate('traffic')}
              className="text-[11px] font-mono text-slate-400 hover:text-cyan-300 cursor-pointer"
            >
              Breakdown →
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {devices.map((d) => {
              const pct = totalDevices > 0 && d.count > 0 ? Math.round((d.count / totalDevices) * 100) : 0;
              return (
                <div key={d.device} className="rounded-xl bg-white/[0.03] border border-white/10 p-2 text-center">
                  <div className="text-[10px] font-mono text-slate-400">{d.device}</div>
                  <div className="text-sm font-display font-bold text-white mt-0.5">{pct}%</div>
                  <div className="text-[10px] font-mono text-cyan-300">{d.count}</div>
                </div>
              );
            })}
          </div>
          {topSources.length > 0 && (
            <div className="space-y-1 pt-1 border-t border-white/10">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Top Sources</div>
              <div className="flex flex-wrap gap-1.5">
                {topSources.map((src) => (
                  <span
                    key={src.source}
                    className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono text-slate-300"
                  >
                    {src.source}: <strong className="text-white">{src.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
          {topClickedCtas.length > 0 && (
            <div className="space-y-1 pt-1 border-t border-white/10">
              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300/90">
                Most Clicked Buttons
              </div>
              <div className="flex flex-wrap gap-1.5">
                {topClickedCtas.slice(0, 3).map((cta) => (
                  <span
                    key={cta.label}
                    className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/25 text-[10px] font-mono text-amber-200 max-w-[155px] truncate"
                  >
                    {cta.label} ({cta.count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. Latest Live Visits */}
        <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
              <Globe className="w-3.5 h-3.5" />
              Latest Visits
            </div>
            <button
              type="button"
              onClick={() => onNavigate('visitors')}
              className="text-[11px] font-mono text-slate-400 hover:text-cyan-300 cursor-pointer"
            >
              All Visitors →
            </button>
          </div>
          {latestVisits.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">Waiting for new visitor activity.</p>
          ) : (
            <div className="space-y-2">
              {latestVisits.map((ev, i) => (
                <div
                  key={ev._id || i}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-white truncate flex items-center gap-1.5">
                      <span className="truncate">
                        {[ev.city, ev.country].filter(Boolean).join(', ') || 'Visitor'}
                      </span>
                      {(ev.isReturning || Number(ev.visitCount) > 1) && (
                        <span className="px-1.5 py-0.2 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-[9px] font-mono text-indigo-300 shrink-0">
                          #{ev.visitCount || 2}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-cyan-300 truncate">
                      {ev.path || '/'} • {ev.deviceType || 'Desktop'}
                      {Number(ev.scrollDepthPct) > 0 ? ` • ${ev.scrollDepthPct}% read` : ''}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {formatRelativeTime(ev.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Side-by-Side: AI Bot Top Questions + Recent Leads & Forms CRM */}
      <div className="grid lg:grid-cols-12 gap-6 min-w-0">
        {/* AI Twin Bot: Most Asked Client Questions */}
        {(() => {
          const botList = data?.topChatbotQuestions || [];
          const totalBotClicks = botList.reduce((acc, q) => acc + (q.clicks || 0), 0);
          const topBot = botList[0];
          return (
            <div className="lg:col-span-6 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-white truncate">
                      AI Bot — Most Asked Questions
                    </h2>
                    <p className="text-[11px] text-slate-400 truncate">
                      {totalBotClicks > 0
                        ? `${totalBotClicks} total clicks across ${botList.length} prompts`
                        : 'Tracks client questions on Home AI Chatbot'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('cms')}
                  className="text-xs font-mono text-cyan-300 hover:text-white cursor-pointer shrink-0"
                >
                  Edit FAQs →
                </button>
              </div>

              {botList.length === 0 ? (
                <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-5 text-center text-xs text-slate-400">
                  No AI Bot clicks yet. Click any question in Home AI Chatbot to track client interest.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {topBot && (
                    <div className="rounded-2xl bg-cyan-500/[0.07] border border-cyan-400/30 px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 block">
                          #1 Client Question
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-white line-clamp-2">
                          {topBot.question}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-xs font-mono font-bold text-cyan-200 shrink-0">
                        {topBot.clicks}
                      </span>
                    </div>
                  )}
                  <div className="space-y-2">
                    {botList.slice(0, 5).map((item, idx) => {
                      const maxC = Math.max(1, topBot?.clicks || 1);
                      const w = Math.max(8, Math.round(((item.clicks || 0) / maxC) * 100));
                      return (
                        <div
                          key={item.question || idx}
                          className="relative rounded-xl bg-white/[0.03] border border-white/10 overflow-hidden px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <div
                            className="absolute inset-y-0 left-0 bg-cyan-500/12 pointer-events-none"
                            style={{ width: `${w}%` }}
                          />
                          <div className="relative z-10 min-w-0 flex items-center gap-2">
                            <span className="font-mono text-[10px] text-slate-400 shrink-0">#{idx + 1}</span>
                            <span className="text-slate-100 truncate">{item.question}</span>
                          </div>
                          <span className="relative z-10 font-mono text-cyan-300 font-semibold shrink-0">
                            {item.clicks}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Recent Leads & Form Breakdown */}
        <div className="lg:col-span-6 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-amber-500/20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Inbox className="w-4 h-4 text-amber-400" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold text-white truncate">
                  Recent Form Leads &amp; Inquiries
                </h2>
                <p className="text-[11px] text-slate-400 truncate">
                  Contact Calls, Growth Plans, SEO &amp; Tool submissions
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="text-xs font-mono text-cyan-300 hover:text-white cursor-pointer shrink-0"
            >
              Open Leads CRM →
            </button>
          </div>

          {formBreakdown.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {formBreakdown.map((fb) => (
                <span
                  key={fb.formType}
                  className="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[10px] font-mono text-slate-300"
                >
                  {fb.formType}: <strong className="text-amber-300">{fb.count}</strong>
                </span>
              ))}
            </div>
          )}

          {recentLeads.length === 0 ? (
            <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-5 text-center text-xs text-slate-400">
              No form submissions in {rangeTitle}. Submissions from Contact, Growth Plan, and Free Tools appear here automatically.
            </div>
          ) : (
            <div className="space-y-2">
              {recentLeads.map((ld) => (
                <div
                  key={ld._id}
                  className="rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white truncate">
                        {ld.name || ld.email || ld.targetUrl || 'Anonymous Visitor'}
                      </span>
                      <span className="px-2 py-0.2 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[9px] font-mono text-cyan-300 shrink-0">
                        {ld.formType}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                      {[ld.email, ld.targetUrl, [ld.city, ld.country].filter(Boolean).join(', ')].filter(Boolean).join(' • ') || 'Recorded inquiry'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-mono uppercase ${
                        ld.status === 'new' || !ld.status
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {ld.status || 'new'}
                    </span>
                    <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                      {formatRelativeTime(ld.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Side-by-Side: Blogs Content Health + System / Automation / Recent Audit */}
      <div className="grid lg:grid-cols-12 gap-6 min-w-0">
        {/* Recent Blogs & Performance */}
        <div className="lg:col-span-6 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold text-white truncate">
                  Blogs &amp; Content Performance
                </h2>
                <p className="text-[11px] text-slate-400 truncate">
                  {blogStats.published || 0} live • {blogStats.scheduled || 0} scheduled • {blogStats.totalViews || 0} total reads
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-mono text-cyan-300 hover:text-white cursor-pointer shrink-0"
            >
              All Blogs →
            </button>
          </div>

          {recentBlogs.length === 0 ? (
            <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-5 text-center text-xs text-slate-400">
              No blogs created yet. Use Write &amp; Publish Blog with Smart Paste to publish SEO articles.
            </div>
          ) : (
            <div className="space-y-2">
              {recentBlogs.map((b) => (
                <div
                  key={b._id || b.slug}
                  className="rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">{b.title}</div>
                    <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                      {b.category || 'AI & Automation'} • {b.readTime || '5 min'} • {b.uploadedBy || 'Admin'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-cyan-300 text-xs font-semibold block">
                      {b.views || 0} views
                    </span>
                    <span
                      className={`text-[9px] font-mono uppercase ${
                        b.status === 'published'
                          ? 'text-emerald-300'
                          : b.status === 'scheduled'
                          ? 'text-amber-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {b.status || 'published'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* System Status, Automations & Recent Admin Audit */}
        <div className="lg:col-span-6 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold text-white truncate">
                  System, Automations &amp; Audit Activity
                </h2>
                <p className="text-[11px] text-slate-400 truncate">
                  Storage, CMS Controls, Alerts &amp; latest admin actions
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('activity')}
              className="text-xs font-mono text-cyan-300 hover:text-white cursor-pointer shrink-0"
            >
              Settings &amp; Audit →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5">
              <div className="text-slate-400 text-[10px]">STATUS</div>
              <div className="text-emerald-300 font-semibold mt-0.5 truncate">
                Live &amp; Synced
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5">
              <div className="text-slate-400 text-[10px]">WEBSITE PAGES</div>
              <div className="text-white font-semibold mt-0.5 truncate">
                {customPagesCount} custom, {hiddenPagesCount} hidden
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5">
              <div className="text-slate-400 text-[10px]">AUTO-REPLY</div>
              <div className={`font-semibold mt-0.5 ${siteContent.settings?.autoReplyEnabled !== false ? 'text-cyan-300' : 'text-slate-400'}`}>
                {siteContent.settings?.autoReplyEnabled !== false ? 'Active' : 'Off'}
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5">
              <div className="text-slate-400 text-[10px]">WHATSAPP &amp; ALERTS</div>
              <div className="text-amber-300 font-semibold mt-0.5 truncate">
                {siteContent.settings?.whatsappNumber || siteContent.settings?.webhookUrl ? 'Active' : 'Not Set'}
              </div>
            </div>
          </div>

          {recentAudit.length === 0 ? (
            <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 text-center text-xs text-slate-400">
              No recent admin activity logs yet. Page edits, lead updates, and blog saves are logged here.
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3 h-3 text-cyan-400" />
                Recent Admin Activity
              </div>
              {recentAudit.map((log, i) => (
                <div
                  key={log._id || i}
                  className="rounded-xl bg-white/[0.02] border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0 truncate">
                    <span className="text-cyan-300 font-medium">{log.action}</span>{' '}
                    <span className="text-slate-400">• {log.actorName || 'Admin'}</span>
                    {log.target && <span className="text-slate-500"> ({log.target})</span>}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 shrink-0">
                    {formatRelativeTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 2. DEDICATED VISITORS SCREEN
export const AdminVisitorsView = () => {
  const [range, setRange] = useState('24h');
  const [visitMode, setVisitMode] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [visitorSearch, setVisitorSearch] = useState('');
  const { loading, data, refresh } = useAnalyticsData(range);

  const kpis = data?.kpis || {};
  const visitors = (data?.recentVisitors || []).filter((ev) => {
    if (locationFilter !== 'all' && (ev.country || 'Unknown') !== locationFilter) return false;
    if (deviceFilter !== 'all' && (ev.deviceType || 'Desktop') !== deviceFilter) return false;
    if (visitorSearch.trim()) {
      const q = visitorSearch.toLowerCase();
      const hay = [ev.ip, ev.city, ev.region, ev.country, ev.isp, ev.path].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (visitMode === 'exact') return Boolean(ev.city && ev.country !== 'Localhost');
    if (visitMode === 'returning') {
      const matches = (data?.recentVisitors || []).filter(
        (x) => (ev.ip && x.ip === ev.ip) || (ev.sessionId && x.sessionId === ev.sessionId)
      );
      return matches.length > 1;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <ServerErrorBanner data={data} loading={loading} onRetry={refresh} />
      <RangeToolbar
        range={range}
        setRange={setRange}
        loading={loading}
        onRefresh={refresh}
        kpis={kpis}
        onJump30m={() => setRange('30m')}
        onExport={() =>
          downloadCsv(
            `visitors-${range}.csv`,
            [
              'Page',
              'Previous Page',
              'Landing Page',
              'Visit #',
              'Returning',
              'IP',
              'City',
              'Region',
              'Country',
              'ISP',
              'Timezone',
              'Connection',
              'Device',
              'Browser',
              'OS',
              'Screen',
              'Viewport',
              'Language',
              'Theme',
              'Source',
              'Referrer',
              'Ad Platform',
              'UTM Source',
              'UTM Campaign',
              'Duration (s)',
              'Scroll %',
              'Clicks',
              'Last CTA',
              'Time',
            ],
            visitors.map((v) => [
              v.path,
              v.previousPath || '',
              v.landingPage || '',
              v.visitCount || 1,
              v.isReturning ? 'Returning' : 'New',
              v.ip || 'Local',
              v.city || '',
              v.region || '',
              v.country || 'Unknown',
              v.isp || '',
              v.timezone || '',
              v.connectionType || '',
              v.deviceType || 'Desktop',
              v.browser || '',
              v.os || '',
              v.screenResolution || '',
              v.viewport || '',
              v.language || 'en',
              v.theme || 'dark',
              classifySourceChannel(v),
              v.referrer || 'Direct',
              v.adPlatform || '',
              v.utmSource || '',
              v.utmCampaign || '',
              Math.round((v.durationMs || 0) / 1000),
              v.scrollDepthPct || 0,
              v.clickCount || 0,
              v.lastClickedCta || '',
              v.createdAt || '',
            ])
          )
        }
      />

      <div className="glass-card rounded-3xl p-4 sm:p-6 border border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All visits' },
              { id: 'exact', label: 'Exact location' },
              { id: 'returning', label: 'Returning' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setVisitMode(m.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                  visitMode === m.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                    : 'bg-white/[0.04] text-slate-400 border border-white/10 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#05070B] border border-white/10 text-xs text-slate-200 outline-none cursor-pointer"
            >
              <option value="all">All locations</option>
              {(data?.countryBreakdown || []).map((c) => (
                <option key={c.country} value={c.country}>
                  {c.country} ({c.views})
                </option>
              ))}
            </select>
            <select
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#05070B] border border-white/10 text-xs text-slate-200 outline-none cursor-pointer"
            >
              <option value="all">All devices</option>
              <option value="Desktop">Desktop</option>
              <option value="Mobile">Mobile</option>
              <option value="Tablet">Tablet</option>
            </select>
            <input
              type="text"
              value={visitorSearch}
              onChange={(e) => setVisitorSearch(e.target.value)}
              placeholder="Search IP, city, ISP or page..."
              className="flex-1 min-w-0 sm:w-52 bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none"
            />
          </div>
        </div>

        {visitors.length === 0 ? (
          <p className="text-xs text-slate-400 py-8 text-center">No visitor records match this filter.</p>
        ) : (
          <>
            <div className="md:hidden space-y-2.5">
              {visitors.map((ev) => (
                <div key={ev._id} className="rounded-2xl bg-[#05070B]/60 border border-white/10 p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono font-semibold text-cyan-300 truncate block">{ev.path}</span>
                      {ev.previousPath && (
                        <span className="text-[10px] font-mono text-slate-500 truncate block">
                          from {ev.previousPath}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono">
                      {Number(ev.scrollDepthPct) > 0 && (
                        <span className="text-cyan-300 text-[11px]">{ev.scrollDepthPct}% read</span>
                      )}
                      <span className="text-emerald-300">
                        {formatDuration(Math.round((ev.durationMs || 0) / 1000))}
                      </span>
                    </div>
                  </div>
                  <div className="text-slate-200 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{[ev.city, ev.region, ev.country].filter(Boolean).join(', ') || 'Unknown'}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono border ${
                        ev.isReturning || Number(ev.visitCount) > 1
                          ? 'bg-indigo-500/15 border-indigo-400/30 text-indigo-300'
                          : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                      }`}
                    >
                      {ev.isReturning || Number(ev.visitCount) > 1
                        ? `Returning • Visit #${ev.visitCount || 2}`
                        : 'New Visitor'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-400">
                    <span>IP: {ev.ip || 'Local'}</span>
                    <span>
                      {ev.deviceType || 'Desktop'} • {ev.browser || 'Browser'}
                      {ev.os && ev.os !== 'Other' ? ` • ${ev.os}` : ''}
                      {ev.screenResolution ? ` • ${ev.screenResolution}` : ''}
                    </span>
                    {ev.timezone && <span>{ev.timezone}</span>}
                    {ev.connectionType && <span className="uppercase">{ev.connectionType}</span>}
                    <span>{classifySourceChannel(ev)}</span>
                    {ev.adPlatform && <span className="text-amber-300">{ev.adPlatform}</span>}
                    <span>{formatRelativeTime(ev.createdAt)}</span>
                  </div>
                  {ev.lastClickedCta && (
                    <div className="text-[10px] font-mono text-amber-300/90 truncate">
                      Last Clicked: &ldquo;{ev.lastClickedCta}&rdquo; ({ev.clickCount || 1} clicks)
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[860px]">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                    <th className="py-2.5 pr-3">IP Address &amp; Timezone</th>
                    <th className="py-2.5 px-3">Location &amp; Visit</th>
                    <th className="py-2.5 px-3">Device &amp; Screen</th>
                    <th className="py-2.5 px-3">Page, Time &amp; Scroll</th>
                    <th className="py-2.5 px-3">Traffic Source</th>
                    <th className="py-2.5 pl-3">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {visitors.map((ev) => (
                    <tr key={ev._id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-200">
                        <div>{ev.ip || 'Local'}</div>
                        {ev.isp && <div className="text-[10px] text-slate-500 truncate max-w-[170px]">{ev.isp}</div>}
                        {(ev.timezone || ev.connectionType) && (
                          <div className="text-[10px] text-slate-500">
                            {[ev.timezone, ev.connectionType ? ev.connectionType.toUpperCase() : '']
                              .filter(Boolean)
                              .join(' • ')}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        <div>{[ev.city, ev.region, ev.country].filter(Boolean).join(', ') || 'Unknown'}</div>
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-mono border ${
                            ev.isReturning || Number(ev.visitCount) > 1
                              ? 'bg-indigo-500/15 border-indigo-400/30 text-indigo-300'
                              : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                          }`}
                        >
                          {ev.isReturning || Number(ev.visitCount) > 1
                            ? `Returning #${ev.visitCount || 2}`
                            : 'New Visitor'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        <div>
                          {ev.deviceType || 'Desktop'} • {ev.browser || 'Browser'}
                          {ev.os && ev.os !== 'Other' ? ` (${ev.os})` : ''}
                        </div>
                        {(ev.screenResolution || ev.deviceMemory) && (
                          <div className="text-[10px] font-mono text-slate-500">
                            {[
                              ev.screenResolution,
                              ev.deviceMemory,
                              ev.cpuCores ? `${ev.cpuCores}c` : '',
                              ev.theme ? `${ev.theme} mode` : '',
                            ]
                              .filter(Boolean)
                              .join(' • ')}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono">
                        <div>
                          <span className="text-cyan-300">{ev.path}</span>{' '}
                          <span className="text-emerald-300 text-[11px]">
                            {formatDuration(Math.round((ev.durationMs || 0) / 1000))}
                          </span>
                          {Number(ev.scrollDepthPct) > 0 && (
                            <span className="ml-1.5 text-cyan-300/90 text-[10px]">
                              • {ev.scrollDepthPct}% scroll
                            </span>
                          )}
                        </div>
                        {ev.previousPath && (
                          <div className="text-[10px] text-slate-500 truncate max-w-[220px]">
                            from {ev.previousPath}
                          </div>
                        )}
                        {ev.lastClickedCta && (
                          <div className="text-[10px] text-amber-300/90 truncate max-w-[220px]">
                            Clicked: {ev.lastClickedCta}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[10px] font-mono text-slate-300">
                          {classifySourceChannel(ev)}
                        </span>
                        {(ev.adPlatform || ev.utmSource || (ev.referrer && ev.referrer !== 'Direct')) && (
                          <div className="text-[10px] font-mono text-slate-500 mt-1 truncate max-w-[140px]">
                            {ev.adPlatform || ev.utmSource || ev.referrer}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pl-3 text-slate-400 font-mono">
                        {formatRelativeTime(ev.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// 3. DEDICATED TRAFFIC & PAGE-BY-PAGE ANALYTICS SCREEN
export const AdminTrafficView = () => {
  const [range, setRange] = useState('30d');
  const [selectedPage, setSelectedPage] = useState('');
  const { loading, data, refresh } = useAnalyticsData(range, selectedPage);

  const kpis = data?.kpis || {};
  const pageBreakdown = data?.pageBreakdown || [];
  const maxPageViews = Math.max(1, ...pageBreakdown.map((p) => p.views));

  return (
    <div className="space-y-6">
      <ServerErrorBanner data={data} loading={loading} onRetry={refresh} />
      <RangeToolbar
        range={range}
        setRange={setRange}
        loading={loading}
        onRefresh={refresh}
        kpis={kpis}
        onExport={() =>
          downloadCsv(
            `page-traffic-${range}.csv`,
            ['Page Route', 'Total Views', 'Unique Visitors', 'Avg Time (s)', 'Avg Scroll (%)', 'Avg Load (ms)', 'Exit %', 'Mobile %', 'Top Country', 'Top Source'],
            pageBreakdown.map((p) => [
              p.path,
              p.views,
              p.uniqueVisitors,
              p.avgTimeSec,
              p.avgScrollPct || 0,
              p.avgLoadMs || 0,
              p.exitPct || 0,
              p.mobilePct,
              p.topCountry,
              p.topSource,
            ])
          )
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Views', val: kpis.totalViews || 0, icon: Activity, color: 'text-cyan-400' },
          { label: 'Unique Visitors', val: kpis.uniqueVisitors || 0, icon: Users, color: 'text-blue-400' },
          { label: 'Avg. Time / Page', val: formatDuration(kpis.avgTimeSec), icon: Clock, color: 'text-emerald-400' },
          { label: 'Lead Conversion', val: `${kpis.conversionRate || 0}%`, icon: MousePointerClick, color: 'text-amber-400' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="glass-card rounded-2xl p-4 border border-white/10">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
                <span>{item.label}</span>
                <Icon className="w-3.5 h-3.5 text-cyan-400/70" />
              </div>
              <div className={`font-display text-2xl font-bold mt-1 ${item.color}`}>{item.val}</div>
            </div>
          );
        })}
      </div>

      {/* Traffic Graph */}
      <div className="glass-card rounded-3xl p-4 sm:p-6 border border-white/10 space-y-4">
        <h2 className="font-display text-lg font-bold text-white">Daily Traffic Trend</h2>
        <TrafficTrendChart data={data?.dailyTrend || []} />
      </div>

      {/* How Visitors Arrived + Referring Sites + Devices */}
      <div className="grid lg:grid-cols-12 gap-4 min-w-0">
        <div className="lg:col-span-5 min-w-0 glass-card rounded-3xl p-4 sm:p-5 border border-white/10 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
            <Activity className="w-4 h-4" /> How Visitors Arrived
          </div>
          <ArrivalDonutChart visitors={data?.recentVisitors || []} />
        </div>

        <div className="lg:col-span-4 min-w-0 glass-card rounded-3xl p-4 sm:p-5 border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
            <Globe className="w-4 h-4" /> Referring Sites
          </div>
          {(data?.sourceBreakdown || []).length === 0 ? (
            <p className="text-xs text-slate-400">No referrer data yet.</p>
          ) : (
            <div className="space-y-2">
              {data.sourceBreakdown.map((s) => {
                const maxSrc = Math.max(1, ...(data.sourceBreakdown || []).map((x) => x.count));
                const w = Math.round((s.count / maxSrc) * 100);
                return (
                  <div key={s.source} className="relative rounded-xl bg-white/[0.03] overflow-hidden px-3 py-1.5 flex items-center justify-between text-xs">
                    <div className="absolute inset-y-0 left-0 bg-cyan-500/15 pointer-events-none" style={{ width: `${w}%` }} />
                    <span className="relative z-10 text-slate-200 truncate">{s.source}</span>
                    <span className="relative z-10 font-mono text-cyan-300 font-semibold">{s.count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-3 min-w-0 glass-card rounded-3xl p-4 sm:p-5 border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
            <MonitorSmartphone className="w-4 h-4" /> Devices
          </div>
          <div className="space-y-2.5">
            {(data?.deviceBreakdown || []).map((d) => {
              const totalDev = Math.max(1, (data?.deviceBreakdown || []).reduce((acc, x) => acc + x.count, 0));
              const pct = Math.round((d.count / totalDev) * 100);
              return (
                <div key={d.device} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-200">{d.device}</span>
                    <span className="font-mono text-cyan-300">{d.count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Page-by-Page Visiting Breakdown */}
      <div className="glass-card rounded-3xl p-4 sm:p-6 border border-cyan-500/20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Most-Read Pages (Page-by-Page)</h2>
            <p className="text-xs text-slate-400">Views, unique visitors, time spent, mobile % and top location per route</p>
          </div>
          {selectedPage && (
            <button
              type="button"
              onClick={() => setSelectedPage('')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-xs text-cyan-300 cursor-pointer"
            >
              {selectedPage} <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {pageBreakdown.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">No page visits recorded yet.</p>
        ) : (
          <>
            <div className="md:hidden space-y-2.5">
              {pageBreakdown.map((row) => {
                const pct = Math.round((row.views / maxPageViews) * 100);
                return (
                  <div key={row.path} className="rounded-2xl p-3.5 border border-white/10 bg-[#05070B]/60 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-cyan-300 truncate">{row.path}</span>
                      <span className="font-mono text-xs font-bold text-white shrink-0">{row.views} views</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-mono text-slate-400">
                      <span>Unique: {row.uniqueVisitors}</span>
                      <span className="text-emerald-300">Time: {formatDuration(row.avgTimeSec)}</span>
                      <span className="text-cyan-300">Scroll: {row.avgScrollPct || 0}%</span>
                      <span className="text-amber-300">
                        Load: {row.avgLoadMs ? `${(row.avgLoadMs / 1000).toFixed(1)}s` : '—'}
                      </span>
                      <span>Exit: {row.exitPct || 0}%</span>
                      <span>Mobile: {row.mobilePct}%</span>
                      <span>{row.topCountry}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                    <th className="py-2.5 pr-3">Page Route</th>
                    <th className="py-2.5 px-3">Views</th>
                    <th className="py-2.5 px-3">Unique</th>
                    <th className="py-2.5 px-3">Avg. Time</th>
                    <th className="py-2.5 px-3">Avg. Scroll</th>
                    <th className="py-2.5 px-3">Load Speed</th>
                    <th className="py-2.5 px-3">Exit %</th>
                    <th className="py-2.5 px-3">Mobile %</th>
                    <th className="py-2.5 px-3">Top Country</th>
                    <th className="py-2.5 pl-3">Top Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {pageBreakdown.map((row) => {
                    const pct = Math.round((row.views / maxPageViews) * 100);
                    return (
                      <tr key={row.path} className="hover:bg-white/[0.03]">
                        <td className="py-3 pr-3 font-mono text-cyan-300">
                          <div className="font-semibold">{row.path}</div>
                          <div className="mt-1 h-1.5 w-36 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-white">{row.views}</td>
                        <td className="py-3 px-3 text-slate-300">{row.uniqueVisitors}</td>
                        <td className="py-3 px-3 text-emerald-300 font-mono">{formatDuration(row.avgTimeSec)}</td>
                        <td className="py-3 px-3 text-cyan-300 font-mono">{row.avgScrollPct || 0}%</td>
                        <td className="py-3 px-3 text-amber-300 font-mono">
                          {row.avgLoadMs ? `${(row.avgLoadMs / 1000).toFixed(2)}s` : '—'}
                        </td>
                        <td className="py-3 px-3 text-slate-300 font-mono">{row.exitPct || 0}%</td>
                        <td className="py-3 px-3 text-slate-300 font-mono">{row.mobilePct}%</td>
                        <td className="py-3 px-3 text-slate-200">{row.topCountry}</td>
                        <td className="py-3 pl-3 text-slate-400">{row.topSource}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// 4. DEDICATED LOCATIONS & WORLD MAP SCREEN
export const AdminLocationsView = () => {
  const [range, setRange] = useState('30d');
  const { loading, data, refresh } = useAnalyticsData(range);
  const kpis = data?.kpis || {};
  const mapPoints = data?.mapPoints || [];

  return (
    <div className="space-y-6">
      <ServerErrorBanner data={data} loading={loading} onRetry={refresh} />
      <RangeToolbar range={range} setRange={setRange} loading={loading} onRefresh={refresh} kpis={kpis} />

      <div className="glass-card rounded-3xl p-4 sm:p-6 border border-cyan-500/20 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Live World Visitor Map</h2>
            <p className="text-xs text-slate-400">Hover or tap any glowing pin to see exact city, region &amp; ISP</p>
          </div>
          <span className="text-xs font-mono text-cyan-400">{mapPoints.length} mapped locations</span>
        </div>
        <WorldVisitorMap points={mapPoints} countryBreakdown={data?.countryBreakdown || []} />
      </div>

      <div className="glass-card rounded-3xl p-4 sm:p-6 border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Visitor Locations &amp; Coordinates</h2>
            <p className="text-xs text-slate-400">Country, region, city, share %, and coordinates resolved from visitor IP</p>
          </div>
          <span className="text-xs font-mono text-cyan-400">{(data?.countryBreakdown || []).length} countries</span>
        </div>

        {mapPoints.length === 0 ? (
          <div className="space-y-3">
            {(data?.countryBreakdown || []).map((c) => (
              <div key={c.country} className="flex items-center justify-between text-xs p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <span className="text-white font-semibold">{c.country}</span>
                <span className="font-mono text-cyan-300">{c.views} views • {c.uniqueVisitors} unique</span>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="md:hidden space-y-2.5">
              {mapPoints.map((pt) => {
                const share = kpis.totalViews ? ((pt.views / kpis.totalViews) * 100).toFixed(1) : '0.0';
                return (
                  <div key={pt.key} className="rounded-2xl bg-[#05070B]/60 border border-white/10 p-3.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{pt.city || 'Unknown City'}</span>
                      <span className="font-mono text-cyan-300 font-semibold">{pt.views} views ({share}%)</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {[pt.region, pt.country].filter(Boolean).join(' · ')}
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
                      <span>{pt.uniqueVisitors} unique</span>
                      <span>{pt.lat.toFixed(3)}, {pt.lon.toFixed(3)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                    <th className="py-2 pr-3">City / Region</th>
                    <th className="py-2 px-3">Visitors</th>
                    <th className="py-2 px-3">Page Views</th>
                    <th className="py-2 px-3">Share</th>
                    <th className="py-2 pl-3">Coordinates</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {mapPoints.map((pt) => {
                    const share = kpis.totalViews ? ((pt.views / kpis.totalViews) * 100).toFixed(1) : '0.0';
                    return (
                      <tr key={pt.key} className="hover:bg-white/[0.02]">
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-white">{pt.city || 'Unknown City'}</div>
                          <div className="text-[11px] text-slate-400">
                            {[pt.region, pt.country].filter(Boolean).join(' · ')}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-200">{pt.uniqueVisitors}</td>
                        <td className="py-2.5 px-3 font-mono text-cyan-300 font-semibold">{pt.views}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{share}%</td>
                        <td className="py-2.5 pl-3 font-mono text-[11px] text-slate-400">
                          {pt.lat.toFixed(3)}, {pt.lon.toFixed(3)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// 5. DEDICATED ENGAGEMENT, CONVERSION FUNNEL & DEEP INSIGHTS SCREEN
export const AdminEngagementFunnelView = () => {
  const [range, setRange] = useState('30d');
  const { loading, data, refresh } = useAnalyticsData(range);
  const kpis = data?.kpis || {};
  const funnel = data?.conversionFunnel || {
    totalVisitors: 0,
    highIntentVisitors: 0,
    formSubmissions: 0,
  };
  const peakDays = data?.peakDays || [];
  const peakHours = data?.peakHours || [];
  const exitPages = data?.exitPages || [];
  const topOutbound = data?.topOutboundClicks || [];
  const topBlogSearches = data?.topBlogSearches || [];
  const topOpenedFaqs = data?.topOpenedFaqs || [];
  const blogSharesCount = data?.blogSharesCount || 0;

  const maxDayViews = Math.max(1, ...peakDays.map((d) => d.views || 0));
  const maxHourViews = Math.max(1, ...peakHours.map((h) => h.views || 0));
  const bestDay = [...peakDays].sort((a, b) => (b.views || 0) - (a.views || 0))[0];
  const bestHour = [...peakHours].sort((a, b) => (b.views || 0) - (a.views || 0))[0];

  const formatHourLabel = (hr) => {
    const h = Number(hr) || 0;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12} ${ampm}`;
  };

  const totalV = Math.max(0, funnel.totalVisitors || 0);
  const intentV = Math.max(0, funnel.highIntentVisitors || 0);
  const leadV = Math.max(0, funnel.formSubmissions || 0);
  const intentPct = totalV > 0 ? Math.min(100, Math.round((intentV / totalV) * 100)) : 0;
  const leadPct = totalV > 0 ? Math.min(100, Math.round((leadV / totalV) * 100)) : 0;

  return (
    <div className="space-y-6">
      <ServerErrorBanner data={data} loading={loading} onRetry={refresh} />
      <RangeToolbar range={range} setRange={setRange} loading={loading} onRefresh={refresh} kpis={kpis} />

      {/* Top Quick Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: 'Bounce Rate',
            val: `${kpis.bounceRatePct || 0}%`,
            sub: 'Single-page exits (<10s)',
            color: (kpis.bounceRatePct || 0) <= 50 ? 'text-emerald-400' : 'text-amber-400',
          },
          {
            label: 'Avg. Page Load',
            val: kpis.avgLoadMs ? `${(kpis.avgLoadMs / 1000).toFixed(2)}s` : '—',
            sub: kpis.avgLoadMs && kpis.avgLoadMs < 2000 ? 'Fast Load Speed' : 'Real Browser Timing',
            color: 'text-cyan-400',
          },
          {
            label: 'Peak Day & Hour',
            val: bestDay && bestDay.views > 0 ? `${bestDay.day} • ${bestHour ? formatHourLabel(bestHour.hour) : ''}` : '—',
            sub: bestDay && bestDay.views > 0 ? `${bestDay.views} views on ${bestDay.day}` : 'Waiting for data',
            color: 'text-amber-400',
          },
          {
            label: 'Blog Shares',
            val: blogSharesCount,
            sub: `${topBlogSearches.length} search topics tracked`,
            color: 'text-indigo-400',
          },
        ].map((card) => (
          <div
            key={card.label}
            className="glass-card rounded-2xl p-4 sm:p-5 border border-white/10"
          >
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              {card.label}
            </div>
            <div className={`font-display text-2xl sm:text-3xl font-bold mt-1.5 truncate ${card.color}`}>
              {card.val}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 truncate">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Conversion Funnel + Peak Hours & Days */}
      <div className="grid lg:grid-cols-12 gap-6 min-w-0">
        {/* 1. Conversion Funnel */}
        <div className="lg:col-span-5 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">Conversion Funnel &amp; Drop-Off</h2>
              <p className="text-xs text-slate-400">From first visit to high-intent page &amp; form submission</p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {[
              {
                step: '1. All Website Visitors',
                count: totalV,
                pct: 100,
                bar: 'from-cyan-400 to-blue-500',
                note: 'Unique sessions',
              },
              {
                step: '2. Reached Contact / AI Plan / Tools',
                count: intentV,
                pct: intentPct,
                bar: 'from-indigo-400 to-purple-500',
                note: totalV > 0 ? `${100 - intentPct}% drop-off before high-intent pages` : 'No data yet',
              },
              {
                step: '3. Submitted Lead / Form',
                count: leadV,
                pct: leadPct,
                bar: 'from-emerald-400 to-teal-500',
                note: intentV > 0 ? `${Math.round((leadV / Math.max(1, intentV)) * 100)}% of intent visitors converted` : 'Form conversion',
              },
            ].map((row) => (
              <div key={row.step} className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-white">{row.step}</span>
                  <span className="font-mono text-cyan-300 font-bold">
                    {row.count} ({row.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${row.bar}`}
                    style={{ width: `${Math.max(row.count > 0 ? 6 : 0, row.pct)}%` }}
                  />
                </div>
                <div className="text-[11px] font-mono text-slate-400">{row.note}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Peak Days & Hourly Traffic Heatmap */}
        <div className="lg:col-span-7 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-white">Peak Days &amp; Best Hours</h2>
                <p className="text-xs text-slate-400">Best times to schedule blogs, run ads &amp; send outreach</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Traffic by Day (Mon–Sun)</div>
            <div className="grid grid-cols-7 gap-1 sm:gap-2 items-end h-24 pt-2">
              {peakDays.map((d) => {
                const hPct = d.views > 0 ? Math.max(12, Math.round((d.views / maxDayViews) * 100)) : 6;
                const isBest = bestDay?.day === d.day && d.views > 0;
                return (
                  <div key={d.day} className="flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[10px] font-mono text-slate-400">{d.views}</span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-lg transition-all ${
                          isBest
                            ? 'bg-gradient-to-t from-amber-500 to-cyan-400'
                            : d.views > 0
                            ? 'bg-cyan-500/45'
                            : 'bg-white/[0.06]'
                        }`}
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className={`text-[10px] font-mono ${isBest ? 'text-amber-300 font-bold' : 'text-slate-400'}`}>
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Hourly Activity (12 AM – 11 PM)</div>
            <div className="overflow-x-auto no-scrollbar">
              <div className="grid grid-cols-12 gap-1 sm:gap-1.5 items-end h-16 min-w-[300px]">
              {peakHours.filter((_, i) => i % 2 === 0).map((slot, idx) => {
                const pairViews = (slot.views || 0) + (peakHours[idx * 2 + 1]?.views || 0);
                const hPct = pairViews > 0 ? Math.max(14, Math.round((pairViews / Math.max(1, maxHourViews)) * 100)) : 8;
                return (
                  <div
                    key={slot.hour}
                    title={`${formatHourLabel(slot.hour)}–${formatHourLabel((slot.hour + 2) % 24)}: ${pairViews} views`}
                    className="flex flex-col items-center gap-1 h-full justify-end"
                  >
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-md ${
                          pairViews > 0 ? 'bg-gradient-to-t from-blue-600 to-cyan-400' : 'bg-white/[0.06]'
                        }`}
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-slate-500">
                      {slot.hour === 0 ? '12a' : slot.hour === 12 ? '12p' : slot.hour > 12 ? `${slot.hour - 12}p` : `${slot.hour}a`}
                    </span>
                  </div>
                );
              })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Blog Insights + Exit Pages + Outbound Clicks */}
      <div className="grid md:grid-cols-3 gap-5 min-w-0">
        {/* Top Exit Pages */}
        <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-3.5 min-w-0">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-300">
            <Activity className="w-4 h-4" /> Top Exit Pages
          </div>
          {exitPages.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No exit events recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {exitPages.map((ep) => (
                <div
                  key={ep.path}
                  className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-mono text-slate-200 truncate">{ep.path}</span>
                  <span className="font-mono text-rose-300 font-semibold shrink-0">{ep.exits} exits</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Blog Search Terms & Opened FAQs */}
        <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-3.5 min-w-0">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-300">
            <Share2 className="w-4 h-4" /> Blog Searches &amp; FAQs
          </div>
          {topBlogSearches.length === 0 && topOpenedFaqs.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">
              Blog search terms and opened FAQ items will appear here as readers browse `/blog`.
            </p>
          ) : (
            <div className="space-y-3">
              {topBlogSearches.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Searched Keywords</div>
                  <div className="flex flex-wrap gap-1.5">
                    {topBlogSearches.map((s) => (
                      <span
                        key={s.term}
                        className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[11px] font-mono text-cyan-200"
                      >
                        {s.term} ({s.count})
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {topOpenedFaqs.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Most Opened Blog FAQs</div>
                  {topOpenedFaqs.slice(0, 4).map((f) => (
                    <div key={f.question} className="text-xs text-slate-300 flex items-center justify-between gap-2">
                      <span className="truncate">{f.question}</span>
                      <span className="font-mono text-cyan-300 shrink-0">{f.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Outbound / WhatsApp / Social Clicks */}
        <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-3.5 min-w-0">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300">
            <MousePointerClick className="w-4 h-4" /> WhatsApp &amp; Outbound Clicks
          </div>
          {topOutbound.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">
              Clicks on WhatsApp chat, Email links, and external portfolio links will appear here.
            </p>
          ) : (
            <div className="space-y-2">
              {topOutbound.map((ob) => (
                <div
                  key={ob.label}
                  className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-slate-200 truncate">{ob.label}</span>
                  <span className="font-mono text-emerald-300 font-semibold shrink-0">{ob.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Real Active Now + Ad Campaigns + Language / Theme Preferences */}
      <div className="grid md:grid-cols-3 gap-5 min-w-0">
        <div className="glass-card rounded-3xl p-5 border border-emerald-500/20 space-y-3 min-w-0">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-emerald-300">
            <span>Active Right Now (5m)</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30">
              {(data?.activeVisitorsNow || []).length} live
            </span>
          </div>
          {(data?.activeVisitorsNow || []).length === 0 ? (
            <p className="text-xs text-slate-400 py-3">No active visitor in the last 5 minutes.</p>
          ) : (
            <div className="space-y-2">
              {(data?.activeVisitorsNow || []).map((av) => (
                <div
                  key={av.sessionId}
                  className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-cyan-300 truncate">{av.path}</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {[av.city, av.country].filter(Boolean).join(', ') || 'Visitor'} • {av.deviceType}
                    </div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-3 min-w-0">
          <div className="text-xs font-mono uppercase tracking-wider text-amber-300">
            Ad Campaigns &amp; Tracking Links
          </div>
          {(data?.campaignBreakdown || []).length === 0 ? (
            <p className="text-xs text-slate-400 py-3">
              No ad or campaign links (?utm_source=..., Google Ads, Meta Ads) visited yet.
            </p>
          ) : (
            <div className="space-y-2">
              {(data?.campaignBreakdown || []).map((cm) => (
                <div
                  key={cm.campaign}
                  className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-slate-200 truncate">{cm.campaign}</span>
                  <span className="font-mono text-amber-300 shrink-0">
                    {cm.views}v • {cm.leads} leads
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-3 min-w-0">
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
            Visitor Language &amp; Theme
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {(data?.languageBreakdown || []).length === 0 ? (
                <span className="text-slate-400">No language data yet.</span>
              ) : (
                (data?.languageBreakdown || []).map((lg) => (
                  <span
                    key={lg.language}
                    className="px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 font-mono text-cyan-200"
                  >
                    {lg.language}: <strong>{lg.count}</strong>
                  </span>
                ))
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
              {(data?.themeBreakdown || []).map((th) => (
                <span
                  key={th.theme}
                  className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 font-mono text-slate-300"
                >
                  {th.theme} Mode: <strong className="text-white">{th.count}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// UNIFIED ANALYTICS WORKSPACE (Clean horizontal sub-tabs replacing 4 separate sidebar items)
export const AdminAnalyticsWorkspace = ({ initialTab = 'visitors' }) => {
  const [subTab, setSubTab] = useState(initialTab);

  useEffect(() => {
    if (initialTab) setSubTab(initialTab);
  }, [initialTab]);

  const tabs = [
    { id: 'visitors', label: 'Live Visitors', icon: Users },
    { id: 'traffic', label: 'Traffic & Pages', icon: Activity },
    { id: 'insights', label: 'Funnel, Bounce & Peaks', icon: TrendingUp },
    { id: 'locations', label: 'World Map & Cities', icon: MapPin },
  ];

  return (
    <div className="space-y-5">
      <div className="glass-card rounded-2xl p-1.5 border border-white/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-cyan-500/25 to-blue-600/25 text-white border border-cyan-400/45 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
              {t.label}
            </button>
          );
        })}
      </div>

      {subTab === 'visitors' && <AdminVisitorsView />}
      {subTab === 'traffic' && <AdminTrafficView />}
      {subTab === 'insights' && <AdminEngagementFunnelView />}
      {subTab === 'locations' && <AdminLocationsView />}
    </div>
  );
};
