import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { ScrollReveal } from './components/ScrollReveal';
import { Hero } from './components/Hero';
import { FounderChatbot } from './components/FounderChatbot';
import { HowIWork } from './components/HowIWork';
import { ChallengeSelector } from './components/ChallengeSelector';
import { DigitalImpactMap } from './components/DigitalImpactMap';
import { BehindTheSystems3D } from './components/BehindTheSystems3D';
import {
  AboutSection,
  ExpertiseSection,
  PortfolioSection,
  AILabAndInsightsSection,
  ContactSection,
} from './components/Sections';

export function App() {
  const cursorGlowRef = useRef(null);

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

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    // Smooth anchor navigation
    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const targetId = anchor.getAttribute('href');
      if (targetId && targetId.length > 1) {
        const el = document.querySelector(targetId);
        if (el) {
          e.preventDefault();
          lenis.scrollTo(el, { offset: 0, duration: 1.0 });
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('click', handleAnchorClick);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-obsidian-base text-slate-100 selection:bg-cyan-500/30 relative overflow-x-hidden">
      {/* Whisper-soft ambient aurora layers + gentle cursor-following glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[55vw] h-[55vw] rounded-full bg-cyan-500/[0.03] blur-[150px]" />
        <div className="absolute top-[35%] -right-[15%] w-[50vw] h-[50vw] rounded-full bg-indigo-600/[0.04] blur-[160px]" />
        <div
          ref={cursorGlowRef}
          className="hidden md:block w-[480px] h-[480px] rounded-full bg-cyan-400/[0.045] blur-[120px] transition-transform duration-300 ease-out will-change-transform"
        />
      </div>

      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <ScrollReveal><FounderChatbot /></ScrollReveal>
          <ScrollReveal delay={60}><HowIWork /></ScrollReveal>
          <ScrollReveal delay={60}><ChallengeSelector /></ScrollReveal>
          <ScrollReveal delay={60}><DigitalImpactMap /></ScrollReveal>
          <ScrollReveal delay={60}><BehindTheSystems3D /></ScrollReveal>
          <ScrollReveal delay={60}><AboutSection /></ScrollReveal>
          <ScrollReveal delay={60}><ExpertiseSection /></ScrollReveal>
          <ScrollReveal delay={60}><PortfolioSection /></ScrollReveal>
          <ScrollReveal delay={60}><AILabAndInsightsSection /></ScrollReveal>
          <ScrollReveal delay={60}><ContactSection /></ScrollReveal>
        </main>
        <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-500 font-mono">
          © {new Date().getFullYear()} Avinash Gour • Infotive Solutions. Built with AI &amp; Automation.
        </footer>
      </div>
    </div>
  );
}

export default App;
