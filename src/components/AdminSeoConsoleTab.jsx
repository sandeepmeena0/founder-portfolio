import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSearch,
  Gauge,
  Globe,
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
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [auditFilter, setAuditFilter] = useState('all'); // 'all' | 'issues' | 'pages' | 'blogs'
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

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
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

  const auditRows = useMemo(() => {
    const seoMap = siteContent.seo || DEFAULT_SEO_PAGES;
    const rows = [];

    visibleStaticRoutes.forEach((route) => {
      const cfg = seoMap[route] || DEFAULT_SEO_PAGES[route] || {};
      const { score, issues } = scorePageSeo({
        title: cfg.title || '',
        description: cfg.description || '',
        keywords: cfg.keywords || '',
        hasImage: Boolean(cfg.ogImage || siteContent.founder?.image),
        hasAlt: true,
        isBlog: false,
      });
      rows.push({
        id: `page:${route}`,
        type: 'page',
        path: route,
        title: cfg.title || route,
        score,
        issues,
      });
    });

    visibleCustomPages.forEach((pg) => {
      const path = `/p/${pg.slug}`;
      const { score, issues } = scorePageSeo({
        title: pg.title || '',
        description: pg.subtitle || '',
        keywords: pg.badge || '',
        hasImage: Boolean(siteContent.founder?.image),
        hasAlt: true,
        isBlog: false,
      });
      rows.push({
        id: `custom:${pg.slug}`,
        type: 'page',
        path,
        title: pg.title || path,
        score,
        issues,
      });
    });

    publishedBlogs.forEach((b) => {
      const path = `/blog/${b.slug}`;
      const { score, issues } = scorePageSeo({
        title: b.seoTitle || b.title || '',
        description: b.seoDescription || b.excerpt || '',
        keywords: b.tags || [],
        hasImage: Boolean(b.coverImage),
        hasAlt: Boolean(b.coverAlt || !b.coverImage),
        isBlog: true,
      });
      rows.push({
        id: `blog:${b._id || b.slug}`,
        type: 'blog',
        blogRef: b,
        path,
        title: b.title || path,
        score,
        issues,
      });
    });

    return rows.sort((a, b) => a.score - b.score);
  }, [siteContent, visibleStaticRoutes, visibleCustomPages, publishedBlogs]);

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

  const sc = data?.searchConsole || {};
  const organicViews = sc.organicViews || 0;
  const organicUnique = sc.organicUnique || 0;
  const organicByEngine = sc.organicByEngine || [];
  const organicLandingPages = sc.organicLandingPages || [];
  const crawlErrors404 = sc.crawlErrors404 || [];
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
        sitemapOk: smRes.ok,
        robotsOk: rbRes.ok,
        urlCount,
        checkedAt: new Date().toLocaleTimeString('en-IN'),
      });
    } catch {
      setSitemapCheck({ ok: false, sitemapOk: false, robotsOk: false, urlCount: 0 });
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

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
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

        <button
          type="button"
          onClick={() => load(true)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs text-white cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
          Sync Console
        </button>
      </div>

      {/* 4 Search Console Health Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 sm:p-5 border border-white/10">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span>Organic Search Visits</span>
            <Search className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-cyan-400 mt-2">
            {organicViews}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {organicUnique} unique from Google / Bing
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-5 border border-white/10">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span>Site SEO Score</span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div
            className={`font-display text-2xl sm:text-3xl font-bold mt-2 ${
              avgSeoScore >= 85 ? 'text-emerald-400' : avgSeoScore >= 65 ? 'text-amber-400' : 'text-rose-400'
            }`}
          >
            {avgSeoScore}/100
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {auditRows.filter((r) => r.score < 85).length} URLs can be improved
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-5 border border-white/10">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span>Sitemap URLs</span>
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-indigo-400 mt-2">
            {totalSitemapUrls}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {visibleStaticRoutes.length + visibleCustomPages.length} pages • {publishedBlogs.length} blogs
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-5 border border-white/10">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span>404 Crawl Errors</span>
            <AlertTriangle className={`w-3.5 h-3.5 ${crawlErrors404.length ? 'text-rose-400' : 'text-emerald-400'}`} />
          </div>
          <div
            className={`font-display text-2xl sm:text-3xl font-bold mt-2 ${
              crawlErrors404.length ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {crawlErrors404.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {crawlErrors404.length ? 'Broken URLs detected' : 'All visited routes healthy'}
          </div>
        </div>
      </div>

      {/* Row 2: Organic Search Traffic + Live Sitemap & Indexing Controls */}
      <div className="grid lg:grid-cols-12 gap-6 min-w-0">
        {/* Organic Search Traffic */}
        <div className="lg:col-span-7 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                Organic Search Performance
              </h2>
              <p className="text-xs text-slate-400">
                Real visitors arriving from Google, Bing, DuckDuckGo &amp; organic search results
              </p>
            </div>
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

        {/* Sitemap, Robots & Indexing Health */}
        <div className="lg:col-span-5 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                Indexing &amp; Sitemap Health
              </h2>
              <p className="text-xs text-slate-400">
                Dynamic XML sitemap, Schema JSON-LD &amp; robots.txt status
              </p>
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

          <div className="rounded-xl bg-white/[0.02] border border-white/10 p-3 text-[11px] text-slate-400 space-y-1">
            <div className="text-slate-200 font-semibold">Auto-Active SEO Features:</div>
            <div>• Duplicate-URL protection &amp; WhatsApp/LinkedIn share previews on every page</div>
            <div>• Google Rich Results structured data (Author, Business, Blog &amp; FAQs)</div>
            <div>• Live Sitemap updates automatically whenever you publish a blog</div>
          </div>
        </div>
      </div>

      {/* Row 3: 404 Crawl Errors + Core Web Vitals Speed Alerts */}
      <div className="grid md:grid-cols-2 gap-6 min-w-0">
        <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-300">
            <AlertTriangle className="w-4 h-4" /> Broken Links (404 Errors)
          </div>
          {crawlErrors404.length === 0 ? (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Zero 404 errors detected! No visitors hit any broken links.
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
                    <div className="text-[10px] font-mono text-slate-400">
                      Referrer: {err.referrer}
                    </div>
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
              All measured pages load under 2.5s! Great Core Web Vitals health.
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

      {/* Row 4: Full-Site & Blog SEO Score Auditor */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileSearch className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                Page-by-Page &amp; Blog SEO Audit ({filteredAudit.length})
              </h2>
              <p className="text-xs text-slate-400">
                Inspect Meta Title, Meta Description, Keywords, Cover Image &amp; ALT tags — click Fix SEO to edit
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
                    All SEO checks passed (Title, Description, Keywords, Image &amp; ALT)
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
    </div>
  );
};
