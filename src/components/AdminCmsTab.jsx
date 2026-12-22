import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Eye,
  EyeOff,
  FlaskConical,
  Globe,
  Layers,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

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
  const { siteContent, saveSiteContentSection, resetAllSiteContent } = useSiteContent();
  const [subTab, setSubTab] = useState('founder');
  const [saving, setSaving] = useState(false);

  const [founder, setFounder] = useState(siteContent.founder);
  const [ventures, setVentures] = useState(siteContent.ventures);
  const [caseStudies, setCaseStudies] = useState(siteContent.caseStudies);
  const [aiLabItems, setAiLabItems] = useState(siteContent.aiLabItems);
  const [settings, setSettings] = useState(siteContent.settings);

  useEffect(() => {
    setFounder(siteContent.founder);
    setVentures(siteContent.ventures);
    setCaseStudies(siteContent.caseStudies);
    setAiLabItems(siteContent.aiLabItems);
    setSettings(siteContent.settings);
  }, [siteContent]);

  const handleSaveSection = async (key, data, label) => {
    setSaving(true);
    const res = await saveSiteContentSection(key, data);
    setSaving(false);
    if (res.ok) showNotice('success', `${label} saved & updated across the live site!`);
    else showNotice('error', res.error || `Failed to save ${label}.`);
  };

  const handleResetAll = async () => {
    setSaving(true);
    await resetAllSiteContent();
    setSaving(false);
    showNotice('success', 'All website sections restored to default.');
  };

  const toggleHiddenPage = (pagePath) => {
    const current = settings.hiddenPages || [];
    const next = current.includes(pagePath)
      ? current.filter((p) => p !== pagePath)
      : [...current, pagePath];
    setSettings((prev) => ({ ...prev, hiddenPages: next }));
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation + Reset */}
      <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1 sm:pb-0">
          {[
            { id: 'founder', label: 'Global & Branding', icon: User },
            { id: 'ventures', label: 'Ventures', icon: Layers },
            { id: 'caseStudies', label: 'Case Studies', icon: Briefcase },
            { id: 'aiLab', label: 'AI Lab Demos', icon: FlaskConical },
            { id: 'visibility', label: 'Page Visibility', icon: Globe },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  subTab === t.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                    : 'bg-white/[0.04] text-slate-400 border border-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleResetAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-amber-400/40 text-xs text-slate-300 hover:text-amber-200 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All to Default
        </button>
      </div>

      {/* 1. GLOBAL & BRANDING */}
      {subTab === 'founder' && (
        <div className="glass-card rounded-3xl p-5 sm:p-7 border border-white/10 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Global Branding &amp; Founder Identity
              </h2>
              <p className="text-xs text-slate-400">
                Updates Hero badge, photo, name, title, and Footer description site-wide.
              </p>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveSection('founder', founder, 'Global Branding')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              Save Branding
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Founder Name</label>
              <input
                type="text"
                value={founder.name || ''}
                onChange={(e) => setFounder((p) => ({ ...p, name: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Title / Role</label>
              <input
                type="text"
                value={founder.title || ''}
                onChange={(e) => setFounder((p) => ({ ...p, title: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Founder Photo Path / URL</label>
              <input
                type="text"
                value={founder.image || ''}
                onChange={(e) => setFounder((p) => ({ ...p, image: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Contact Email</label>
              <input
                type="email"
                value={founder.email || ''}
                onChange={(e) => setFounder((p) => ({ ...p, email: e.target.value }))}
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-300">Brand Tagline (shown in Footer &amp; About)</label>
            <textarea
              rows={2}
              value={founder.tagline || ''}
              onChange={(e) => setFounder((p) => ({ ...p, tagline: e.target.value }))}
              className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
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

      {/* 3. PORTFOLIO CASE STUDIES */}
      {subTab === 'caseStudies' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Portfolio Case Studies</h2>
              <p className="text-xs text-slate-400">Add, edit, or delete projects displayed on /portfolio.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setCaseStudies((p) => [
                    ...p,
                    {
                      title: 'New Case Study',
                      category: 'AI Agents & Automation',
                      impact: '+3x ROI',
                      summary: '',
                      stack: ['AI Agents', 'n8n'],
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Case Study
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveSection('caseStudies', caseStudies, 'Portfolio Case Studies')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save Case Studies
              </button>
            </div>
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
                <div className="grid sm:grid-cols-3 gap-2.5">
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
                    value={cs.category || ''}
                    onChange={(e) =>
                      setCaseStudies((p) => p.map((x, i) => (i === idx ? { ...x, category: e.target.value } : x)))
                    }
                    placeholder="Category"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-cyan-300 outline-none"
                  />
                  <input
                    type="text"
                    value={cs.impact || ''}
                    onChange={(e) =>
                      setCaseStudies((p) => p.map((x, i) => (i === idx ? { ...x, impact: e.target.value } : x)))
                    }
                    placeholder="Impact Metric"
                    className="bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-emerald-300 outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={cs.summary || ''}
                  onChange={(e) =>
                    setCaseStudies((p) => p.map((x, i) => (i === idx ? { ...x, summary: e.target.value } : x)))
                  }
                  placeholder="Project summary..."
                  className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                />
                <input
                  type="text"
                  value={Array.isArray(cs.stack) ? cs.stack.join(', ') : cs.stack || ''}
                  onChange={(e) =>
                    setCaseStudies((p) =>
                      p.map((x, i) =>
                        i === idx
                          ? { ...x, stack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) }
                          : x
                      )
                    )
                  }
                  placeholder="Tech stack (comma separated: n8n, OpenAI, Webflow)"
                  className="w-full bg-[#05070B] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. AI LAB DEMOS */}
      {subTab === 'aiLab' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">AI Lab Prototypes</h2>
              <p className="text-xs text-slate-400">Manage interactive demos shown on /ai-lab.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setAiLabItems((p) => [
                    ...p,
                    { title: 'New AI Prototype', status: 'Live Prototype', desc: '' },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/15 text-xs text-cyan-300 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Demo
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveSection('aiLabItems', aiLabItems, 'AI Lab Demos')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save AI Lab
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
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
                    value={item.title || ''}
                    onChange={(e) =>
                      setAiLabItems((p) => p.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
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
