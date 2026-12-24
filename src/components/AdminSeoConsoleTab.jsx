import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSearch,
  Gauge,
  Globe,
  Link2,
  RefreshCw,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { fetchAdminAnalytics } from '../utils/tracker';
import { useSiteContent, DEFAULT_SEO_PAGES } from '../context/SiteContentContext';

const STATIC_SITEMAP_ROUTES = [
  '/',
  '/about',
  '/expertise',
  '/portfolio',
  '/ai-lab',
  '/use-cases',
  '/business-ai',
  '/ai-map',
  '/blog',
  '/tools/seo-checker',
  '/tools/accessibility-checker',
  '/tools/who-hosts-my-website',
  '/contact',
];

const scorePageSeo = ({ title = '', description = '', keywords = '', hasImage = true, hasAlt = true, isBlog = false }) => {
  let score = 0;
  const issues = [];

  const tLen = String(title || '').trim().length;
  if (tLen >= 30 && tLen <= 68) score += 30;
  else if (tLen > 0) {
    score += 16;
    issues.push(tLen < 30 ? `Title short (${tLen} chars)` : `Title long (${tLen} chars)`);
  } else {
    issues.push('Missing SEO Title');
  }

  const dLen = String(description || '').trim().length;
  if (dLen >= 100 && dLen <= 165) score += 30;
  else if (dLen > 0) {
    score += 16;
    issues.push(dLen < 100 ? `Meta desc short (${dLen} chars)` : `Meta desc long (${dLen} chars)`);
  } else {
    issues.push('Missing Meta Description');
  }

  const kwCount = Array.isArray(keywords)
    ? keywords.filter(Boolean).length
    : String(keywords || '')
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean).length;
  if (kwCount >= 3) score += 20;
  else if (kwCount > 0) {
    score += 10;
    issues.push('Add 3+ SEO keywords');
  } else {
    issues.push('No keywords/tags');
  }

  if (hasImage) score += 10;
  else issues.push(isBlog ? 'Missing Cover Image' : 'No OG Social Image');

  if (hasAlt) score += 10;
  else issues.push('Missing Cover ALT text');

  return { score: Math.min(100, score), issues };
};

export const AdminSeoConsoleTab = ({ blogs = [], onNavigate, onEditBlog }) => {
  const { siteContent, isPageHidden } = useSiteContent();
  const [range, setRange] = useState('30d');
  const [consoleTab, setConsoleTab] = useState('overview'); // 'overview' | 'audit' | 'issues' | 'bots'
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [auditFilter, setAuditFilter] = useState('all'); // 'all' | 'issues' | 'pages' | 'blogs'
  const [inspectPath, setInspectPath] = useState('/');
  const [copiedUrl, setCopiedUrl] = useState('');
  const [sitemapCheck, setSitemapCheck] = useState(null);
  const [checkingSitemap, setCheckingSitemap] = useState(false);

  const load = useCallback(
    async (force = false) => {
      setLoading(true);
      const res = await fetchAdminAnalytics(range, '', force);
      setData(res);
      setLoading(false);
    },
    [range]
  );

  useEffect(() => {
    load(false);
  }, [load]);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://infotivesolutions.com';
  const sitemapUrl = `${origin}/sitemap.xml`;
  const robotsUrl = `${origin}/robots.txt`;

  const visibleStaticRoutes = useMemo(
    () => STATIC_SITEMAP_ROUTES.filter((r) => !isPageHidden(r)),
    [isPageHidden]
  );
  const visibleCustomPages = useMemo(
    () => (siteContent.customPages || []).filter((p) => p.visible !== false && p.slug),
    [siteContent.customPages]
  );
  const publishedBlogs = useMemo(
    () => (blogs || []).filter((b) => b.status === 'published' && b.slug),
    [blogs]
  );

  const totalSitemapUrls = visibleStaticRoutes.length + visibleCustomPages.length + publishedBlogs.length;

  // Compute inbound internal link counts across published blogs
  const inboundLinkMap = useMemo(() => {
    const counts = new Map();
    const bump = (rawUrl) => {
      const u = String(rawUrl || '').trim();
      if (!u.startsWith('/')) return;
      const clean = u.split('?')[0].split('#')[0];
      counts.set(clean, (counts.get(clean) || 0) + 1);
    };
    publishedBlogs.forEach((b) => {
      (b.internalLinks || []).forEach((lnk) => bump(lnk?.url));
      (b.sections || []).forEach((s) => {
        if (s.relatedLink?.url) bump(s.relatedLink.url);
        const matches = String(s.body || '').match(/\]\((\/[^)\s]+)\)/g) || [];
        matches.forEach((m) => bump(m.slice(2, -1)));
      });
    });
    return counts;
  }, [publishedBlogs]);

  const auditRows = useMemo(() => {
    const seoMap = siteContent.seo || DEFAULT_SEO_PAGES;
    const rows = [];

    visibleStaticRoutes.forEach((route) => {
      const cfg = seoMap[route] || DEFAULT_SEO_PAGES[route] || {};
      const title = cfg.title || '';
      const description = cfg.description || '';
      const { score, issues } = scorePageSeo({
        title,
        description,
        keywords: cfg.keywords || '',
        hasImage: Boolean(cfg.ogImage || siteContent.founder?.image),
        hasAlt: true,
        isBlog: false,
      });
      rows.push({
        id: `page:${route}`,
        type: 'page',
        path: route,
        title: title || route,
        description,
        robots: cfg.robots || 'index, follow',
        inSitemap: !String(cfg.robots || '').includes('noindex'),
        inboundLinks: inboundLinkMap.get(route) || 0,
        schemas: route === '/' ? ['Person', 'Organization', 'WebSite'] : ['WebPage', 'BreadcrumbList'],
        score,
        issues,
      });
    });

    visibleCustomPages.forEach((pg) => {
      const path = `/p/${pg.slug}`;
      const title = pg.title || '';
      const description = pg.subtitle || '';
      const { score, issues } = scorePageSeo({
        title,
        description,
        keywords: pg.badge || '',
        hasImage: Boolean(siteContent.founder?.image),
        hasAlt: true,
        isBlog: false,
      });
      rows.push({
        id: `custom:${pg.slug}`,
        type: 'page',
        path,
        title: title || path,
        description,
        robots: 'index, follow',
        inSitemap: true,
        inboundLinks: inboundLinkMap.get(path) || 0,
        schemas: ['WebPage', 'BreadcrumbList'],
        score,
        issues,
      });
    });

    publishedBlogs.forEach((b) => {
      const path = `/blog/${b.slug}`;
      const title = b.seoTitle || b.title || '';
      const description = b.seoDescription || b.excerpt || '';
      const { score, issues } = scorePageSeo({
        title,
        description,
        keywords: b.tags || [],
        hasImage: Boolean(b.coverImage),
        hasAlt: Boolean(b.coverAlt || !b.coverImage),
        isBlog: true,
      });
      const schemas = ['BlogPosting', 'BreadcrumbList'];
      if (Array.isArray(b.faqs) && b.faqs.length > 0) schemas.push('FAQPage');
      rows.push({
        id: `blog:${b._id || b.slug}`,
        type: 'blog',
        blogRef: b,
        path,
        title: title || path,
        description,
        robots: 'index, follow',
        inSitemap: true,
        inboundLinks: inboundLinkMap.get(path) || 0,
        schemas,
        score,
        issues,
      });
    });

    return rows.sort((a, b) => a.score - b.score);
  }, [siteContent, visibleStaticRoutes, visibleCustomPages, publishedBlogs, inboundLinkMap]);

  // Duplicate Title & Meta Description Detector
  const duplicates = useMemo(() => {
    const titleGroups = new Map();
    const descGroups = new Map();
    auditRows.forEach((r) => {
      const t = String(r.title || '').trim().toLowerCase();
      if (t) titleGroups.set(t, [...(titleGroups.get(t) || []), r.path]);
      const d = String(r.description || '').trim().toLowerCase();
      if (d) descGroups.set(d, [...(descGroups.get(d) || []), r.path]);
    });
    return {
      titles: Array.from(titleGroups.entries()).filter(([, paths]) => paths.length > 1),
      descriptions: Array.from(descGroups.entries()).filter(([, paths]) => paths.length > 1),
    };
  }, [auditRows]);

  // Orphan Blogs (published blogs with 0 inbound links)
  const orphanBlogs = useMemo(
    () => auditRows.filter((r) => r.type === 'blog' && r.inboundLinks === 0),
    [auditRows]
  );

  const avgSeoScore = useMemo(() => {
    if (auditRows.length === 0) return 0;
    return Math.round(auditRows.reduce((acc, r) => acc + r.score, 0) / auditRows.length);
  }, [auditRows]);

  const filteredAudit = useMemo(() => {
    return auditRows.filter((r) => {
      if (auditFilter === 'issues') return r.score < 85;
      if (auditFilter === 'pages') return r.type === 'page';
      if (auditFilter === 'blogs') return r.type === 'blog';
      return true;
    });
  }, [auditRows, auditFilter]);

  const inspectedRow = useMemo(() => {
    const clean = String(inspectPath || '/').trim() || '/';
    return auditRows.find((r) => r.path === clean) || null;
  }, [auditRows, inspectPath]);

  const sc = data?.searchConsole || {};
  const organicViews = sc.organicViews || 0;
  const organicUnique = sc.organicUnique || 0;
  const organicByEngine = sc.organicByEngine || [];
  const organicLandingPages = sc.organicLandingPages || [];
  const crawlErrors404 = sc.crawlErrors404 || [];
  const crawlers = sc.crawlers || [];
  const slowPages = useMemo(
    () => (data?.pageBreakdown || []).filter((p) => Number(p.avgLoadMs) > 2500),
    [data]
  );

  const handleVerifySitemap = async () => {
    setCheckingSitemap(true);
    try {
      const [smRes, rbRes] = await Promise.all([
        fetch('/api/sitemap.xml'),
        fetch('/api/robots.txt'),
      ]);
      const smText = smRes.ok ? await smRes.text() : '';
      const urlCount = (smText.match(/<loc>/g) || []).length;
      setSitemapCheck({
        ok: smRes.ok && rbRes.ok,
        urlCount,
        checkedAt: new Date().toLocaleTimeString('en-IN'),
      });
    } catch {
      setSitemapCheck({ ok: false, urlCount: 0 });
    } finally {
      setCheckingSitemap(false);
    }
  };

  const copyText = async (val) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedUrl(val);
      setTimeout(() => setCopiedUrl(''), 1800);
    } catch {
      // ignore
    }
  };

  const totalAlertsCount = crawlErrors404.length + duplicates.titles.length + duplicates.descriptions.length;

  return (
    <div className="space-y-6">
      {/* Top 4 Search Console Health Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: 'Organic Search Visits',
            val: organicViews,
            sub: `${organicUnique} unique from Google / Bing`,
            color: 'text-cyan-400',
            accent: 'from-cyan-400 to-blue-500',
            iconBg: 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400',
            icon: Search,
          },
          {
            label: 'Site SEO Health',
            val: `${avgSeoScore}/100`,
            sub: `${auditRows.filter((r) => r.score < 85).length} URLs can improve`,
            color: avgSeoScore >= 85 ? 'text-emerald-400' : avgSeoScore >= 65 ? 'text-amber-400' : 'text-rose-400',
            accent: 'from-emerald-400 to-teal-500',
            iconBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
            icon: Sparkles,
          },
          {
            label: 'Sitemap Indexed URLs',
            val: totalSitemapUrls,
            sub: `${visibleStaticRoutes.length + visibleCustomPages.length} pages • ${publishedBlogs.length} blogs`,
            color: 'text-indigo-400',
            accent: 'from-indigo-400 to-purple-500',
            iconBg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400',
            icon: Globe,
          },
          {
            label: 'Errors & Duplicates',
            val: totalAlertsCount,
            sub: `${crawlErrors404.length} broken • ${orphanBlogs.length} orphan blogs`,
            color: totalAlertsCount === 0 ? 'text-emerald-400' : 'text-rose-400',
            accent: totalAlertsCount === 0 ? 'from-emerald-400 to-cyan-400' : 'from-rose-400 to-amber-400',
            iconBg: totalAlertsCount === 0 ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/15 border-rose-500/30 text-rose-400',
            icon: AlertTriangle,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="relative overflow-hidden min-w-0 glass-card rounded-2xl p-3.5 sm:p-5 border border-white/10"
            >
              <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${card.accent}`} />
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <span className="truncate">{card.label}</span>
                <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${card.iconBg}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className={`font-display text-2xl sm:text-3xl font-bold mt-2 ${card.color}`}>
                {card.val}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 truncate">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Live URL Inspector + Google Search Snippet Preview */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Search className="w-4 h-4 text-cyan-400" />
              Live URL Inspector &amp; Google Search Preview
            </h2>
            <p className="text-xs text-slate-400">
              Pick any page or blog to inspect indexing status, Google snippet look, schema, and internal links.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto min-w-0">
            <select
              value={inspectPath}
              onChange={(e) => setInspectPath(e.target.value)}
              className="w-full min-w-0 sm:flex-1 lg:w-80 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2 text-xs font-mono text-cyan-200 outline-none cursor-pointer"
            >
              {auditRows.map((r) => (
                <option key={r.id} value={r.path}>
                  {r.path} ({r.score}/100)
                </option>
              ))}
            </select>
            {inspectedRow && (
              <button
                type="button"
                onClick={() => {
                  if (inspectedRow.type === 'blog' && inspectedRow.blogRef && onEditBlog) {
                    onEditBlog(inspectedRow.blogRef);
                  } else if (onNavigate) {
                    onNavigate('cms');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer shrink-0"
              >
                <Wrench className="w-3.5 h-3.5" />
                Edit SEO
              </button>
            )}
          </div>
        </div>

        {inspectedRow && (
          <div className="grid lg:grid-cols-12 gap-5 items-start min-w-0">
            {/* Google Search Result Preview Card */}
            <div className="lg:col-span-7 min-w-0 rounded-2xl bg-[#0B0F17] border border-white/10 p-4 sm:p-5 space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Google Search Result Preview
              </div>
              <div className="text-xs text-slate-400 font-mono truncate">
                {origin}{inspectedRow.path === '/' ? '' : inspectedRow.path}
              </div>
              <div className="text-base sm:text-lg font-semibold text-cyan-300 leading-snug line-clamp-1">
                {inspectedRow.title || 'Untitled Page'}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2">
                {inspectedRow.description || 'Add a Meta Description (110–160 chars) so Google shows a clear summary here.'}
              </p>
            </div>

            {/* Technical Index & Schema Details */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Index Status</div>
                <div className={`font-semibold mt-1 ${inspectedRow.inSitemap ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {inspectedRow.inSitemap ? 'In Sitemap (Indexable)' : 'Hidden (NoIndex)'}
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Inbound Links</div>
                <div className="font-semibold text-cyan-300 mt-1">
                  {inspectedRow.inboundLinks} internal links
                </div>
              </div>
              <div className="col-span-2 rounded-xl bg-white/[0.03] border border-white/10 p-3">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Active Google Schema</div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {inspectedRow.schemas.map((scItem) => (
                    <span
                      key={scItem}
                      className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-400/25 text-[10px] font-mono text-cyan-200"
                    >
                      {scItem}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sub-Navigation Bar for Search Console Sections */}
      <div className="glass-card rounded-2xl p-1.5 border border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview', label: 'Organic & Speed' },
            { id: 'audit', label: `SEO Audit (${auditRows.length})` },
            { id: 'issues', label: `Orphan & Duplicates (${orphanBlogs.length + duplicates.titles.length + duplicates.descriptions.length})` },
            { id: 'bots', label: `Search Bots & Sitemap (${crawlers.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setConsoleTab(tab.id)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                consoleTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-500/25 to-blue-600/25 text-white border border-cyan-400/45'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="bg-[#05070B] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 outline-none cursor-pointer"
          >
            <option value="7d">7 days</option>
            <option value="30d">30 days</option>
            <option value="90d">90 days</option>
            <option value="all">All time</option>
          </select>
          <button
            type="button"
            onClick={() => load(true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs text-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
            Sync
          </button>
        </div>
      </div>

      {/* TAB 1: ORGANIC SEARCH + 404 + SPEED WATCH */}
      {consoleTab === 'overview' && (
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                Organic Search Performance
              </h2>
              <p className="text-xs text-slate-400">
                Real visitors arriving from Google, Bing, DuckDuckGo &amp; organic search results
              </p>
            </div>

            {organicByEngine.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {organicByEngine.map((eng) => (
                  <span
                    key={eng.engine}
                    className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-xs font-mono text-cyan-200"
                  >
                    {eng.engine}: <strong>{eng.count}</strong>
                  </span>
                ))}
              </div>
            )}

            {organicLandingPages.length === 0 ? (
              <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-6 text-center text-xs text-slate-400">
                No organic search visits recorded in this date range yet. Once visitors click from Google or Bing, their top landing pages appear here automatically.
              </div>
            ) : (
              <div className="space-y-2">
                {organicLandingPages.map((lp) => (
                  <div
                    key={lp.path}
                    className="rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-mono text-cyan-300 font-semibold truncate">{lp.path}</span>
                    <div className="flex items-center gap-3 font-mono text-[11px] text-slate-300">
                      <span>{lp.views} visits</span>
                      <span className="text-emerald-300">{lp.avgTimeSec}s avg</span>
                      <span className="text-cyan-300">{lp.avgScrollPct}% scroll</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6 min-w-0">
            <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-300">
                <AlertTriangle className="w-4 h-4" /> Broken Links (404 Errors)
              </div>
              {crawlErrors404.length === 0 ? (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Zero broken links detected! All visited routes are healthy.
                </div>
              ) : (
                <div className="space-y-2">
                  {crawlErrors404.map((err) => (
                    <div
                      key={err.path}
                      className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-rose-200 truncate">{err.path}</div>
                        <div className="text-[10px] font-mono text-slate-400">From: {err.referrer}</div>
                      </div>
                      <span className="font-mono text-rose-300 font-semibold shrink-0">{err.hits} hits</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-300">
                <Gauge className="w-4 h-4" /> Slow Loading Pages (&gt; 2.5s)
              </div>
              {slowPages.length === 0 ? (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  All measured pages load under 2.5s! Great page speed health.
                </div>
              ) : (
                <div className="space-y-2">
                  {slowPages.map((sp) => (
                    <div
                      key={sp.path}
                      className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-mono text-amber-200 truncate">{sp.path}</span>
                      <span className="font-mono text-amber-300 font-semibold shrink-0">
                        {(sp.avgLoadMs / 1000).toFixed(2)}s avg
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FULL-SITE & BLOG SEO AUDIT */}
      {consoleTab === 'audit' && (
        <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FileSearch className="w-5 h-5 text-cyan-400" />
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-white">
                  Page-by-Page &amp; Blog SEO Audit ({filteredAudit.length})
                </h2>
                <p className="text-xs text-slate-400">
                  Checks Title, Description, Keywords, Cover Image &amp; ALT text — click Fix SEO to edit
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: `All (${auditRows.length})` },
                { id: 'issues', label: `Needs Fix (${auditRows.filter((r) => r.score < 85).length})` },
                { id: 'pages', label: 'Pages' },
                { id: 'blogs', label: 'Blogs' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAuditFilter(f.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                    auditFilter === f.id
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                      : 'bg-white/[0.04] text-slate-400 border border-white/10 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredAudit.map((row) => (
              <div
                key={row.id}
                className="rounded-2xl bg-white/[0.025] border border-white/10 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    <span
                      className={`px-2 py-0.5 rounded-full border font-semibold ${
                        row.score >= 85
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                          : row.score >= 65
                          ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                          : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                      }`}
                    >
                      {row.score}/100
                    </span>
                    <span className="text-cyan-300 truncate">{row.path}</span>
                    <span className="text-slate-500 uppercase">{row.type}</span>
                  </div>
                  <div className="text-sm font-semibold text-white truncate">{row.title}</div>
                  {row.issues.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {row.issues.map((iss) => (
                        <span
                          key={iss}
                          className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-[10px] font-mono text-amber-300"
                        >
                          {iss}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[11px] font-mono text-emerald-400">
                      All SEO checks passed
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (row.type === 'blog' && row.blogRef && onEditBlog) {
                      onEditBlog(row.blogRef);
                    } else if (onNavigate) {
                      onNavigate('cms');
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/15 hover:border-cyan-400/40 text-xs font-semibold text-cyan-200 cursor-pointer shrink-0"
                >
                  <Wrench className="w-3.5 h-3.5 text-cyan-400" />
                  Fix SEO
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ORPHAN BLOGS & DUPLICATE META TAGS */}
      {consoleTab === 'issues' && (
        <div className="grid md:grid-cols-2 gap-6 min-w-0">
          {/* Orphan Pages */}
          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-300">
              <Link2 className="w-4 h-4" /> Orphan Blogs (0 Internal Links)
            </div>
            <p className="text-xs text-slate-400">
              Published blogs with no internal links from other articles. Adding 1–2 links helps Google discover and rank them faster.
            </p>
            {orphanBlogs.length === 0 ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Great! Every published blog has internal links pointing to it.
              </div>
            ) : (
              <div className="space-y-2">
                {orphanBlogs.map((ob) => (
                  <div
                    key={ob.id}
                    className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{ob.title}</div>
                      <div className="font-mono text-[10px] text-cyan-300 truncate">{ob.path}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => ob.blogRef && onEditBlog && onEditBlog(ob.blogRef)}
                      className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-[11px] font-semibold text-cyan-200 cursor-pointer shrink-0"
                    >
                      Add Links
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Duplicate Titles / Descriptions */}
          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-300">
              <AlertTriangle className="w-4 h-4" /> Duplicate Titles &amp; Descriptions
            </div>
            <p className="text-xs text-slate-400">
              Two pages with identical titles or descriptions compete against each other on Google.
            </p>
            {duplicates.titles.length === 0 && duplicates.descriptions.length === 0 ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Zero duplicate SEO Titles or Meta Descriptions found!
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                {duplicates.titles.map(([txt, paths]) => (
                  <div key={txt} className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-3 space-y-1">
                    <div className="text-[10px] font-mono uppercase text-rose-300">Duplicate Title</div>
                    <div className="text-white font-semibold truncate">{txt}</div>
                    <div className="font-mono text-[11px] text-slate-300">{paths.join(' • ')}</div>
                  </div>
                ))}
                {duplicates.descriptions.map(([txt, paths]) => (
                  <div key={txt} className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 space-y-1">
                    <div className="text-[10px] font-mono uppercase text-amber-300">Duplicate Description</div>
                    <div className="text-white truncate">{txt}</div>
                    <div className="font-mono text-[11px] text-slate-300">{paths.join(' • ')}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SEARCH BOT CRAWLERS & SITEMAP VERIFIER */}
      {consoleTab === 'bots' && (
        <div className="grid lg:grid-cols-12 gap-6 min-w-0">
          {/* Search & AI Crawler Monitor */}
          <div className="lg:col-span-7 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
            <div className="flex items-center gap-2.5">
              <Bot className="w-5 h-5 text-cyan-400" />
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-white">
                  Search &amp; AI Crawler Monitor
                </h2>
                <p className="text-xs text-slate-400">
                  Tracks when Googlebot, Bingbot, OpenAI GPTBot, PerplexityBot &amp; ClaudeBot crawl your sitemap or blogs
                </p>
              </div>
            </div>

            {crawlers.length === 0 ? (
              <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-6 text-center text-xs text-slate-400">
                No search bot crawls recorded yet. Whenever Google, Bing, or AI Search bots visit `/sitemap.xml` or `/blog`, they appear here automatically.
              </div>
            ) : (
              <div className="space-y-2">
                {crawlers.map((c) => (
                  <div
                    key={c.botName}
                    className="rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white">{c.botName}</div>
                      <div className="text-[10px] font-mono text-cyan-300 truncate">
                        Last crawled: {c.lastPath}
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono">
                      <div className="text-emerald-300 font-semibold">{c.hits} hits</div>
                      <div className="text-[10px] text-slate-400">
                        {c.lastSeenAt ? new Date(c.lastSeenAt).toLocaleString('en-IN') : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Sitemap & Robots Verifier */}
          <div className="lg:col-span-5 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-white">
                  Sitemap &amp; Robots
                </h2>
                <p className="text-xs text-slate-400">Live XML sitemap &amp; indexing status</p>
              </div>
              <button
                type="button"
                onClick={handleVerifySitemap}
                disabled={checkingSitemap}
                className="px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-200 cursor-pointer shrink-0"
              >
                {checkingSitemap ? 'Checking...' : 'Verify Live'}
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                { label: 'XML Sitemap', url: sitemapUrl, apiPath: '/api/sitemap.xml' },
                { label: 'Robots.txt', url: robotsUrl, apiPath: '/api/robots.txt' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase text-slate-400">{item.label}</div>
                    <div className="font-mono text-cyan-300 truncate">{item.url}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText(item.url)}
                      className="p-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
                      title="Copy URL"
                    >
                      {copiedUrl === item.url ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <a
                      href={item.apiPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-cyan-300 hover:text-white"
                      title="Open in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {sitemapCheck && (
              <div
                className={`rounded-xl px-3.5 py-2.5 border text-xs flex items-center gap-2 ${
                  sitemapCheck.ok
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {sitemapCheck.ok
                    ? `Sitemap & robots.txt live (${sitemapCheck.urlCount} URLs indexed at ${sitemapCheck.checkedAt})`
                    : 'Could not reach /api/sitemap.xml right now.'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
