import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Briefcase,
  Cpu,
  ExternalLink,
  Eye,
  EyeOff,
  FlaskConical,
  Globe,
  Layers,
  Mail,
  Plus,
  Save,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import { useSiteContent, DEFAULT_SEO_PAGES } from '../context/SiteContentContext';
import { COVER_PRESETS, slugify } from '../data/blogData';
import { fetchChatbotStats } from '../utils/tracker';
import { CmsPagePreview } from './CmsPagePreview';

const PAGE_CARDS = [
  {
    id: 'founder',
    badge: 'Home & Global',
    title: 'Home Page & Branding',
    desc: 'Hero headline, CTA buttons, founder photo, name, title & footer.',
    liveUrl: '/',
    image: COVER_PRESETS[0].url,
    icon: User,
  },
  {
    id: 'about',
    badge: 'About Page',
    title: 'About Founder & Story',
    desc: 'Edit /about headline, bio, stats, journey timeline, DNA & team.',
    liveUrl: '/about',
    image: COVER_PRESETS[1].url,
    icon: User,
  },
  {
    id: 'expertise',
    badge: 'Expertise Page',
    title: 'Expertise & Services',
    desc: 'Edit /expertise pillars (AI, Web, Marketing, Video), tools & deliverables.',
    liveUrl: '/expertise',
    image: COVER_PRESETS[2].url,
    icon: Cpu,
  },
  {
    id: 'ventures',
    badge: 'Home Section',
    title: 'Ventures Ecosystem',
    desc: 'Manage venture cards, roles, badges, and metrics on the Home page.',
    liveUrl: '/',
    image: COVER_PRESETS[1].url,
    icon: Layers,
  },
  {
    id: 'caseStudies',
    badge: 'Portfolio Page',
    title: 'Portfolio Case Studies',
    desc: 'Add, edit, or delete client projects, impact metrics, and photos.',
    liveUrl: '/portfolio',
    image: COVER_PRESETS[2].url,
    icon: Briefcase,
  },
  {
    id: 'aiLab',
    badge: 'AI Lab Page',
    title: 'AI Lab Prototypes',
    desc: 'Manage interactive AI prototypes, status pills, and descriptions.',
    liveUrl: '/ai-lab',
    image: COVER_PRESETS[3].url,
    icon: FlaskConical,
  },
  {
    id: 'contact',
    badge: 'Contact Page',
    title: 'Contact / Strategy Call',
    desc: 'Edit /contact heading, subtitle, office location & response note.',
    liveUrl: '/contact',
    image: COVER_PRESETS[4].url,
    icon: Mail,
  },
  {
    id: 'seo',
    badge: 'Global SEO',
    title: 'SEO & OG Tags Manager',
    desc: 'Set Meta Title, Description & Social Share thumbnail for every page.',
    liveUrl: '/',
    image: COVER_PRESETS[2].url,
    icon: Search,
  },
  {
    id: 'chatbot',
    badge: 'AI Chatbot',
    title: 'Chatbot FAQ & Analytics',
    desc: 'Edit AI Chatbot questions/answers & see most-clicked questions.',
    liveUrl: '/#ai-chatbot',
    image: COVER_PRESETS[0].url,
    icon: Bot,
  },
  {
    id: 'visibility',
    badge: 'Site Controls',
    title: 'Page Visibility',
    desc: 'Show or hide specific website pages in header & routes.',
    liveUrl: '/',
    image: COVER_PRESETS[4].url,
    icon: Globe,
  },
];

const SITE_PAGES_LIST = [
  { path: '/about', label: 'About Page' },
  { path: '/expertise', label: 'Expertise & Services' },
  { path: '/portfolio', label: 'Portfolio & Case Studies' },
  { path: '/ai-lab', label: 'AI Lab & Prototypes' },
  { path: '/use-cases', label: 'Use Cases' },
  { path: '/business-ai', label: 'Business AI Demos' },
  { path: '/ai-map', label: 'Free Growth Plan' },
  { path: '/blog', label: 'Blog & Insights' },
  { path: '/tools/seo-checker', label: 'Free SEO Checker' },
  { path: '/tools/who-hosts-my-website', label: 'Who Hosts My Website' },
  { path: '/tools/accessibility-checker', label: 'Accessibility Checker' },
  { path: '/contact', label: 'Contact / Book Call' },
];

export const AdminCmsTab = ({ showNotice }) => {
  const { siteContent, saveSiteContentSection, saveSiteContentBundle } = useSiteContent();
  const [subTab, setSubTab] = useState('grid');
  const [saving, setSaving] = useState(false);

  const [founder, setFounder] = useState(siteContent.founder);
  const [home, setHome] = useState(siteContent.home || {});
  const [about, setAbout] = useState(siteContent.about || {});
  const [expertise, setExpertise] = useState(siteContent.expertise || {});
  const [portfolioMeta, setPortfolioMeta] = useState(siteContent.portfolioMeta || {});
  const [aiLabMeta, setAiLabMeta] = useState(siteContent.aiLabMeta || {});
  const [contact, setContact] = useState(siteContent.contact || {});
  const [ventures, setVentures] = useState(siteContent.ventures);
  const [caseStudies, setCaseStudies] = useState(siteContent.caseStudies);
  const [aiLabItems, setAiLabItems] = useState(siteContent.aiLabItems);
  const [customPages, setCustomPages] = useState(siteContent.customPages || []);
  const [activeCustomId, setActiveCustomId] = useState('');
  const [seoMap, setSeoMap] = useState(siteContent.seo || DEFAULT_SEO_PAGES);
  const [activeSeoRoute, setActiveSeoRoute] = useState('/');
  const [chatbotFaqs, setChatbotFaqs] = useState(siteContent.chatbotFaqs || []);
  const [chatbotStats, setChatbotStats] = useState([]);
  const [settings, setSettings] = useState(siteContent.settings);
  const [showLivePreview, setShowLivePreview] = useState(true);

  useEffect(() => {
    setFounder(siteContent.founder);
    setHome(siteContent.home || {});
    setAbout(siteContent.about || {});
    setExpertise(siteContent.expertise || {});
    setPortfolioMeta(siteContent.portfolioMeta || {});
    setAiLabMeta(siteContent.aiLabMeta || {});
    setContact(siteContent.contact || {});
    setVentures(siteContent.ventures);
    setCaseStudies(siteContent.caseStudies);
    setAiLabItems(siteContent.aiLabItems);
    setCustomPages(siteContent.customPages || []);
    setSeoMap(siteContent.seo || DEFAULT_SEO_PAGES);
    setChatbotFaqs(siteContent.chatbotFaqs || []);
    setSettings(siteContent.settings);
  }, [siteContent]);

  useEffect(() => {
    if (subTab === 'chatbot') {
      fetchChatbotStats().then(setChatbotStats);
    }
  }, [subTab]);

  const handleCreateNewPage = () => {
    const id = `cp-${Date.now()}`;
    const newPg = {
      id,
      title: 'New Custom Page',
      slug: `custom-page-${String(Date.now()).slice(-4)}`,
      badge: 'New Service / Offer',
      subtitle: 'Write a clear 1-2 line subtitle explaining what this page offers.',
      body: 'Write your full page content here. Separate paragraphs with a blank line.',
      ctaText: 'Book Strategy Call',
      ctaUrl: '/contact',
      showInNav: true,
      visible: true,
    };
    setCustomPages((prev) => [newPg, ...prev]);
    setActiveCustomId(id);
    setSubTab('customPage');
  };

  const handleSaveSection = async (key, data, label) => {
    setSaving(true);
    const res = await saveSiteContentSection(key, data);
    setSaving(false);
    if (res.ok) showNotice('success', `${label} saved & updated across the live site!`);
    else showNotice('error', res.error || `Failed to save ${label}.`);
  };

  const handleSaveMultiple = async (pairs, label) => {
    setSaving(true);
    const bundle = {};
    for (const [key, data] of pairs) {
      bundle[key] = data;
    }
    const res = saveSiteContentBundle
      ? await saveSiteContentBundle(bundle)
      : { ok: false, error: 'Bundle save unavailable.' };
    setSaving(false);
    if (res.ok) showNotice('success', `${label} saved & updated across the live site!`);
    else showNotice('error', res.error || `Failed to save ${label}.`);
  };

  const isPreviewableTab = [
    'founder',
    'about',
    'expertise',
    'ventures',
    'caseStudies',
    'aiLab',
    'contact',
    'customPage',
  ].includes(subTab);
  const activeCustomPg = customPages.find((p) => p.id === activeCustomId) || customPages[0] || null;

  const toggleHiddenPage = (pagePath) => {
    const current = settings.hiddenPages || [];
    const next = current.includes(pagePath)
      ? current.filter((p) => p !== pagePath)
      : [...current, pagePath];
    setSettings((prev) => ({ ...prev, hiddenPages: next }));
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {subTab !== 'grid' ? (
            <button
              type="button"
              onClick={() => setSubTab('grid')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website Pages
            </button>
          ) : (
            <div>
              <div className="text-xs font-semibold text-white">Website Pages</div>
              <div className="text-[11px] text-slate-400">
                Select any card below to edit that page&apos;s live content and sections.
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPreviewableTab && (
            <button
              type="button"
              onClick={() => setShowLivePreview((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                showLivePreview
                  ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                  : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {showLivePreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showLivePreview ? 'Hide Preview' : 'Live Preview'}
            </button>
          )}
          <button
            type="button"
            onClick={handleCreateNewPage}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create New Page
          </button>
        </div>
      </div>

      {/* 0. VISUAL PAGES CARD GRID */}
      {subTab === 'grid' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PAGE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  onClick={() => setSubTab(card.id)}
                  className="group relative rounded-3xl overflow-hidden border border-white/10 hover:border-cyan-400/50 bg-[#070B14] cursor-pointer transition-all shadow-lg"
                >
                  <div className="relative h-48 w-full overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05070B] via-[#05070B]/60 to-black/30" />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[10px] font-mono text-slate-200">
                        <Icon className="w-3 h-3 text-cyan-400" />
                        URL: {card.liveUrl}
                      </span>
                      <a
                        href={card.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-slate-200 hover:text-cyan-300"
                        title="Open live page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="absolute bottom-3 left-4 right-4">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/30 text-[10px] font-mono text-cyan-300 mb-1">
                        {card.badge}
                      </span>
                      <h3 className="font-display text-lg font-bold text-white leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">{card.desc}</p>
                      <div className="text-[11px] font-mono text-cyan-300 mt-1.5 group-hover:underline">
                        Edit Content →
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Custom Pages Created by Admin */}
          <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Custom Pages ({customPages.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Pages you created from Admin Panel — each gets its own live URL at <code className="text-cyan-300">/p/your-slug</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateNewPage}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-xs font-semibold text-cyan-300 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Custom Page
              </button>
            </div>

            {customPages.length === 0 ? (
              <p className="text-xs text-slate-400">
                No custom pages yet. Click <strong>Create New Page</strong> above to publish a new landing or service page.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {customPages.map((pg) => (
                  <div
                    key={pg.id}
                    onClick={() => {
                      setActiveCustomId(pg.id);
                      setSubTab('customPage');
                    }}
                    className="rounded-2xl p-4 border border-white/10 hover:border-cyan-400/50 bg-[#05070B]/70 cursor-pointer space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300">
                        /p/{pg.slug}
                      </span>
                      <a
                        href={`/p/${pg.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-slate-400 hover:text-cyan-300"
                        title="Open live page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <div className="font-display font-bold text-sm text-white truncate">{pg.title}</div>
                    <div className="text-xs text-slate-400 line-clamp-2">{pg.subtitle}</div>
                    <div className="text-[11px] font-mono text-cyan-300">Edit Page →</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SPLIT-SCREEN FULL PAGE EDITORS + STICKY LIVE PREVIEW */}
      {isPreviewableTab && (
        <div className={showLivePreview ? 'grid lg:grid-cols-12 gap-6 items-start min-w-0' : 'min-w-0'}>
          <div className={showLivePreview ? 'lg:col-span-7 space-y-6 min-w-0' : 'space-y-6 min-w-0'}>

      {/* CUSTOM PAGE EDITOR */}
      {subTab === 'customPage' && (() => {
        const pg = activeCustomPg;
        if (!pg) return null;
        const updatePg = (patch) =>
          setCustomPages((prev) => prev.map((x) => (x.id === pg.id ? { ...x, ...patch } : x)));
        return (
          <div className="glass-card rounded-3xl p-5 sm:p-7 border border-cyan-500/20 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-cyan-400">
                  Live URL: /p/{pg.slug}
                </div>
                <h2 className="font-display text-lg font-bold text-white">
                  Edit Custom Page: {pg.title}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`/p/${pg.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300"
                >
                  Open Live <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    const next = customPages.filter((x) => x.id !== pg.id);
                    setCustomPages(next);
                    await handleSaveSection('customPages', next, 'Custom Pages');
                    setSubTab('grid');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSection('customPages', customPages, 'Custom Page')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save &amp; Publish Page
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300">Page Title (H1 Headline)</label>
                <input
                  type="text"
                  value={pg.title || ''}
                  onChange={(e) => updatePg({ title: e.target.value })}
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300">URL Slug (Page Address: /p/slug)</label>
                <input
                  type="text"
                  value={pg.slug || ''}
                  onChange={(e) => updatePg({ slug: slugify(e.target.value) })}
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm font-mono text-cyan-300 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300">Top Badge</label>
                <input
                  type="text"
                  value={pg.badge || ''}
                  onChange={(e) => updatePg({ badge: e.target.value })}
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300">CTA Button Text &amp; Link</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pg.ctaText || ''}
                    onChange={(e) => updatePg({ ctaText: e.target.value })}
                    placeholder="Book Strategy Call"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                  <input
                    type="text"
                    value={pg.ctaUrl || ''}
                    onChange={(e) => updatePg({ ctaUrl: e.target.value })}
                    placeholder="/contact"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Subtitle</label>
              <input
                type="text"
                value={pg.subtitle || ''}
                onChange={(e) => updatePg({ subtitle: e.target.value })}
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Page Content (Paragraphs)</label>
              <textarea
                rows={6}
                value={pg.body || ''}
                onChange={(e) => updatePg({ body: e.target.value })}
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pg.showInNav !== false}
                  onChange={(e) => updatePg({ showInNav: e.target.checked })}
                  className="w-4 h-4 accent-cyan-400"
                />
                Show in Website Navbar (Insights/Res menu)
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pg.visible !== false}
                  onChange={(e) => updatePg({ visible: e.target.checked })}
                  className="w-4 h-4 accent-cyan-400"
                />
                Page Published &amp; Visible
              </label>
            </div>
          </div>
        );
      })()}

      {/* 1. HOME PAGE & GLOBAL BRANDING (Full Page Sections) */}
      {subTab === 'founder' && (
        <div className="space-y-5">
          <div className="glass-card rounded-2xl px-4 py-3 border border-cyan-500/25 bg-cyan-500/[0.04] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-200">
              Edit entire <strong>Home Page &amp; Global Footer</strong> — preview updates live on the right.
            </span>
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                handleSaveMultiple(
                  [
                    ['founder', founder],
                    ['home', home],
                    ['settings', settings],
                  ],
                  'Home Page & Branding'
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save All Home Changes
            </button>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <h2 className="font-display text-base font-bold text-white">
              1. Global Branding &amp; Founder Identity
            </h2>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Founder Name</label>
                <input
                  type="text"
                  value={founder.name || ''}
                  onChange={(e) => setFounder((p) => ({ ...p, name: e.target.value }))}
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Title / Role</label>
                <input
                  type="text"
                  value={founder.title || ''}
                  onChange={(e) => setFounder((p) => ({ ...p, title: e.target.value }))}
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Founder Photo URL</label>
                <input
                  type="text"
                  value={founder.image || ''}
                  onChange={(e) => setFounder((p) => ({ ...p, image: e.target.value }))}
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Contact Email</label>
                <input
                  type="email"
                  value={founder.email || ''}
                  onChange={(e) => setFounder((p) => ({ ...p, email: e.target.value }))}
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">Brand Tagline (Footer &amp; About)</label>
              <textarea
                rows={2}
                value={founder.tagline || ''}
                onChange={(e) => setFounder((p) => ({ ...p, tagline: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
            <h2 className="font-display text-base font-bold text-white">
              2. Home Hero Headlines, Buttons &amp; Stats
            </h2>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Top Status Badge</label>
                <input
                  type="text"
                  value={home.badge || ''}
                  onChange={(e) => setHome((p) => ({ ...p, badge: e.target.value }))}
                  placeholder="Default: AI & Full-Stack Growth Systems"
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Headline Part 1</label>
                <input
                  type="text"
                  value={home.h1a || ''}
                  onChange={(e) => setHome((p) => ({ ...p, h1a: e.target.value }))}
                  placeholder="Default: Designing"
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Gradient Highlight Headline</label>
                <input
                  type="text"
                  value={home.h1b || ''}
                  onChange={(e) => setHome((p) => ({ ...p, h1b: e.target.value }))}
                  placeholder="Default: Autonomous AI"
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-cyan-300 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Headline Part 3</label>
                <input
                  type="text"
                  value={home.h1c || ''}
                  onChange={(e) => setHome((p) => ({ ...p, h1c: e.target.value }))}
                  placeholder="Default: & Growth Systems."
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Primary Button Text</label>
                <input
                  type="text"
                  value={home.btn1 || ''}
                  onChange={(e) => setHome((p) => ({ ...p, btn1: e.target.value }))}
                  placeholder="Default: Explore Systems"
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Secondary Button Text</label>
                <input
                  type="text"
                  value={home.btn2 || ''}
                  onChange={(e) => setHome((p) => ({ ...p, btn2: e.target.value }))}
                  placeholder="Default: Ask AI Advisor"
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">Hero Subheadline</label>
              <textarea
                rows={2}
                value={home.subheadline || ''}
                onChange={(e) => setHome((p) => ({ ...p, subheadline: e.target.value }))}
                placeholder="Intro paragraph under Hero headline..."
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="text-xs font-mono text-cyan-400">HERO METRICS BAR (3 STATS)</div>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {(home.metrics || []).map((m, idx) => (
                  <div key={idx} className="rounded-xl bg-[#05070B]/70 border border-white/10 p-2.5 space-y-1.5">
                    <input
                      type="text"
                      value={m.val || ''}
                      onChange={(e) =>
                        setHome((p) => ({
                          ...p,
                          metrics: (p.metrics || []).map((x, i) => (i === idx ? { ...x, val: e.target.value } : x)),
                        }))
                      }
                      placeholder="40+"
                      className="w-full bg-[#070B14] border border-white/15 rounded-lg px-2.5 py-1 text-xs font-bold text-cyan-300 outline-none"
                    />
                    <input
                      type="text"
                      value={m.label || ''}
                      onChange={(e) =>
                        setHome((p) => ({
                          ...p,
                          metrics: (p.metrics || []).map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)),
                        }))
                      }
                      placeholder="Systems Deployed"
                      className="w-full bg-[#070B14] border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-slate-300 outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-white">
                3. Client Outcomes &amp; Testimonials
              </h2>
              <button
                type="button"
                onClick={() =>
                  setHome((p) => ({
                    ...p,
                    testimonials: [
                      ...(p.testimonials || []),
                      { quote: '“Great automation results!”', author: 'Client Name', role: 'Founder, Company' },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Testimonial
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={home.testimonialsEyebrow || ''}
                onChange={(e) => setHome((p) => ({ ...p, testimonialsEyebrow: e.target.value }))}
                placeholder="Section Eyebrow (default translated)"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-cyan-300 outline-none"
              />
              <input
                type="text"
                value={home.testimonialsTitle || ''}
                onChange={(e) => setHome((p) => ({ ...p, testimonialsTitle: e.target.value }))}
                placeholder="Section Heading (default translated)"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="space-y-2.5">
              {(home.testimonials || []).map((item, idx) => (
                <div key={idx} className="rounded-xl bg-[#05070B]/70 border border-white/10 p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400">
                    <span>TESTIMONIAL #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setHome((p) => ({
                          ...p,
                          testimonials: (p.testimonials || []).filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={item.quote || ''}
                    onChange={(e) =>
                      setHome((p) => ({
                        ...p,
                        testimonials: (p.testimonials || []).map((x, i) => (i === idx ? { ...x, quote: e.target.value } : x)),
                      }))
                    }
                    className="w-full bg-[#070B14] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none"
                  />
                  <div className="grid sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={item.author || ''}
                      onChange={(e) =>
                        setHome((p) => ({
                          ...p,
                          testimonials: (p.testimonials || []).map((x, i) => (i === idx ? { ...x, author: e.target.value } : x)),
                        }))
                      }
                      placeholder="Author Name"
                      className="bg-[#070B14] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
                    />
                    <input
                      type="text"
                      value={item.role || ''}
                      onChange={(e) =>
                        setHome((p) => ({
                          ...p,
                          testimonials: (p.testimonials || []).map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)),
                        }))
                      }
                      placeholder="Role & Company"
                      className="bg-[#070B14] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-cyan-300 outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
            <h2 className="font-display text-base font-bold text-white">4. Global Footer CTA &amp; Copyright</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={settings.footerCtaHeading || ''}
                onChange={(e) => setSettings((p) => ({ ...p, footerCtaHeading: e.target.value }))}
                placeholder="Footer Heading"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none"
              />
              <input
                type="text"
                value={settings.footerCtaSub || ''}
                onChange={(e) => setSettings((p) => ({ ...p, footerCtaSub: e.target.value }))}
                placeholder="Footer Subtext"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none"
              />
            </div>
            <input
              type="text"
              value={settings.footerCopyright || ''}
              onChange={(e) => setSettings((p) => ({ ...p, footerCopyright: e.target.value }))}
              placeholder="Custom Footer Copyright line (optional)"
              className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 outline-none"
            />
          </div>
        </div>
      )}

      {/* 1B. ABOUT PAGE (Full Page Editor) */}
      {subTab === 'about' && (
        <div className="space-y-5">
          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">About Page (Live URL: /about)</h2>
                <p className="text-xs text-slate-400">Edit Hero, Stats, Mission, Journey Timeline, Decision DNA, Philosophy &amp; Team.</p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveSection('about', about, 'About Page')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer shrink-0"
              >
                <Save className="w-3.5 h-3.5" /> Save About Page
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Top Eyebrow Label</label>
                <input
                  type="text"
                  value={about.eyebrow || ''}
                  onChange={(e) => setAbout((p) => ({ ...p, eyebrow: e.target.value }))}
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-cyan-300 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">About Headline (H1)</label>
                <input
                  type="text"
                  value={about.headline || ''}
                  onChange={(e) => setAbout((p) => ({ ...p, headline: e.target.value }))}
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">Founder Bio Paragraph (leave blank for default)</label>
              <textarea
                rows={3}
                value={about.bio || ''}
                onChange={(e) => setAbout((p) => ({ ...p, bio: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
              {(about.stats || []).map((st, idx) => (
                <div key={idx} className="rounded-xl bg-[#05070B]/70 border border-white/10 p-2.5 space-y-1.5">
                  <input
                    type="text"
                    value={st.val || ''}
                    onChange={(e) =>
                      setAbout((p) => ({
                        ...p,
                        stats: (p.stats || []).map((x, i) => (i === idx ? { ...x, val: e.target.value } : x)),
                      }))
                    }
                    className="w-full bg-[#070B14] border border-white/15 rounded-lg px-2.5 py-1 text-xs font-bold text-cyan-300 outline-none"
                  />
                  <input
                    type="text"
                    value={st.label || ''}
                    onChange={(e) =>
                      setAbout((p) => ({
                        ...p,
                        stats: (p.stats || []).map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)),
                      }))
                    }
                    className="w-full bg-[#070B14] border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-slate-300 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
            <h3 className="font-display text-base font-bold text-white">Mission &amp; Philosophy</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={about.missionEyebrow || ''}
                onChange={(e) => setAbout((p) => ({ ...p, missionEyebrow: e.target.value }))}
                placeholder="Mission Eyebrow"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-cyan-300 outline-none"
              />
              <input
                type="text"
                value={about.missionHeading || ''}
                onChange={(e) => setAbout((p) => ({ ...p, missionHeading: e.target.value }))}
                placeholder="Mission Heading"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <textarea
              rows={2}
              value={about.missionPara1 || ''}
              onChange={(e) => setAbout((p) => ({ ...p, missionPara1: e.target.value }))}
              placeholder="Mission paragraph 1..."
              className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
            />
            <textarea
              rows={2}
              value={about.missionPara2 || ''}
              onChange={(e) => setAbout((p) => ({ ...p, missionPara2: e.target.value }))}
              placeholder="Mission paragraph 2..."
              className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none"
            />
            <textarea
              rows={2}
              value={about.philosophy || ''}
              onChange={(e) => setAbout((p) => ({ ...p, philosophy: e.target.value }))}
              placeholder="Digital Philosophy Quote..."
              className="w-full bg-[#05070B] border border-cyan-500/25 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">Journey Milestones ({(about.journey || []).length})</h3>
              <button
                type="button"
                onClick={() =>
                  setAbout((p) => ({
                    ...p,
                    journey: [
                      ...(p.journey || []),
                      { year: '2027', title: 'New Milestone', desc: '', lesson: 'Lesson: ' },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Milestone
              </button>
            </div>
            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {(about.journey || []).map((j, idx) => (
                <div key={idx} className="rounded-xl bg-[#05070B]/70 border border-white/10 p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={j.year || ''}
                      onChange={(e) =>
                        setAbout((p) => ({
                          ...p,
                          journey: (p.journey || []).map((x, i) => (i === idx ? { ...x, year: e.target.value } : x)),
                        }))
                      }
                      className="w-20 bg-[#070B14] border border-white/15 rounded-lg px-2.5 py-1 text-xs font-mono text-cyan-300 outline-none"
                    />
                    <input
                      type="text"
                      value={j.title || ''}
                      onChange={(e) =>
                        setAbout((p) => ({
                          ...p,
                          journey: (p.journey || []).map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)),
                        }))
                      }
                      className="flex-1 bg-[#070B14] border border-white/15 rounded-lg px-2.5 py-1 text-xs font-semibold text-white outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setAbout((p) => ({
                          ...p,
                          journey: (p.journey || []).filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={j.desc || ''}
                    onChange={(e) =>
                      setAbout((p) => ({
                        ...p,
                        journey: (p.journey || []).map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)),
                      }))
                    }
                    placeholder="Description..."
                    className="w-full bg-[#070B14] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-300 outline-none"
                  />
                  <input
                    type="text"
                    value={j.lesson || ''}
                    onChange={(e) =>
                      setAbout((p) => ({
                        ...p,
                        journey: (p.journey || []).map((x, i) => (i === idx ? { ...x, lesson: e.target.value } : x)),
                      }))
                    }
                    placeholder="Lesson..."
                    className="w-full bg-[#070B14] border border-white/10 rounded-lg px-2.5 py-1 text-[11px] font-mono text-cyan-300/90 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-3">
            <h3 className="font-display text-base font-bold text-white">Team &amp; Collaborators</h3>
            {(about.teamRoles || []).map((tm, idx) => (
              <div key={idx} className="grid sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={tm.role || ''}
                  onChange={(e) =>
                    setAbout((p) => ({
                      ...p,
                      teamRoles: (p.teamRoles || []).map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)),
                    }))
                  }
                  className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs font-semibold text-white outline-none"
                />
                <input
                  type="text"
                  value={tm.focus || ''}
                  onChange={(e) =>
                    setAbout((p) => ({
                      ...p,
                      teamRoles: (p.teamRoles || []).map((x, i) => (i === idx ? { ...x, focus: e.target.value } : x)),
                    }))
                  }
                  className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 1D. EXPERTISE & SERVICES PAGE (Full Editor) */}
      {subTab === 'expertise' && (
        <div className="space-y-5">
          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Expertise &amp; Services (Live URL: /expertise)
                </h2>
                <p className="text-xs text-slate-400">Edit page header, stats, and all 4 core capability pillars.</p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveSection('expertise', expertise, 'Expertise Page')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer shrink-0"
              >
                <Save className="w-3.5 h-3.5" /> Save Expertise Page
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={expertise.eyebrow || ''}
                onChange={(e) => setExpertise((p) => ({ ...p, eyebrow: e.target.value }))}
                placeholder="Eyebrow"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-cyan-300 outline-none"
              />
              <input
                type="text"
                value={expertise.headline || ''}
                onChange={(e) => setExpertise((p) => ({ ...p, headline: e.target.value }))}
                placeholder="Headline (H1)"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <textarea
              rows={2}
              value={expertise.subheadline || ''}
              onChange={(e) => setExpertise((p) => ({ ...p, subheadline: e.target.value }))}
              className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">Service Pillars</h3>
              <button
                type="button"
                onClick={() =>
                  setExpertise((p) => ({
                    ...p,
                    pillars: [
                      ...(p.pillars || []),
                      {
                        num: String((p.pillars || []).length + 1).padStart(2, '0'),
                        title: 'New Service Pillar',
                        metric: 'Fast Delivery',
                        img: COVER_PRESETS[0].url,
                        desc: '',
                        deliverables: ['Custom Deliverable'],
                        tools: ['n8n', 'React'],
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Pillar
              </button>
            </div>
            {(expertise.pillars || []).map((pl, idx) => (
              <div key={idx} className="glass-card rounded-2xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-cyan-400">PILLAR #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setExpertise((p) => ({
                        ...p,
                        pillars: (p.pillars || []).filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={pl.title || ''}
                    onChange={(e) =>
                      setExpertise((p) => ({
                        ...p,
                        pillars: (p.pillars || []).map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)),
                      }))
                    }
                    placeholder="Pillar Title"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs font-semibold text-white outline-none"
                  />
                  <input
                    type="text"
                    value={pl.metric || ''}
                    onChange={(e) =>
                      setExpertise((p) => ({
                        ...p,
                        pillars: (p.pillars || []).map((x, i) => (i === idx ? { ...x, metric: e.target.value } : x)),
                      }))
                    }
                    placeholder="Metric (e.g., 140+ hrs/mo saved)"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-emerald-300 outline-none"
                  />
                  <input
                    type="text"
                    value={pl.img || ''}
                    onChange={(e) =>
                      setExpertise((p) => ({
                        ...p,
                        pillars: (p.pillars || []).map((x, i) => (i === idx ? { ...x, img: e.target.value } : x)),
                      }))
                    }
                    placeholder="Image URL"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={pl.desc || ''}
                  onChange={(e) =>
                    setExpertise((p) => ({
                      ...p,
                      pillars: (p.pillars || []).map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)),
                    }))
                  }
                  placeholder="Pillar description..."
                  className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                />
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <textarea
                    rows={3}
                    value={(pl.deliverables || []).join('\n')}
                    onChange={(e) =>
                      setExpertise((p) => ({
                        ...p,
                        pillars: (p.pillars || []).map((x, i) =>
                          i === idx ? { ...x, deliverables: e.target.value.split('\n') } : x
                        ),
                      }))
                    }
                    placeholder="Deliverables (one per line)..."
                    className="bg-[#05070B] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                  />
                  <textarea
                    rows={3}
                    value={(pl.tools || []).join(', ')}
                    onChange={(e) =>
                      setExpertise((p) => ({
                        ...p,
                        pillars: (p.pillars || []).map((x, i) =>
                          i === idx
                            ? { ...x, tools: e.target.value.split(',').map((t) => t.trim()) }
                            : x
                        ),
                      }))
                    }
                    placeholder="Tools (comma-separated)..."
                    className="bg-[#05070B] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-cyan-200 outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 1C. CONTACT PAGE */}
      {subTab === 'contact' && (
        <div className="glass-card rounded-3xl p-5 sm:p-7 border border-white/10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Contact Page (Live URL: /contact)</h2>
              <p className="text-xs text-slate-400">Edits the Strategy Call heading, subtitle, and office details.</p>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveSection('contact', contact, 'Contact Page')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer shrink-0"
            >
              <Save className="w-3.5 h-3.5" /> Save Contact Page
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Top Label</label>
              <input
                type="text"
                value={contact.eyebrow || ''}
                onChange={(e) => setContact((p) => ({ ...p, eyebrow: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3.5 py-2 text-sm text-cyan-300 outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Heading (H1)</label>
              <input
                type="text"
                value={contact.heading || ''}
                onChange={(e) => setContact((p) => ({ ...p, heading: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Location Line</label>
              <input
                type="text"
                value={contact.location || ''}
                onChange={(e) => setContact((p) => ({ ...p, location: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Response Time Note</label>
              <input
                type="text"
                value={contact.responseNote || ''}
                onChange={(e) => setContact((p) => ({ ...p, responseNote: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white outline-none"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-slate-300">Subheading</label>
            <textarea
              rows={2}
              value={contact.subheading || ''}
              onChange={(e) => setContact((p) => ({ ...p, subheading: e.target.value }))}
              className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3.5 py-2 text-sm text-slate-200 outline-none"
            />
          </div>
        </div>
      )}

      {/* 2. VENTURES */}
      {subTab === 'ventures' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Home Ventures Cards</h2>
              <p className="text-xs text-slate-400">Add, edit, or remove venture cards shown on the Home page.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setVentures((p) => [
                    ...p,
                    { name: 'New Venture', role: 'Founder', badge: 'New', tagline: '', metric: '', url: '/' },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Venture
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveSection('ventures', ventures, 'Ventures')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save Ventures
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {ventures.map((v, idx) => (
              <div key={idx} className="glass-card rounded-2xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-cyan-400">VENTURE #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => setVentures((p) => p.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={v.name || ''}
                    onChange={(e) =>
                      setVentures((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                    }
                    placeholder="Venture Name"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                  <input
                    type="text"
                    value={v.badge || ''}
                    onChange={(e) =>
                      setVentures((p) => p.map((x, i) => (i === idx ? { ...x, badge: e.target.value } : x)))
                    }
                    placeholder="Badge"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-cyan-300 outline-none"
                  />
                  <input
                    type="text"
                    value={v.role || ''}
                    onChange={(e) =>
                      setVentures((p) => p.map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)))
                    }
                    placeholder="Role"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                  <input
                    type="text"
                    value={v.metric || ''}
                    onChange={(e) =>
                      setVentures((p) => p.map((x, i) => (i === idx ? { ...x, metric: e.target.value } : x)))
                    }
                    placeholder="Metric (e.g., 40+ Clients)"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={v.url || ''}
                  onChange={(e) =>
                    setVentures((p) => p.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)))
                  }
                  placeholder="Link URL (https://... or /portfolio)"
                  className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 outline-none"
                />
                <textarea
                  rows={2}
                  value={v.tagline || ''}
                  onChange={(e) =>
                    setVentures((p) => p.map((x, i) => (i === idx ? { ...x, tagline: e.target.value } : x)))
                  }
                  placeholder="Short description..."
                  className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. PORTFOLIO PAGE (Header, Stats & Case Studies) */}
      {subTab === 'caseStudies' && (
        <div className="space-y-5">
          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">Portfolio Page (Live URL: /portfolio)</h2>
                <p className="text-xs text-slate-400">Edit page header, impact strip &amp; all client case studies.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCaseStudies((p) => [
                      {
                        title: 'New Case Study',
                        client: 'Global Client',
                        category: 'AI Agents + n8n',
                        metric: '+3x ROI',
                        description: 'Describe the problem solved and measurable results achieved.',
                        image: COVER_PRESETS[2].url,
                      },
                      ...p,
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Case Study
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    handleSaveMultiple(
                      [
                        ['portfolioMeta', portfolioMeta],
                        ['caseStudies', caseStudies],
                      ],
                      'Portfolio Page'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Portfolio
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={portfolioMeta.eyebrow || ''}
                onChange={(e) => setPortfolioMeta((p) => ({ ...p, eyebrow: e.target.value }))}
                placeholder="Portfolio Eyebrow"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-cyan-300 outline-none"
              />
              <input
                type="text"
                value={portfolioMeta.headline || ''}
                onChange={(e) => setPortfolioMeta((p) => ({ ...p, headline: e.target.value }))}
                placeholder="Portfolio Headline (H1)"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <input
              type="text"
              value={portfolioMeta.subheadline || ''}
              onChange={(e) => setPortfolioMeta((p) => ({ ...p, subheadline: e.target.value }))}
              placeholder="Portfolio Subheadline..."
              className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none"
            />
          </div>

          <div className="space-y-3">
            {caseStudies.map((cs, idx) => (
              <div key={idx} className="glass-card rounded-2xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-cyan-400">CASE STUDY #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => setCaseStudies((p) => p.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={cs.title || ''}
                    onChange={(e) =>
                      setCaseStudies((p) => p.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
                    }
                    placeholder="Project Title"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                  <input
                    type="text"
                    value={cs.client || ''}
                    onChange={(e) =>
                      setCaseStudies((p) => p.map((x, i) => (i === idx ? { ...x, client: e.target.value } : x)))
                    }
                    placeholder="Client (e.g., US B2B SaaS)"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none"
                  />
                  <input
                    type="text"
                    value={cs.category || ''}
                    onChange={(e) =>
                      setCaseStudies((p) => p.map((x, i) => (i === idx ? { ...x, category: e.target.value } : x)))
                    }
                    placeholder="Category"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-cyan-300 outline-none"
                  />
                  <input
                    type="text"
                    value={cs.metric ?? cs.impact ?? ''}
                    onChange={(e) =>
                      setCaseStudies((p) => p.map((x, i) => (i === idx ? { ...x, metric: e.target.value } : x)))
                    }
                    placeholder="Impact Metric (e.g., 4.1x ROAS)"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-emerald-300 outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={cs.description ?? cs.summary ?? ''}
                  onChange={(e) =>
                    setCaseStudies((p) => p.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))
                  }
                  placeholder="Project description shown on /portfolio..."
                  className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                />
                <input
                  type="text"
                  value={cs.image || ''}
                  onChange={(e) =>
                    setCaseStudies((p) => p.map((x, i) => (i === idx ? { ...x, image: e.target.value } : x)))
                  }
                  placeholder="Cover Image URL (optional — leave blank for auto image)"
                  className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. AI LAB PAGE (Header + Prototypes) */}
      {subTab === 'aiLab' && (
        <div className="space-y-5">
          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">AI Lab Page (Live URL: /ai-lab)</h2>
                <p className="text-xs text-slate-400">Edit page headline, prototypes &amp; bottom CTA.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setAiLabItems((p) => [
                      ...p,
                      { name: 'New AI Prototype', status: 'Live Prototype', desc: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Demo
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    handleSaveMultiple(
                      [
                        ['aiLabMeta', aiLabMeta],
                        ['aiLabItems', aiLabItems],
                      ],
                      'AI Lab Page'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save AI Lab
                </button>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={aiLabMeta.eyebrow || ''}
                onChange={(e) => setAiLabMeta((p) => ({ ...p, eyebrow: e.target.value }))}
                placeholder="AI Lab Eyebrow"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-cyan-300 outline-none"
              />
              <input
                type="text"
                value={aiLabMeta.headline || ''}
                onChange={(e) => setAiLabMeta((p) => ({ ...p, headline: e.target.value }))}
                placeholder="AI Lab Headline (H1)"
                className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <input
              type="text"
              value={aiLabMeta.subheadline || ''}
              onChange={(e) => setAiLabMeta((p) => ({ ...p, subheadline: e.target.value }))}
              placeholder="AI Lab Subheadline..."
              className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {aiLabItems.map((item, idx) => (
              <div key={idx} className="glass-card rounded-2xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-cyan-400">DEMO #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => setAiLabItems((p) => p.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={item.name ?? item.title ?? ''}
                    onChange={(e) =>
                      setAiLabItems((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                    }
                    placeholder="Demo Title"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                  <input
                    type="text"
                    value={item.status || ''}
                    onChange={(e) =>
                      setAiLabItems((p) => p.map((x, i) => (i === idx ? { ...x, status: e.target.value } : x)))
                    }
                    placeholder="Status (e.g., Live Prototype)"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-cyan-300 outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={item.desc || ''}
                  onChange={(e) =>
                    setAiLabItems((p) => p.map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)))
                  }
                  placeholder="Demo description..."
                  className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

          </div>

          {showLivePreview && (
            <aside className="lg:col-span-5 lg:sticky lg:top-20 min-w-0">
              <CmsPagePreview
                subTab={subTab}
                founder={founder}
                home={home}
                about={about}
                expertise={expertise}
                ventures={ventures}
                portfolioMeta={portfolioMeta}
                caseStudies={caseStudies}
                aiLabMeta={aiLabMeta}
                aiLabItems={aiLabItems}
                contact={contact}
                settings={settings}
                customPage={activeCustomPg}
              />
            </aside>
          )}
        </div>
      )}

      {/* 4B. GLOBAL SEO & OG TAGS MANAGER */}
      {subTab === 'seo' && (() => {
        const seoRoutes = [
          { path: '/', label: 'Home (/)' },
          { path: '/about', label: 'About (/about)' },
          { path: '/expertise', label: 'Expertise (/expertise)' },
          { path: '/portfolio', label: 'Portfolio (/portfolio)' },
          { path: '/ai-lab', label: 'AI Lab (/ai-lab)' },
          { path: '/use-cases', label: 'Use Cases (/use-cases)' },
          { path: '/business-ai', label: 'Business AI (/business-ai)' },
          { path: '/blog', label: 'Blog (/blog)' },
          { path: '/ai-map', label: 'Growth Plan (/ai-map)' },
          { path: '/tools/seo-checker', label: 'SEO Tool' },
          { path: '/tools/accessibility-checker', label: 'A11y Tool' },
          { path: '/tools/who-hosts-my-website', label: 'Host Tool' },
          { path: '/contact', label: 'Contact (/contact)' },
        ];
        const currentSeo = seoMap[activeSeoRoute] || {
          title: '',
          description: '',
          keywords: '',
          ogImage: '',
          robots: 'index, follow',
        };
        const updateSeoField = (field, val) =>
          setSeoMap((prev) => ({
            ...prev,
            [activeSeoRoute]: { ...(prev[activeSeoRoute] || {}), [field]: val },
          }));
        const titleLen = (currentSeo.title || '').length;
        const descLen = (currentSeo.description || '').length;

        return (
          <div className="glass-card rounded-3xl p-5 sm:p-7 border border-cyan-500/20 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Global SEO, Schema &amp; Social Share (OG) Manager
                </h2>
                <p className="text-xs text-slate-400">
                  Control Meta Title, Description, Keywords, Robots Indexing, Canonical URLs &amp; OG Thumbnail per page.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="/api/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs font-mono text-cyan-300"
                >
                  Sitemap XML ↗
                </a>
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs font-mono text-slate-300"
                >
                  Robots.txt ↗
                </a>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSection('seo', seoMap, 'SEO & OG Settings')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer shrink-0"
                >
                  <Save className="w-3.5 h-3.5" /> Save All SEO
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {seoRoutes.map((rt) => (
                <button
                  key={rt.path}
                  type="button"
                  onClick={() => setActiveSeoRoute(rt.path)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono cursor-pointer ${
                    activeSeoRoute === rt.path
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                      : 'bg-white/[0.04] text-slate-400 border border-white/10 hover:text-white'
                  }`}
                >
                  {rt.label}
                </button>
              ))}
            </div>

            <div className="grid lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="text-slate-300">Meta Title ({activeSeoRoute})</label>
                    <span className={`font-mono text-[10px] ${titleLen > 65 ? 'text-amber-300' : 'text-cyan-400'}`}>
                      {titleLen}/60 chars
                    </span>
                  </div>
                  <input
                    type="text"
                    value={currentSeo.title || ''}
                    onChange={(e) => updateSeoField('title', e.target.value)}
                    placeholder="Page Title shown in Google & Browser Tab..."
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="text-slate-300">Meta Description (140–160 chars recommended)</label>
                    <span className={`font-mono text-[10px] ${descLen > 165 ? 'text-amber-300' : 'text-cyan-400'}`}>
                      {descLen}/160 chars
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={currentSeo.description || ''}
                    onChange={(e) => updateSeoField('description', e.target.value)}
                    placeholder="Short summary shown in Google search results and WhatsApp/LinkedIn share..."
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 outline-none"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">Target Keywords (comma-separated)</label>
                    <input
                      type="text"
                      value={currentSeo.keywords || ''}
                      onChange={(e) => updateSeoField('keywords', e.target.value)}
                      placeholder="AI Agents, n8n, Webflow, Infotive..."
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">Google Indexing (Robots)</label>
                    <select
                      value={currentSeo.robots || 'index, follow'}
                      onChange={(e) => updateSeoField('robots', e.target.value)}
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs font-mono text-cyan-300 outline-none cursor-pointer"
                    >
                      <option value="index, follow">index, follow (Public Search)</option>
                      <option value="noindex, nofollow">noindex, nofollow (Hide from Google)</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300">Social Share Thumbnail URL (og:image)</label>
                  <input
                    type="url"
                    value={currentSeo.ogImage || ''}
                    onChange={(e) => updateSeoField('ogImage', e.target.value)}
                    placeholder="/avinash-gour.jpg or https://... (1200x630 banner)"
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs font-mono text-cyan-300 outline-none"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="rounded-2xl bg-[#05070B]/80 border border-white/10 p-4 space-y-3">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                    Google &amp; Social Preview
                  </div>
                  {currentSeo.ogImage && (
                    <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/10">
                      <img
                        src={currentSeo.ogImage}
                        alt="OG Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="text-xs font-mono text-emerald-400 truncate">
                    https://infotivesolutions.com{activeSeoRoute === '/' ? '' : activeSeoRoute}
                  </div>
                  <div className="text-sm font-semibold text-blue-400 leading-snug">
                    {currentSeo.title || 'Page Title'}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-3">
                    {currentSeo.description || 'Meta description will appear here.'}
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-500/5 border border-emerald-500/20 p-3.5 text-[11px] text-emerald-200/90 space-y-1">
                  <div className="font-mono uppercase tracking-wider text-emerald-400 text-[10px]">
                    Active SEO Infrastructure
                  </div>
                  <p>• Auto Canonical URL &amp; OpenGraph / Twitter Cards</p>
                  <p>• Schema.org JSON-LD: Person, Organization, Service, BlogPosting, FAQPage &amp; Breadcrumbs</p>
                  <p>• Dynamic XML Sitemap includes every published blog &amp; visible page</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 4C. CHATBOT FAQ EDITOR & QUESTION CLICK ANALYTICS */}
      {subTab === 'chatbot' && (
        <div className="space-y-6">
          {/* Question Click Popularity */}
          <div className="glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Most-Clicked Chatbot Questions
                </h2>
                <p className="text-xs text-slate-400">
                  Live click counts from visitors interacting with your AI Twin Chatbot.
                </p>
              </div>
              <button
                type="button"
                onClick={() => fetchChatbotStats(true).then(setChatbotStats)}
                className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-cyan-300 cursor-pointer"
              >
                Refresh Stats
              </button>
            </div>
            {chatbotStats.length === 0 ? (
              <p className="text-xs text-slate-400">
                No chatbot clicks recorded yet. Click any question in the Home Chatbot to see live popularity here.
              </p>
            ) : (
              <div className="space-y-2">
                {chatbotStats.slice(0, 8).map((st) => {
                  const maxClicks = Math.max(1, chatbotStats[0]?.clicks || 1);
                  const w = Math.round((st.clicks / maxClicks) * 100);
                  return (
                    <div key={st.question} className="relative rounded-xl bg-white/[0.03] overflow-hidden px-3.5 py-2 flex items-center justify-between gap-3 text-xs">
                      <div className="absolute inset-y-0 left-0 bg-cyan-500/15 pointer-events-none" style={{ width: `${w}%` }} />
                      <span className="relative z-10 text-slate-200 truncate">{st.question}</span>
                      <span className="relative z-10 font-mono font-bold text-cyan-300 shrink-0">
                        {st.clicks} clicks
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* FAQ Editor */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Chatbot Questions &amp; Answers ({chatbotFaqs.length})
                </h2>
                <p className="text-xs text-slate-400">
                  Add, edit, or delete questions shown in the Home AI Chatbot.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setChatbotFaqs((p) => [{ q: 'New Question?', a: 'Write exact bot reply here.' }, ...p])
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Question
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSection('chatbotFaqs', chatbotFaqs, 'Chatbot FAQs')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Chatbot FAQs
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {chatbotFaqs.map((item, idx) => (
                <div key={idx} className="glass-card rounded-2xl p-4 border border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-cyan-400">FAQ #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => setChatbotFaqs((p) => p.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.q || ''}
                    onChange={(e) =>
                      setChatbotFaqs((p) => p.map((x, i) => (i === idx ? { ...x, q: e.target.value } : x)))
                    }
                    placeholder="Question text..."
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-semibold text-white outline-none"
                  />
                  <textarea
                    rows={2}
                    value={item.a || ''}
                    onChange={(e) =>
                      setChatbotFaqs((p) => p.map((x, i) => (i === idx ? { ...x, a: e.target.value } : x)))
                    }
                    placeholder="Bot reply..."
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. PAGE VISIBILITY */}
      {subTab === 'visibility' && (
        <div className="glass-card rounded-3xl p-5 sm:p-7 border border-white/10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Page Visibility Controls</h2>
              <p className="text-xs text-slate-400">
                Hide or show pages in the site navigation without deleting any code.
              </p>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveSection('settings', settings, 'Page Visibility')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Save Visibility
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SITE_PAGES_LIST.map((pg) => {
              const hidden = (settings.hiddenPages || []).includes(pg.path);
              return (
                <button
                  key={pg.path}
                  type="button"
                  onClick={() => toggleHiddenPage(pg.path)}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                    hidden
                      ? 'bg-rose-500/5 border-rose-500/25 text-slate-400'
                      : 'bg-white/[0.03] border-white/10 text-white hover:border-cyan-400/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{pg.label}</div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">{pg.path}</div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0 ${
                      hidden
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {hidden ? 'Hidden' : 'Visible'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
