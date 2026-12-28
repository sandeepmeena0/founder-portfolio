import { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useParams, Link } from 'react-router-dom';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CursorSpotlight } from './components/MotionPrimitives';
import { LanguageProvider, AutoPageTranslator, useLang } from './context/LanguageContext';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext';
import { trackPageView, trackPageDuration, getPageLoadMs, emitEngagementHint } from './utils/tracker';
import {
  applyPageSeo,
  buildBaseIdentityNodes,
  buildBreadcrumbNode,
} from './components/SeoHead';
import {
  HomePage,
  AboutPage,
  ExpertisePage,
  PortfolioPage,
  AILabPage,
  InsightsPage,
  ContactPage,
} from './pages/Pages';
const UseCasesPage = lazy(() =>
  import('./pages/ResourcePages').then((m) => ({ default: m.UseCasesPage }))
);
const UseCaseDetailPage = lazy(() =>
  import('./pages/ResourcePages').then((m) => ({ default: m.UseCaseDetailPage }))
);
const BusinessAIDemosPage = lazy(() =>
  import('./pages/ResourcePages').then((m) => ({ default: m.BusinessAIDemosPage }))
);
const BusinessAIDemoDetailPage = lazy(() =>
  import('./pages/ResourcePages').then((m) => ({ default: m.BusinessAIDemoDetailPage }))
);
const SeoCheckerPage = lazy(() =>
  import('./pages/ResourcePages').then((m) => ({ default: m.SeoCheckerPage }))
);
const AccessibilityCheckerPage = lazy(() =>
  import('./pages/ResourcePages').then((m) => ({ default: m.AccessibilityCheckerPage }))
);
const WhoHostsPage = lazy(() =>
  import('./pages/ResourcePages').then((m) => ({ default: m.WhoHostsPage }))
);
const BlogPage = lazy(() =>
  import('./pages/BlogPages').then((m) => ({ default: m.BlogPage }))
);
const BlogDetailPage = lazy(() =>
  import('./pages/BlogPages').then((m) => ({ default: m.BlogDetailPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const FreeAIMapPage = lazy(() =>
  import('./pages/FreeAIMapPage').then((m) => ({ default: m.FreeAIMapPage }))
);

function ScrollProgressBar() {
  const barRef = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct})`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-transparent pointer-events-none">
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)' }}
        className="h-full w-full origin-left bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 shadow-[0_0_10px_rgba(34,211,238,0.6)] will-change-transform"
      />
    </div>
  );
}

function ScrollToTop({ lenisRef }) {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        setTimeout(() => {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target, { offset: -90, duration: 0.9 });
          } else {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }, 80);
        return;
      }
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, search, hash, lenisRef]);
  return null;
}

function PageTracker() {
  const { pathname } = useLocation();
  const { lang } = useLang();
  const activeVisitRef = useRef({
    ids: null,
    startedAt: Date.now(),
    maxScrollPct: 0,
    clickCount: 0,
    lastClickedCta: '',
    outboundClicks: [],
    blogSearchTerms: [],
    faqOpened: [],
    blogShared: false,
    is404: false,
  });

  useEffect(() => {
    let cancelled = false;
    const prev = activeVisitRef.current;
    if (prev.ids) {
      trackPageDuration(prev.ids, Date.now() - prev.startedAt, {
        scrollDepthPct: prev.maxScrollPct,
        clickCount: prev.clickCount,
        lastClickedCta: prev.lastClickedCta,
        pageLoadMs: getPageLoadMs(),
        isExit: false,
        outboundClicks: prev.outboundClicks,
        blogSearchTerms: prev.blogSearchTerms,
        faqOpened: prev.faqOpened,
        blogShared: prev.blogShared,
        is404: prev.is404,
      });
    }

    const theme =
      typeof document !== 'undefined' && document.documentElement.classList.contains('light-mode')
        ? 'light'
        : 'dark';
    const startedAt = Date.now();
    activeVisitRef.current = {
      ids: null,
      startedAt,
      maxScrollPct: 0,
      clickCount: 0,
      lastClickedCta: '',
      outboundClicks: [],
      blogSearchTerms: [],
      faqOpened: [],
      blogShared: false,
      is404: false,
    };

    const updateScrollDepth = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))) : 100;
      if (pct > activeVisitRef.current.maxScrollPct) {
        activeVisitRef.current.maxScrollPct = pct;
      }
    };

    const trackInteraction = (e) => {
      activeVisitRef.current.clickCount += 1;
      const target = e.target?.closest?.('a, button');
      if (target) {
        const label = (
          target.getAttribute('aria-label') ||
          target.textContent ||
          ''
        )
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 75);
        if (label) activeVisitRef.current.lastClickedCta = label;

        const href = target.getAttribute?.('href') || '';
        if (href) {
          let obLabel = '';
          if (/wa\.me\/|whatsapp/i.test(href)) obLabel = 'WhatsApp Chat';
          else if (/^mailto:/i.test(href)) obLabel = `Email (${href.replace(/^mailto:/i, '').slice(0, 40)})`;
          else if (/^tel:/i.test(href)) obLabel = `Phone (${href.replace(/^tel:/i, '').slice(0, 30)})`;
          else if (/^https?:\/\//i.test(href)) {
            try {
              const u = new URL(href);
              if (u.hostname !== window.location.hostname) {
                obLabel = `External: ${u.hostname.replace(/^www\./i, '')}`;
              }
            } catch {
              // ignore
            }
          }
          if (obLabel && !activeVisitRef.current.outboundClicks.includes(obLabel)) {
            activeVisitRef.current.outboundClicks.push(obLabel);
          }
        }
      }
    };

    const onHint = (e) => {
      const { type, value } = e.detail || {};
      if (type === 'blogSearch' && value) {
        if (!activeVisitRef.current.blogSearchTerms.includes(value)) {
          activeVisitRef.current.blogSearchTerms.push(value);
        }
      } else if (type === 'faqOpen' && value) {
        if (!activeVisitRef.current.faqOpened.includes(value)) {
          activeVisitRef.current.faqOpened.push(value);
        }
      } else if (type === 'blogShare') {
        activeVisitRef.current.blogShared = true;
      } else if (type === 'is404') {
        activeVisitRef.current.is404 = true;
      }
    };

    window.addEventListener('scroll', updateScrollDepth, { passive: true });
    document.addEventListener('click', trackInteraction, { capture: true });
    window.addEventListener('ag-engagement-hint', onHint);

    trackPageView({
      path: pathname || '/',
      pageTitle: typeof document !== 'undefined' ? document.title : '',
      language: lang || 'en',
      theme,
    }).then((ids) => {
      if (!cancelled && ids) {
        activeVisitRef.current.ids = ids;
        activeVisitRef.current.startedAt = startedAt;
      }
    });

    const flushEngagement = (exiting = false) => {
      if (activeVisitRef.current.ids) {
        trackPageDuration(
          activeVisitRef.current.ids,
          Date.now() - activeVisitRef.current.startedAt,
          {
            scrollDepthPct: activeVisitRef.current.maxScrollPct,
            clickCount: activeVisitRef.current.clickCount,
            lastClickedCta: activeVisitRef.current.lastClickedCta,
            pageLoadMs: getPageLoadMs(),
            isExit: exiting,
            outboundClicks: activeVisitRef.current.outboundClicks,
            blogSearchTerms: activeVisitRef.current.blogSearchTerms,
            faqOpened: activeVisitRef.current.faqOpened,
            blogShared: activeVisitRef.current.blogShared,
            is404: activeVisitRef.current.is404,
          }
        );
      }
    };
    const handleUnload = () => flushEngagement(true);
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      cancelled = true;
      window.removeEventListener('scroll', updateScrollDepth);
      document.removeEventListener('click', trackInteraction, { capture: true });
      window.removeEventListener('ag-engagement-hint', onHint);
      window.removeEventListener('beforeunload', handleUnload);
      if (activeVisitRef.current.ids) {
        flushEngagement(false);
        activeVisitRef.current.ids = null;
      }
    };
  }, [pathname, lang]);

  return null;
}

function CustomPageView() {
  const { slug } = useParams();
  const { siteContent } = useSiteContent();
  const page = (siteContent.customPages || []).find(
    (p) => p.slug === slug && p.visible !== false
  );

  if (!page) {
    return (
      <div className="pt-36 pb-28 px-4 text-center max-w-xl mx-auto space-y-5">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-xs font-mono text-cyan-300">
          404 • Page Not Found
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
          This page doesn&apos;t exist
        </h1>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-4">
          <div className="text-xs font-mono text-slate-400">
            <Link to="/" className="hover:text-white">Home</Link> ›{' '}
            <span className="text-cyan-400">{page.title}</span>
          </div>
          {page.badge && (
            <span className="inline-block px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-xs font-mono text-cyan-300">
              {page.badge}
            </span>
          )}
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
            {page.title}
          </h1>
          {page.subtitle && (
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">{page.subtitle}</p>
          )}
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-10 border border-white/10 space-y-5">
          {String(page.body || '')
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((para, idx) => (
              <p key={idx} className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {para}
              </p>
            ))}
          {page.ctaText && (
            <div className="pt-4">
              <Link
                to={page.ctaUrl || '/contact'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-sm font-semibold text-white"
              >
                {page.ctaText} →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SeoManager() {
  const { pathname } = useLocation();
  const { siteContent, isPageHidden } = useSiteContent();

  useEffect(() => {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://infotivesolutions.com';

    if (pathname.startsWith('/admin')) {
      applyPageSeo({
        title: 'Avinash Gour — Admin Panel',
        description: 'Personal portfolio & content administration portal for Avinash Gour.',
        path: pathname,
        noindex: true,
        jsonLd: null,
      });
      return;
    }

    if (isPageHidden(pathname)) {
      applyPageSeo({
        title: 'Page Unavailable — Avinash Gour',
        description: 'This page is currently unavailable.',
        path: pathname,
        noindex: true,
        jsonLd: null,
      });
      return;
    }

    // Individual blog posts & case study/demo detail routes manage their own detailed Schema.org SEO
    if (
      pathname.startsWith('/blog/') ||
      pathname.startsWith('/use-cases/') ||
      pathname.startsWith('/business-ai/')
    ) {
      return;
    }

    const seoMap = siteContent.seo || {};

    if (pathname.startsWith('/p/')) {
      const customSlug = pathname.slice(3);
      const customPage = (siteContent.customPages || []).find(
        (p) => p.slug === customSlug && p.visible !== false
      );
      if (customPage) {
        applyPageSeo({
          title: `${customPage.title} — Avinash Gour`,
          description: customPage.subtitle || String(customPage.body || '').slice(0, 155),
          path: pathname,
          jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
              ...buildBaseIdentityNodes(origin),
              buildBreadcrumbNode(origin, [
                { name: 'Home', path: '/' },
                { name: customPage.title, path: pathname },
              ]),
            ],
          },
        });
      }
      return;
    }

    const entry = seoMap[pathname];
    if (!entry) {
      applyPageSeo({
        title: '404 — Page Not Found | Avinash Gour',
        description: 'The requested page could not be found.',
        path: pathname,
        noindex: true,
        jsonLd: null,
      });
      return;
    }

    const crumbs = [{ name: 'Home', path: '/' }];
    if (pathname !== '/') {
      const label = pathname
        .replace(/^\/+/, '')
        .split('/')
        .pop()
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (m) => m.toUpperCase());
      crumbs.push({ name: label, path: pathname });
    }

    const extraNodes = [];
    if (pathname === '/expertise') {
      extraNodes.push({
        '@type': 'Service',
        serviceType: 'AI Automation, Webflow & MERN Web Engineering, Digital Marketing, Video Production',
        provider: { '@id': `${origin}/#organization` },
        areaServed: 'Worldwide',
      });
    } else if (pathname === '/portfolio') {
      const studies = Array.isArray(siteContent.caseStudies) ? siteContent.caseStudies : [];
      extraNodes.push({
        '@type': 'CollectionPage',
        name: entry.title,
        description: entry.description,
        url: `${origin}/portfolio`,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: studies.slice(0, 10).map((cs, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: cs.title,
            description: cs.description || cs.summary || '',
          })),
        },
      });
    } else if (pathname === '/blog') {
      extraNodes.push({
        '@type': 'Blog',
        name: entry.title,
        description: entry.description,
        url: `${origin}/blog`,
        publisher: { '@id': `${origin}/#organization` },
      });
    }

    applyPageSeo({
      title: entry.title,
      description: entry.description,
      keywords: entry.keywords,
      ogImage: entry.ogImage || '/avinash-gour.jpg',
      path: pathname,
      noindex: String(entry.robots || '').includes('noindex'),
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          ...buildBaseIdentityNodes(origin),
          buildBreadcrumbNode(origin, crumbs),
          ...extraNodes,
        ],
      },
    });
  }, [pathname, siteContent.seo, siteContent.customPages, siteContent.caseStudies, isPageHidden]);

  return null;
}

function NotFound404View() {
  useEffect(() => {
    emitEngagementHint('is404', window.location.pathname);
  }, []);
  return (
    <div className="pt-36 pb-28 px-4 text-center max-w-xl mx-auto space-y-5">
      <div className="inline-flex items-center px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-xs font-mono text-cyan-300">
        404 • Page Not Found
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
        This page doesn&apos;t exist
      </h1>
      <p className="text-sm text-slate-400">
        The link may have moved or been mistyped. Head back to explore our AI systems, playbooks, and services.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white"
        >
          Back to Home
        </Link>
        <Link
          to="/blog"
          className="px-5 py-2.5 rounded-full bg-white/[0.05] border border-white/15 text-xs font-semibold text-slate-200 hover:text-white"
        >
          Explore Blog
        </Link>
      </div>
    </div>
  );
}

function AnimatedRoutes() {
  const { pathname, search } = useLocation();
  const { lang } = useLang();
  const { isPageHidden } = useSiteContent();

  if (!pathname.startsWith('/admin') && isPageHidden(pathname)) {
    return (
      <div className="pt-36 pb-28 px-4 text-center max-w-xl mx-auto space-y-5">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-xs font-mono text-amber-300">
          Page Hidden
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
          This page is currently unavailable
        </h1>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div key={`${pathname}-${lang}`} className="animate-page-enter">
      <SeoManager />
      <PageTracker />
      <AutoPageTranslator routeKey={`${pathname}${search}`} />
      <Suspense
        fallback={
          <div className="min-h-[50vh] flex items-center justify-center">
            <div className="w-7 h-7 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/expertise" element={<ExpertisePage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/ai-lab" element={<AILabPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/use-cases" element={<UseCasesPage />} />
          <Route path="/use-cases/:slug" element={<UseCaseDetailPage />} />
          <Route path="/business-ai" element={<BusinessAIDemosPage />} />
          <Route path="/business-ai/:slug" element={<BusinessAIDemoDetailPage />} />
          <Route path="/ai-map" element={<FreeAIMapPage />} />
          <Route path="/tools/seo-checker" element={<SeoCheckerPage />} />
          <Route path="/tools/accessibility-checker" element={<AccessibilityCheckerPage />} />
          <Route path="/tools/who-hosts-my-website" element={<WhoHostsPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/p/:slug" element={<CustomPageView />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFound404View />} />
        </Routes>
      </Suspense>
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="relative z-10 flex-1 flex flex-col">
      <CursorSpotlight disabled={isAdminRoute} />
      {!isAdminRoute && <Navbar />}
      <main className="flex-1">
        <AnimatedRoutes />
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
}

function SmoothScrollController({ lenisRef }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
    lenisRef.current = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAdmin, lenisRef]);

  return null;
}

export function App() {
  const cursorGlowRef = useRef(null);
  const lenisRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('theme');
      document.documentElement.classList.toggle('light-mode', saved === 'light');
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.transform = `translate3d(${e.clientX - 240}px, ${e.clientY - 240}px, 0)`;
      }
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <LanguageProvider>
      <SiteContentProvider>
      <BrowserRouter>
      <ScrollProgressBar />
      <SmoothScrollController lenisRef={lenisRef} />
      <ScrollToTop lenisRef={lenisRef} />
      <div className="min-h-screen bg-obsidian-base text-slate-100 selection:bg-cyan-500/30 relative overflow-x-clip flex flex-col">
        {/* Zero-lag radial-gradient ambient glows + gentle cursor glow (no heavy CSS blur filters) */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(45vw 45vw at 12% 10%, rgba(6, 182, 212, 0.045), transparent 70%), radial-gradient(45vw 45vw at 90% 45%, rgba(79, 70, 229, 0.05), transparent 70%)',
            }}
          />
          <div
            ref={cursorGlowRef}
            style={{
              background:
                'radial-gradient(circle, rgba(34, 211, 238, 0.055) 0%, transparent 65%)',
            }}
            className="hidden md:block w-[460px] h-[460px] rounded-full will-change-transform"
          />
        </div>

        <AppShell />
      </div>
      </BrowserRouter>
      </SiteContentProvider>
    </LanguageProvider>
  );
}

export default App;
