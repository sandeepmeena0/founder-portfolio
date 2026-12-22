import React, { useEffect, useState, useCallback } from 'react';
import {
  Activity,
  Clock,
  Download,
  FilePlus2,
  Globe,
  Inbox,
  MapPin,
  MonitorSmartphone,
  MousePointerClick,
  RefreshCw,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { fetchAdminAnalytics } from '../utils/tracker';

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
    async (silent = false) => {
      if (!silent) setLoading(true);
      const res = await fetchAdminAnalytics(range, selectedPage);
      setData(res);
      if (!silent) setLoading(false);
    },
    [range, selectedPage]
  );

  useEffect(() => {
    load(false);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load(true);
    }, 10000);
    const onFocus = () => {
      if (document.visibilityState === 'visible') load(true);
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onFocus);
    };
  }, [load]);

  return { loading, data, refresh: () => load(false) };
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

const TrafficTrendChart = ({ data = [] }) => {
  if (!data.length) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-slate-400 font-mono">
        No traffic data in this date range yet.
      </div>
    );
  }

  const maxViews = Math.max(1, ...data.map((d) => d.views));
  const width = 720;
  const height = 210;
  const padX = 28;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const getPoint = (idx, val) => {
    const x = data.length === 1 ? padX + innerW / 2 : padX + (idx / (data.length - 1)) * innerW;
    const y = padY + innerH - (val / maxViews) * innerH;
    return { x, y };
  };

  const viewPoints = data.map((d, i) => getPoint(i, d.views));
  const uniquePoints = data.map((d, i) => getPoint(i, d.uniqueVisitors));
  const toPath = (pts) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${toPath(viewPoints)} L ${viewPoints[viewPoints.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${viewPoints[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`;

  return (
    <div className="space-y-3">
      <div className="w-full">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 sm:h-52">
          <defs>
            <linearGradient id="agViewsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
            const y = padY + innerH * pct;
            const labelVal = Math.round(maxViews * (1 - pct));
            return (
              <g key={pct}>
                <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
                <text x={4} y={y + 4} fill="#64748b" fontSize="10" fontFamily="monospace">
                  {labelVal}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#agViewsGrad)" />
          <path d={toPath(viewPoints)} fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
          <path d={toPath(uniquePoints)} fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />

          {viewPoints.map((p, i) => (
            <circle key={data[i].date} cx={p.x} cy={p.y} r="3" fill="#22d3ee">
              <title>{`${data[i].date}: ${data[i].views} views, ${data[i].uniqueVisitors} unique`}</title>
            </circle>
          ))}
        </svg>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-cyan-400 inline-block" /> Page Views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-blue-500 inline-block" /> Unique Visitors
          </span>
        </div>
        <span>
          {data[0]?.date} → {data[data.length - 1]?.date}
        </span>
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

const WorldVisitorMap = ({ points = [] }) => {
  const [hovered, setHovered] = useState(null);
  const project = (lat, lon) => ({
    x: ((Number(lon) + 180) / 360) * 800,
    y: ((90 - Number(lat)) / 180) * 400,
  });

  const CONTINENT_PATHS = [
    'M75,65 L145,45 L215,50 L255,75 L235,115 L205,135 L185,175 L165,195 L145,180 L125,145 L95,120 Z',
    'M205,205 L255,215 L285,255 L265,315 L235,365 L215,355 L205,295 L195,245 Z',
    'M365,65 L435,55 L465,85 L445,115 L405,125 L365,110 Z',
    'M365,135 L435,130 L475,170 L465,245 L430,305 L395,295 L385,235 L355,195 Z',
    'M455,55 L585,45 L685,65 L710,115 L665,165 L605,195 L545,185 L495,155 L460,120 Z',
    'M615,245 L695,245 L715,285 L685,320 L625,310 Z',
  ];

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl bg-[#04070D] border border-white/10 overflow-hidden p-2 sm:p-4">
        <svg viewBox="0 0 800 400" className="w-full h-56 sm:h-80 select-none">
          {[80, 160, 240, 320].map((y) => (
            <line key={`h-${y}`} x1="0" y1={y} x2="800" y2={y} stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
          ))}
          {[160, 320, 480, 640].map((x) => (
            <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="400" stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
          ))}
          {CONTINENT_PATHS.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="rgba(30, 41, 59, 0.72)"
              stroke="rgba(56, 189, 248, 0.2)"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          ))}
          {points.map((pt) => {
            const { x, y } = project(pt.lat, pt.lon);
            const r = Math.min(11, 4.5 + Math.sqrt(pt.views || 1) * 1.4);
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
                <circle r={r * 1.9} fill="rgba(34, 211, 238, 0.2)" className="animate-ping" />
                <circle r={r} fill={isActive ? '#34d399' : '#22d3ee'} stroke="#04070D" strokeWidth="1.5" />
                <title>{[pt.city, pt.region, pt.country].filter(Boolean).join(', ')} • {pt.views} views</title>
              </g>
            );
          })}
        </svg>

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
      </div>

      {points.length === 0 && (
        <p className="text-[11px] font-mono text-slate-400 text-center">
          Public visitor IPs automatically plot exact city/country pins on this world map once live traffic arrives.
        </p>
      )}
    </div>
  );
};

// 1. EXECUTIVE DASHBOARD HOME (Calm, Clean, High-Level Only)
export const AdminDashboardOverview = ({ blogStats, newLeadsCount, onNavigate }) => {
  const { loading, data, refresh } = useAnalyticsData('7d');
  const kpis = data?.kpis || {};

  return (
    <div className="space-y-6">
      {/* Live Activity Strip */}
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
        <button
          type="button"
          onClick={() => onNavigate('visitors')}
          className="text-xs font-mono text-cyan-300 hover:text-white underline cursor-pointer"
        >
          View live activity →
        </button>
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
          { label: '7-Day Page Views', val: kpis.totalViews || 0, sub: `${kpis.uniqueVisitors || 0} unique visitors`, color: 'text-cyan-400', tab: 'traffic' },
          { label: 'New Form Leads', val: newLeadsCount || 0, sub: `${kpis.totalLeads || 0} total recorded`, color: 'text-amber-400', tab: 'leads' },
          { label: 'Published Blogs', val: blogStats.published || 0, sub: `${blogStats.scheduled || 0} scheduled • ${blogStats.drafts || 0} drafts`, color: 'text-emerald-400', tab: 'history' },
          { label: 'Top Country', val: kpis.topCountry || '—', sub: `Top page: ${kpis.topPage || '/'}`, color: 'text-white', tab: 'locations' },
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigate(card.tab)}
            className="text-left glass-card rounded-2xl p-4 sm:p-5 border border-white/10 hover:border-cyan-400/40 transition-colors cursor-pointer"
          >
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              {card.label}
            </div>
            <div className={`font-display text-2xl sm:text-3xl font-bold mt-1.5 truncate ${card.color}`}>
              {card.val}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 truncate">{card.sub}</div>
          </button>
        ))}
      </div>

      {/* Traffic Graph + Quick Shortcuts */}
      <div className="grid lg:grid-cols-12 gap-6 min-w-0">
        <div className="lg:col-span-8 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Website Traffic (Last 7 Days)</h2>
              <p className="text-xs text-slate-400">Auto-syncing daily views and unique visitors</p>
            </div>
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="text-xs font-mono text-cyan-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync
            </button>
          </div>
          <TrafficTrendChart data={data?.dailyTrend || []} />
        </div>

        <div className="lg:col-span-4 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
          <h2 className="font-display text-lg font-bold text-white">Quick Shortcuts</h2>
          <div className="space-y-2.5">
            {[
              { label: 'Write & Publish Blog', desc: 'Open editor with Smart Paste', tab: 'editor', icon: FilePlus2 },
              { label: 'Manage Website Pages', desc: 'Edit Home, Portfolio, AI Lab or add pages', tab: 'cms', icon: SlidersHorizontal },
              { label: 'View All Form Leads', desc: 'Calls, SEO & Growth Plan requests', tab: 'leads', icon: Inbox },
              { label: 'World Map & Locations', desc: 'See exact cities & countries', tab: 'locations', icon: MapPin },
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
            ['Page', 'IP', 'City', 'Region', 'Country', 'ISP', 'Device', 'Browser', 'Source', 'Duration (s)', 'Time'],
            visitors.map((v) => [
              v.path,
              v.ip || 'Local',
              v.city || '',
              v.region || '',
              v.country || 'Unknown',
              v.isp || '',
              v.deviceType || 'Desktop',
              v.browser || '',
              classifySourceChannel(v),
              Math.round((v.durationMs || 0) / 1000),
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
                    <span className="font-mono font-semibold text-cyan-300 truncate">{ev.path}</span>
                    <span className="font-mono text-emerald-300 shrink-0">
                      {formatDuration(Math.round((ev.durationMs || 0) / 1000))}
                    </span>
                  </div>
                  <div className="text-slate-200">
                    {[ev.city, ev.region, ev.country].filter(Boolean).join(', ') || 'Unknown'}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-400">
                    <span>IP: {ev.ip || 'Local'}</span>
                    <span>{ev.deviceType || 'Desktop'} • {ev.browser || 'Browser'}</span>
                    <span>{classifySourceChannel(ev)}</span>
                    <span>{formatRelativeTime(ev.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[740px]">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                    <th className="py-2.5 pr-3">IP &amp; Network</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Device / Browser</th>
                    <th className="py-2.5 px-3">Page &amp; Duration</th>
                    <th className="py-2.5 px-3">Source</th>
                    <th className="py-2.5 pl-3">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {visitors.map((ev) => (
                    <tr key={ev._id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-200">
                        <div>{ev.ip || 'Local'}</div>
                        {ev.isp && <div className="text-[10px] text-slate-500 truncate max-w-[160px]">{ev.isp}</div>}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {[ev.city, ev.region, ev.country].filter(Boolean).join(', ') || 'Unknown'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {ev.deviceType || 'Desktop'} • {ev.browser || 'Browser'}
                      </td>
                      <td className="py-2.5 px-3 font-mono">
                        <span className="text-cyan-300">{ev.path}</span>{' '}
                        <span className="text-emerald-300 text-[11px]">
                          {formatDuration(Math.round((ev.durationMs || 0) / 1000))}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[10px] font-mono text-slate-300">
                          {classifySourceChannel(ev)}
                        </span>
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
      <RangeToolbar
        range={range}
        setRange={setRange}
        loading={loading}
        onRefresh={refresh}
        kpis={kpis}
        onExport={() =>
          downloadCsv(
            `page-traffic-${range}.csv`,
            ['Page Route', 'Total Views', 'Unique Visitors', 'Avg Time (s)', 'Mobile %', 'Top Country', 'Top Source'],
            pageBreakdown.map((p) => [
              p.path,
              p.views,
              p.uniqueVisitors,
              p.avgTimeSec,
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
                      <span>Mobile: {row.mobilePct}%</span>
                      <span>{row.topCountry}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                    <th className="py-2.5 pr-3">Page Route</th>
                    <th className="py-2.5 px-3">Views</th>
                    <th className="py-2.5 px-3">Unique</th>
                    <th className="py-2.5 px-3">Avg. Time</th>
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
      <RangeToolbar range={range} setRange={setRange} loading={loading} onRefresh={refresh} kpis={kpis} />

      <div className="glass-card rounded-3xl p-4 sm:p-6 border border-cyan-500/20 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Live World Visitor Map</h2>
            <p className="text-xs text-slate-400">Hover or tap any glowing pin to see exact city, region &amp; ISP</p>
          </div>
          <span className="text-xs font-mono text-cyan-400">{mapPoints.length} mapped locations</span>
        </div>
        <WorldVisitorMap points={mapPoints} />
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
