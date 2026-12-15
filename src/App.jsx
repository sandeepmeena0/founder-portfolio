import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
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
} from './pages/ResourcePages';

function ScrollToTop({ lenisRef }) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, lenisRef]);
  return null;
}

function AnimatedRoutes() {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="animate-page-enter">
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
        <Route path="/tools/seo-checker" element={<SeoCheckerPage />} />
        <Route path="/tools/accessibility-checker" element={<AccessibilityCheckerPage />} />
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
    <BrowserRouter>
      <ScrollToTop lenisRef={lenisRef} />
      <div className="min-h-screen bg-obsidian-base text-slate-100 selection:bg-cyan-500/30 relative overflow-x-hidden flex flex-col">
        {/* Whisper-soft ambient aurora layers + gentle cursor-following glow */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-[15%] -left-[10%] w-[55vw] h-[55vw] rounded-full bg-cyan-500/[0.03] blur-[150px]" />
          <div className="absolute top-[35%] -right-[15%] w-[50vw] h-[50vw] rounded-full bg-indigo-600/[0.04] blur-[160px]" />
          <div
            ref={cursorGlowRef}
            className="hidden md:block w-[480px] h-[480px] rounded-full bg-cyan-400/[0.045] blur-[120px] transition-transform duration-300 ease-out will-change-transform"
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
  );
}

export default App;
