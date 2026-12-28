import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, ChevronDown, Sun, Moon } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useLang } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';

export const Navbar = () => {
  const { lang, setLang, t } = useLang();
  const { siteContent, isPageHidden } = useSiteContent();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resOpen, setResOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [navPill, setNavPill] = useState({ left: 0, width: 0, visible: false });
  const dropdownRef = useRef(null);
  const desktopNavRef = useRef(null);
  const { pathname } = useLocation();

  const NAV_LINKS = [
    { label: t.nav.home, to: '/' },
    { label: t.nav.about, to: '/about' },
    { label: t.nav.expertise, to: '/expertise' },
    { label: t.nav.portfolio, to: '/portfolio' },
    { label: t.nav.aiLab, to: '/ai-lab' },
  ].filter((item) => !isPageHidden(item.to));

  const customNavItems = (siteContent.customPages || [])
    .filter((p) => p.visible !== false && p.showInNav)
    .map((p) => ({
      title: p.title,
      desc: p.subtitle || p.badge || 'Custom Page',
      to: `/p/${p.slug}`,
    }));

  const RESOURCE_MENU = {
    learn: [
      { title: t.nav.useCases, desc: t.nav.useCasesDesc, to: '/use-cases' },
      { title: t.nav.businessAi, desc: t.nav.businessAiDesc, to: '/business-ai' },
      { title: t.nav.blog, desc: t.nav.blogDesc, to: '/blog' },
      ...customNavItems,
    ].filter((item) => !isPageHidden(item.to)),
    tools: [
      { title: t.nav.seo, desc: t.nav.seoDesc, to: '/tools/seo-checker' },
      { title: t.nav.acc, desc: t.nav.accDesc, to: '/tools/accessibility-checker' },
      { title: t.nav.hosts, desc: t.nav.hostsDesc, to: '/tools/who-hosts-my-website' },
    ].filter((item) => !isPageHidden(item.to)),
  };

  useEffect(() => {
    document.documentElement.classList.toggle('light-mode', theme === 'light');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    setResOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setResOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setResOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [mobileOpen]);

  // Smooth sliding active pill indicator on desktop navbar
  useEffect(() => {
    const updatePill = () => {
      const nav = desktopNavRef.current;
      if (!nav) return;
      const activeEl = nav.querySelector('a[aria-current="page"]');
      if (activeEl) {
        const navRect = nav.getBoundingClientRect();
        const elRect = activeEl.getBoundingClientRect();
        setNavPill({
          left: elRect.left - navRect.left,
          width: elRect.width,
          visible: true,
        });
      } else {
        setNavPill((prev) => ({ ...prev, visible: false }));
      }
    };
    const raf = requestAnimationFrame(updatePill);
    window.addEventListener('resize', updatePill, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updatePill);
    };
  }, [pathname, lang]);

  const LANGS = [
    { code: 'en', label: 'EN' },
    { code: 'es', label: 'ES' },
    { code: 'zh', label: '中文' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#090B10]/85 backdrop-blur-xl border-b border-white/10 py-3 shadow-lg shadow-black/40'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 group shrink-0">
          <BrandLogo className="w-9 h-7 sm:w-11 sm:h-8 group-hover:scale-105 transition-transform" />
          <span className="font-display font-bold text-white tracking-tight text-base sm:text-lg whitespace-nowrap">
            {siteContent.founder?.name || 'Avinash Gour'}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          ref={desktopNavRef}
          className="relative hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/[0.07] rounded-full px-2 py-1.5 backdrop-blur-md"
        >
          {/* Sliding Active Pill */}
          <span
            aria-hidden="true"
            style={{
              width: `${navPill.width}px`,
              transform: `translate3d(${navPill.left}px, 0, 0)`,
              opacity: navPill.visible ? 1 : 0,
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="pointer-events-none absolute left-0 top-1.5 bottom-1.5 rounded-full bg-cyan-500/20 border border-cyan-500/35 shadow-[0_0_20px_rgba(34,211,238,0.18)] transition-[transform,width,opacity] duration-300"
          />
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative z-10 px-3 py-1.5 text-sm rounded-full transition-colors duration-200 font-medium whitespace-nowrap ${
                  isActive
                    ? 'text-cyan-300'
                    : 'text-slate-300 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* Insights/Res Dropdown (click only) */}
          <div className="relative z-10" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setResOpen(!resOpen)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded-full transition-all duration-200 font-medium text-slate-300 hover:text-white hover:bg-white/[0.07] cursor-pointer whitespace-nowrap"
            >
              {t.nav.resources}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${resOpen ? 'rotate-180' : ''}`} />
            </button>

            {resOpen && (
              <div className="animate-dropdown-enter absolute left-1/2 top-full pt-3 w-[740px] z-50">
                <div className="bg-[#0B0F17] rounded-2xl p-5 border border-white/15 shadow-2xl shadow-black/80 grid grid-cols-3 gap-5">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-3">
                      {t.nav.learn}
                    </div>
                    <div className="space-y-2">
                      {RESOURCE_MENU.learn.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setResOpen(false)}
                          className={({ isActive }) =>
                            `block p-2.5 rounded-xl border transition-colors ${
                              isActive
                                ? 'bg-cyan-500/15 border-cyan-500/35'
                                : 'border-transparent hover:bg-white/[0.06]'
                            }`
                          }
                        >
                          <div className="text-sm font-semibold text-white">{item.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
                        </NavLink>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-3">
                      {t.nav.decide}
                    </div>
                    <NavLink
                      to="/portfolio"
                      onClick={() => setResOpen(false)}
                      className={({ isActive }) =>
                        `block p-2.5 rounded-xl border transition-colors ${
                          isActive
                            ? 'bg-cyan-500/15 border-cyan-500/35'
                            : 'border-transparent hover:bg-white/[0.06]'
                        }`
                      }
                    >
                      <div className="text-sm font-semibold text-white">{t.nav.caseStudies}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{t.nav.caseStudiesDesc}</div>
                    </NavLink>
                    <NavLink
                      to="/ai-map"
                      onClick={() => setResOpen(false)}
                      className={({ isActive }) =>
                        `block p-3.5 mt-2 rounded-xl border transition-colors ${
                          isActive
                            ? 'bg-cyan-500/15 border-cyan-500/40'
                            : 'bg-indigo-500/15 border-indigo-400/30 hover:bg-indigo-500/20'
                        }`
                      }
                    >
                      <div className="text-sm font-semibold text-white">{t.nav.growthPlan}</div>
                      <div className="text-xs text-indigo-200/80 mt-1">{t.nav.growthPlanDesc}</div>
                    </NavLink>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-3">
                      {t.nav.tools}
                    </div>
                    <div className="space-y-2">
                      {RESOURCE_MENU.tools.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setResOpen(false)}
                          className={({ isActive }) =>
                            `block p-2.5 rounded-xl border transition-colors ${
                              isActive
                                ? 'bg-cyan-500/15 border-cyan-500/35'
                                : 'border-transparent hover:bg-white/[0.06]'
                            }`
                          }
                        >
                          <div className="text-sm font-semibold text-white">{item.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `relative z-10 px-3 py-1.5 text-sm rounded-full transition-colors duration-200 font-medium whitespace-nowrap ${
                isActive
                  ? 'text-cyan-300'
                  : 'text-slate-300 hover:text-white'
              }`
            }
          >
            {t.nav.contact}
          </NavLink>
        </nav>

        {/* Language Pill + Theme Toggle + CTA */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-white/[0.04] border border-white/15 rounded-full p-0.5">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                  lang === l.code
                    ? 'bg-cyan-500/25 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle Light/Dark Mode"
            className="p-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-slate-200 transition-colors cursor-pointer"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition-all duration-200 whitespace-nowrap"
          >
            {t.nav.cta}
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Controls (clean, spacious, zero overflow) */}
        <div className="lg:hidden flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle Light/Dark Mode"
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-200"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-200"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div
          data-lenis-prevent
          style={{ WebkitOverflowScrolling: 'touch' }}
          className="animate-drawer-enter lg:hidden bg-[#0B0F17] border-b border-white/10 px-4 py-4 space-y-1 max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain touch-pan-y shadow-2xl"
        >
          {/* Language Selector inside Mobile Drawer */}
          <div className="flex items-center justify-between px-4 py-2 mb-2 rounded-xl bg-white/[0.04] border border-white/10">
            <span className="text-xs font-mono uppercase text-slate-400">Language</span>
            <div className="flex items-center gap-1">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`px-2.5 py-1 rounded-full text-xs font-mono font-semibold cursor-pointer ${
                    lang === l.code ? 'bg-cyan-500/25 text-cyan-300' : 'text-slate-400'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 pb-1 px-4 text-[11px] font-mono uppercase text-cyan-400">{t.nav.learn}</div>
          {RESOURCE_MENU.learn.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2 rounded-lg text-sm text-slate-300 hover:bg-white/5"
            >
              {item.title}
            </Link>
          ))}
          <div className="pt-2 pb-1 px-4 text-[11px] font-mono uppercase text-cyan-400">{t.nav.decide}</div>
          <Link
            to="/ai-map"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2 rounded-lg text-sm font-semibold text-indigo-200 bg-indigo-500/15 border border-indigo-400/25"
          >
            {t.nav.growthPlan}
          </Link>
          <div className="pt-2 pb-1 px-4 text-[11px] font-mono uppercase text-cyan-400">{t.nav.tools}</div>
          {RESOURCE_MENU.tools.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2 rounded-lg text-sm text-slate-300 hover:bg-white/5"
            >
              {item.title}
            </Link>
          ))}
          <NavLink
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5"
          >
            {t.nav.contact}
          </NavLink>
          <div className="pt-2">
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="block text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
            >
              {t.nav.cta}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
