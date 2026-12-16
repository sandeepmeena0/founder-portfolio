import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, ChevronDown, Sun, Moon } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Expertise', to: '/expertise' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'AI Lab', to: '/ai-lab' },
];

const RESOURCE_MENU = {
  learn: [
    {
      title: 'Use cases',
      desc: 'What it looks like in your industry',
      to: '/use-cases',
    },
    {
      title: 'Business AI demos',
      desc: 'Try live examples by business type',
      to: '/business-ai',
    },
    {
      title: 'Blog',
      desc: 'Notes on AI, automation & growth',
      to: '/blog',
    },
  ],
  tools: [
    {
      title: 'Free SEO checker',
      desc: 'Title, schema, sitemap, crawlability',
      to: '/tools/seo-checker',
    },
    {
      title: 'Accessibility checker',
      desc: 'ADA risk on your site, in a minute',
      to: '/tools/accessibility-checker',
    },
    {
      title: 'Who hosts my website?',
      desc: 'Host, registrar and expiry date',
      to: '/tools/who-hosts-my-website',
    },
  ],
};

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resOpen, setResOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const dropdownRef = useRef(null);
  const { pathname } = useLocation();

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

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
        ? 'bg-[#090B10]/85 backdrop-blur-xl border-b border-white/10 py-3 shadow-lg shadow-black/40'
        : 'bg-transparent py-5'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <BrandLogo className="w-11 h-8 group-hover:scale-105 transition-transform" />
          <span className="font-display font-bold text-white tracking-tight text-lg">
            Avinash Gour
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/[0.07] rounded-full px-2 py-1.5 backdrop-blur-md">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-1.5 text-sm rounded-full transition-all duration-200 font-medium ${isActive
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.07]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* Insights/Res Dropdown (click only) */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setResOpen(!resOpen)}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 text-sm rounded-full transition-all duration-200 font-medium text-slate-300 hover:text-white hover:bg-white/[0.07] cursor-pointer"
            >
              Insights/Res
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${resOpen ? 'rotate-180' : ''}`} />
            </button>

            {resOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[740px] z-50">
                <div className="bg-[#0B0F17] rounded-2xl p-5 border border-white/15 shadow-2xl shadow-black/80 grid grid-cols-3 gap-5">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-3">
                      Learn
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
                      Decide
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
                      <div className="text-sm font-semibold text-white">Case studies</div>
                      <div className="text-xs text-slate-400 mt-0.5">Proven systems &amp; ROI</div>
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
                      <div className="text-sm font-semibold text-white">Free Growth Plan</div>
                      <div className="text-xs text-indigo-200/80 mt-1">
                        What to automate &amp; scale first • 24h reply
                      </div>
                    </NavLink>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-3">
                      Free tools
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
              `px-3.5 py-1.5 text-sm rounded-full transition-all duration-200 font-medium ${isActive
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.07]'
              }`
            }
          >
            Contact
          </NavLink>
        </nav>

        {/* Theme Toggle + CTA */}
        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle Light/Dark Mode"
            className="p-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-slate-200 transition-colors cursor-pointer"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition-all duration-200"
          >
            Book Strategy Call
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Theme + Menu Toggle */}
        <div className="lg:hidden flex items-center gap-2">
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
        <div className="lg:hidden bg-[#080C14]/95 backdrop-blur-xl border-b border-white/10 px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-lg text-sm font-medium ${isActive
                  ? 'bg-cyan-500/15 text-cyan-300'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 pb-1 px-4 text-[11px] font-mono uppercase text-cyan-400">Learn</div>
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
          <div className="pt-2 pb-1 px-4 text-[11px] font-mono uppercase text-cyan-400">Decide</div>
          <Link
            to="/ai-map"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2 rounded-lg text-sm font-semibold text-cyan-200 bg-cyan-500/10 border border-cyan-500/20"
          >
            Free Growth Plan
          </Link>
          <div className="pt-2 pb-1 px-4 text-[11px] font-mono uppercase text-cyan-400">Free tools</div>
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
            Contact
          </NavLink>
        </div>
      )}
    </header>
  );
};
