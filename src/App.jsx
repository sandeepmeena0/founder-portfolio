import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LanguageProvider, AutoPageTranslator, useLang } from './context/LanguageContext';
import {
  HomePage,
  AboutPage,
  ExpertisePage,
  PortfolioPage,
  AILabPage,
  InsightsPage,
  ContactPage,
} from './pages/Pages';
import {
  UseCasesPage,
  UseCaseDetailPage,
  BusinessAIDemosPage,
  BusinessAIDemoDetailPage,
  SeoCheckerPage,
  AccessibilityCheckerPage,
  WhoHostsPage,
} from './pages/ResourcePages';
import { BlogPage, BlogDetailPage } from './pages/BlogPages';
import { AdminPage } from './pages/AdminPage';
import { FreeAIMapPage } from './pages/FreeAIMapPage';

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

function AnimatedRoutes() {
  const { pathname, search } = useLocation();
  const { lang } = useLang();
  return (
    <div key={`${pathname}-${lang}`} className="animate-page-enter">
      <AutoPageTranslator routeKey={`${pathname}${search}`} />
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
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Routes>
    </div>
  );
}

export function App() {
  const cursorGlowRef = useRef(null);
  const lenisRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.transform = `translate3d(${e.clientX - 240}px, ${e.clientY - 240}px, 0)`;
      }
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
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
    };
  }, []);

  return (
    <LanguageProvider>
      <BrowserRouter>
      <ScrollProgressBar />
      <ScrollToTop lenisRef={lenisRef} />
      <div className="min-h-screen bg-obsidian-base text-slate-100 selection:bg-cyan-500/30 relative overflow-x-hidden flex flex-col">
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

        <div className="relative z-10 flex-1 flex flex-col">
          <Navbar />
          <main className="flex-1">
            <AnimatedRoutes />
          </main>
          <Footer />
        </div>
      </div>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
