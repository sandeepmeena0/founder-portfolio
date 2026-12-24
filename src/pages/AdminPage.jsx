import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CalendarClock,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  History,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  Link2,
  List,
  Lock,
  LogOut,
  Mail,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  UserPlus,
  Wand2,
  X,
} from 'lucide-react';
import {
  AdminDashboardOverview,
  AdminAnalyticsWorkspace,
} from '../components/AdminAnalyticsTab';
import { AdminLeadsTab } from '../components/AdminLeadsTab';
import { AdminCmsTab } from '../components/AdminCmsTab';
import { AdminSeoConsoleTab } from '../components/AdminSeoConsoleTab';
import { AdminMediaTab, AdminActivityTab } from '../components/AdminEnterpriseTab';
import { AdminBlogDocumentEditor } from '../components/AdminBlogDocumentEditor';
import {
  blogStructureToHtml,
  extractAutoKeywords,
  htmlToBlogStructure,
  stripHtmlText,
} from '../utils/blogHtml';
import { fetchAdminLeads } from '../utils/tracker';
import {
  BLOG_CATEGORIES,
  COVER_PRESETS,
  INTERNAL_SITE_PAGES,
  adminLogin,
  changeMyPassword,
  compressImageFile,
  createTeamUser,
  deleteBlogPost,
  deleteTeamUser,
  detectBlogCategory,
  estimateReadTime,
  fetchAllBlogsAdmin,
  fetchTeamUsers,
  formatBlogDate,
  getStoredToken,
  optimizeImageUrl,
  parseRawBlogContent,
  saveBlogPost,
  setStoredToken,
  slugify,
  stripTagsPreserveLinks,
  toggleBlogStatus,
  updateMyEmail,
  verifyAdminSession,
} from '../data/blogData';
import { BlogCover, BlogDetailTemplate } from './BlogPages';

const emptySection = () => ({
  heading: '',
  body: '',
  subSections: [],
  tableTitle: '',
  tableText: '',
  bulletText: '',
  quote: '',
  image: '',
  imageAlt: '',
  imageCaption: '',
  extraImages: [],
  relatedLink: { label: '', url: '' },
  callout: '',
  code: '',
  metricsText: '',
});

const createEmptyForm = () => ({
  title: '',
  slug: '',
  slugManuallyEdited: false,
  category: 'AI & Automation',
  excerpt: '',
  quickAnswer: '',
  introduction: '',
  bodyHtml: '',
  coverImage: COVER_PRESETS[0].url,
  coverAlt: '',
  author: 'Avinash Gour',
  authorRole: 'Founder & CEO, Infotive Solutions',
  authorBio: '',
  readTime: '',
  readTimeOverride: '',
  tags: '',
  autoKeywords: true,
  metaKeywordsText: '',
  canonicalUrl: '',
  updatedAtLabel: '',
  featured: false,
  status: 'draft',
  scheduledFor: '',
  publishedAt: formatBlogDate(),
  keyTakeaways: [''],
  sections: [emptySection()],
  faqs: [],
  internalLinks: [],
  conclusion: '',
  sources: '',
  seoTitle: '',
  seoDescription: '',
  customSchemaJson: '',
  ctaHeading: '',
  ctaText: '',
  ctaButtonLabel: '',
  ctaButtonUrl: '',
});

const blogToForm = (blog) => ({
  title: blog.title || '',
  slug: blog.slug || '',
  slugManuallyEdited: Boolean(blog.slug),
  category: blog.category || 'AI & Automation',
  excerpt: blog.excerpt || '',
  quickAnswer: blog.quickAnswer || '',
  introduction: blog.introduction || '',
  bodyHtml: blogStructureToHtml(blog),
  coverImage: blog.coverImage || '',
  coverAlt: blog.coverAlt || '',
  author: blog.author || 'Avinash Gour',
  authorRole: blog.authorRole || 'Founder & CEO, Infotive Solutions',
  authorBio: blog.authorBio || '',
  readTime: blog.readTime || '',
  readTimeOverride: blog.readTime ? String(blog.readTime).replace(/[^0-9]/g, '') : '',
  tags: Array.isArray(blog.tags) ? blog.tags.join(', ') : blog.tags || '',
  autoKeywords: blog.autoKeywords !== undefined ? Boolean(blog.autoKeywords) : false,
  metaKeywordsText: Array.isArray(blog.metaKeywords) ? blog.metaKeywords.join('\n') : '',
  canonicalUrl: blog.canonicalUrl || '',
  updatedAtLabel: blog.updatedAtLabel || '',
  featured: Boolean(blog.featured),
  status:
    blog.status === 'draft'
      ? 'draft'
      : blog.status === 'scheduled'
      ? 'scheduled'
      : 'published',
  scheduledFor: blog.scheduledFor
    ? new Date(blog.scheduledFor).toISOString().slice(0, 16)
    : '',
  publishedAt: blog.publishedAt || formatBlogDate(),
  keyTakeaways:
    Array.isArray(blog.keyTakeaways) && blog.keyTakeaways.length > 0
      ? blog.keyTakeaways
      : [''],
  sections:
    Array.isArray(blog.sections) && blog.sections.length > 0
      ? blog.sections.map((s) => {
          const tblHeaders = s.table?.headers || [];
          const tblRows = s.table?.rows || [];
          const tableLines = [
            ...(tblHeaders.length > 0 ? [tblHeaders.join(' | ')] : []),
            ...tblRows.map((r) => r.join(' | ')),
          ];
          return {
            heading: s.heading || '',
            body: s.body || '',
            subSections: Array.isArray(s.subSections)
              ? s.subSections.map((sub) => ({
                  heading: sub.heading || '',
                  body: sub.body || '',
                }))
              : [],
            tableTitle: s.table?.title || '',
            tableText: tableLines.join('\n'),
            bulletText: Array.isArray(s.bulletPoints) ? s.bulletPoints.join('\n') : '',
            quote: s.quote || '',
            image: s.image || '',
            imageAlt: s.imageAlt || '',
            imageCaption: s.imageCaption || '',
            extraImages: Array.isArray(s.extraImages)
              ? s.extraImages.map((img) => ({
                  url: img.url || '',
                  alt: img.alt || '',
                  caption: img.caption || '',
                }))
              : [],
            relatedLink: {
              label: s.relatedLink?.label || '',
              url: s.relatedLink?.url || '',
            },
            callout: s.callout || '',
            code: s.code || '',
            metricsText: Array.isArray(s.metrics)
              ? s.metrics.map((m) => `${m.value || ''} | ${m.label || ''}`).join('\n')
              : '',
          };
        })
      : [emptySection()],
  faqs: Array.isArray(blog.faqs) ? blog.faqs.map((f) => ({ q: f.q || '', a: f.a || '' })) : [],
  internalLinks: Array.isArray(blog.internalLinks)
    ? blog.internalLinks.map((l) => ({ label: l.label || '', url: l.url || '' }))
    : [],
  conclusion: blog.conclusion || '',
  sources: Array.isArray(blog.sources) ? blog.sources.join('\n') : blog.sources || '',
  seoTitle: blog.seoTitle || '',
  seoDescription: blog.seoDescription || '',
  customSchemaJson: blog.customSchemaJson || '',
  ctaHeading: blog.ctaHeading || '',
  ctaText: blog.ctaText || '',
  ctaButtonLabel: blog.ctaButtonLabel || '',
  ctaButtonUrl: blog.ctaButtonUrl || '',
});

const cleanMultiline = (val = '') =>
  String(val || '')
    .split(/\n{2,}/)
    .map((p) => stripTagsPreserveLinks(p))
    .filter(Boolean)
    .join('\n\n');

const formToPayload = (form, statusOverride, existingBlogs = []) => {
  const hasBodyHtml = Boolean(form.bodyHtml && stripHtmlText(form.bodyHtml));
  const parsedDoc = hasBodyHtml ? htmlToBlogStructure(form.bodyHtml) : null;

  const sections = parsedDoc
    ? parsedDoc.sections
    : form.sections
    .map((s) => {
      const subSections = (s.subSections || [])
        .map((sub) => ({
          heading: stripTagsPreserveLinks(sub.heading || ''),
          body: cleanMultiline(sub.body || ''),
        }))
        .filter((sub) => sub.heading || sub.body);

      const tableLines = String(s.tableText || '')
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => l.split('|').map((c) => stripTagsPreserveLinks(c)));
      const table =
        tableLines.length >= 2
          ? {
              title: stripTagsPreserveLinks(s.tableTitle || ''),
              headers: tableLines[0],
              rows: tableLines.slice(1),
            }
          : { title: '', headers: [], rows: [] };

      return {
        heading: stripTagsPreserveLinks(s.heading || ''),
        body: cleanMultiline(s.body || ''),
        subSections,
        table,
        quote: stripTagsPreserveLinks(s.quote || ''),
        bulletPoints: String(s.bulletText || '')
          .split('\n')
          .map((line) => stripTagsPreserveLinks(line.replace(/^[-â€¢*]\s*/, '')))
          .filter(Boolean),
        image: (s.image || '').trim(),
        imageAlt: stripTagsPreserveLinks(s.imageAlt || ''),
        imageCaption: stripTagsPreserveLinks(s.imageCaption || ''),
        extraImages: Array.isArray(s.extraImages)
          ? s.extraImages
              .map((img) => ({
                url: String(img?.url || '').trim(),
                alt: stripTagsPreserveLinks(img?.alt || ''),
                caption: stripTagsPreserveLinks(img?.caption || ''),
              }))
              .filter((img) => img.url)
          : [],
        relatedLink: {
          label: stripTagsPreserveLinks(s.relatedLink?.label || ''),
          url: String(s.relatedLink?.url || '').trim(),
        },
        callout: stripTagsPreserveLinks(s.callout || ''),
        code: (s.code || '').trim(),
        metrics: String(s.metricsText || '')
          .split('\n')
          .map((line) => {
            const [val, ...rest] = line.split('|');
            return {
              value: stripTagsPreserveLinks(val || ''),
              label: stripTagsPreserveLinks(rest.join('|')),
            };
          })
          .filter((m) => m.value || m.label),
      };
    })
    .filter(
      (s) =>
        s.heading ||
        s.body ||
        s.subSections.length > 0 ||
        s.table.headers.length > 0 ||
        s.quote ||
        s.bulletPoints.length > 0 ||
        s.image ||
        (s.extraImages && s.extraImages.some((img) => img?.url?.trim())) ||
        (s.relatedLink && s.relatedLink.url) ||
        s.callout ||
        s.code ||
        s.metrics.length > 0
    );

  const faqs = (form.faqs || [])
    .map((f) => ({
      q: stripTagsPreserveLinks(f.q || ''),
      a: stripTagsPreserveLinks(f.a || ''),
    }))
    .filter((f) => f.q && f.a);

  const internalLinks = (form.internalLinks || [])
    .map((l) => ({
      label: stripTagsPreserveLinks(l.label || ''),
      url: String(l.url || '').trim(),
    }))
    .filter((l) => l.label && l.url);

  const keyTakeaways = form.keyTakeaways.map((k) => stripTagsPreserveLinks(k)).filter(Boolean);
  const tags = form.autoKeywords
    ? extractAutoKeywords(form.title, form.bodyHtml, existingBlogs)
    : String(form.tags || '')
        .split(',')
        .map((t) => stripTagsPreserveLinks(t))
        .filter(Boolean);

  const metaKeywords = String(form.metaKeywordsText || '')
    .split('\n')
    .map((k) => stripTagsPreserveLinks(k))
    .filter(Boolean);

  const rawBodyText = stripHtmlText(form.bodyHtml || '');
  const resolvedExcerpt =
    stripTagsPreserveLinks(form.excerpt) ||
    (parsedDoc?.introduction ? parsedDoc.introduction.slice(0, 160).trim() : '') ||
    rawBodyText.slice(0, 160).trim();

  const draft = {
    title: stripTagsPreserveLinks(form.title),
    slug: slugify(form.slug || stripTagsPreserveLinks(form.title)),
    category: form.category,
    excerpt: resolvedExcerpt,
    quickAnswer: cleanMultiline(form.quickAnswer || ''),
    introduction: parsedDoc ? parsedDoc.introduction : cleanMultiline(form.introduction || ''),
    bodyHtml: (form.bodyHtml || '').trim(),
    coverImage: form.coverImage.trim(),
    coverAlt: stripTagsPreserveLinks(form.coverAlt || ''),
    author: stripTagsPreserveLinks(form.author) || 'Avinash Gour',
    authorRole: stripTagsPreserveLinks(form.authorRole) || 'Founder & CEO, Infotive Solutions',
    authorBio: stripTagsPreserveLinks(form.authorBio || ''),
    tags,
    autoKeywords: Boolean(form.autoKeywords),
    metaKeywords,
    canonicalUrl: String(form.canonicalUrl || '').trim(),
    updatedAtLabel: String(form.updatedAtLabel || '').trim(),
    keyTakeaways,
    sections,
    faqs,
    internalLinks,
    conclusion: parsedDoc ? parsedDoc.conclusion : cleanMultiline(form.conclusion || ''),
    sources: String(form.sources || '')
      .split('\n')
      .map((src) => stripTagsPreserveLinks(src))
      .filter(Boolean),
    seoTitle: (form.seoTitle || '').trim(),
    seoDescription: (form.seoDescription || '').trim(),
    customSchemaJson: (form.customSchemaJson || '').trim(),
    ctaHeading: (form.ctaHeading || '').trim(),
    ctaText: (form.ctaText || '').trim(),
    ctaButtonLabel: (form.ctaButtonLabel || '').trim(),
    ctaButtonUrl: (form.ctaButtonUrl || '').trim(),
    featured: Boolean(form.featured),
    status: statusOverride || form.status || 'published',
    scheduledFor:
      (statusOverride || form.status) === 'scheduled' && form.scheduledFor
        ? new Date(form.scheduledFor).toISOString()
        : null,
    publishedAt: form.publishedAt.trim() || formatBlogDate(),
  };

  const overrideMin = Number(form.readTimeOverride);
  draft.readTime =
    Number.isFinite(overrideMin) && overrideMin > 0
      ? `${Math.round(overrideMin)} min read`
      : parsedDoc
      ? `${parsedDoc.readMinutes} min read`
      : form.readTime.trim() || estimateReadTime(draft);
  return draft;
};

export const AdminPage = () => {
  const [authChecking, setAuthChecking] = useState(true);
  const [admin, setAdmin] = useState(null);

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Dashboard state (persisted in URL ?tab= and sessionStorage so refresh stays on the same page)
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const fromUrl = sp.get('tab');
      if (fromUrl) return fromUrl;
      return sessionStorage.getItem('ag_admin_active_tab_v1') || 'dashboard';
    } catch {
      return 'dashboard';
    }
  });
  const [analyticsSubTab, setAnalyticsSubTab] = useState(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const fromUrl = sp.get('sub');
      if (fromUrl) return fromUrl;
      return sessionStorage.getItem('ag_admin_analytics_sub_v1') || 'visitors';
    } catch {
      return 'visitors';
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('ag_admin_active_tab_v1', activeTab);
      sessionStorage.setItem('ag_admin_analytics_sub_v1', analyticsSubTab);
      const url = new URL(window.location.href);
      url.searchParams.set('tab', activeTab);
      if (activeTab === 'analytics') {
        url.searchParams.set('sub', analyticsSubTab);
      } else {
        url.searchParams.delete('sub');
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // ignore
    }
  }, [activeTab, analyticsSubTab]);
  const [historyViewMode, setHistoryViewMode] = useState('cards'); // 'cards' | 'list'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLight, setIsLight] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('light-mode')
      : false
  );
  const [blogs, setBlogs] = useState([]);
  const [newLeadsCount, setNewLeadsCount] = useState(0);
  const [loadingBlogs, setLoadingBlogs] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(createEmptyForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text: string }
  const [openExtras, setOpenExtras] = useState({});
  const [uploadingCover, setUploadingCover] = useState(false);
  const [showAiPaste, setShowAiPaste] = useState(false);
  const [rawAiText, setRawAiText] = useState('');
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [customCategoryMode, setCustomCategoryMode] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [customCategories, setCustomCategories] = useState(() => {
    try {
      const raw = localStorage.getItem('ag_custom_categories_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const allCategories = useMemo(
    () => Array.from(new Set([...BLOG_CATEGORIES, ...customCategories, form.category].filter(Boolean))),
    [customCategories, form.category]
  );

  const handleAddCustomCategory = () => {
    const clean = newCategoryInput.trim();
    if (!clean) return;
    if (!BLOG_CATEGORIES.includes(clean) && !customCategories.includes(clean)) {
      const next = [...customCategories, clean];
      setCustomCategories(next);
      try {
        localStorage.setItem('ag_custom_categories_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
    }
    setCategoryTouched(true);
    setForm((prev) => ({ ...prev, category: clean }));
    setNewCategoryInput('');
    setCustomCategoryMode(false);
    showNotice('success', `Category "${clean}" added & selected!`);
  };

  const handleSmartPaste = () => {
    if (!rawAiText.trim()) {
      showNotice('error', 'Please paste your ChatGPT / Gemini / Claude / HTML blog content first.');
      return;
    }
    const parsed = parseRawBlogContent(rawAiText);
    const nextSections =
      parsed.sections && parsed.sections.length > 0 ? parsed.sections : [emptySection()];
    const nextExtras = {};
    nextSections.forEach((sec, idx) => {
      if (sec.subSections?.length) nextExtras[`${idx}-sub`] = true;
      if (sec.tableText) nextExtras[`${idx}-table`] = true;
      if (sec.bulletText) nextExtras[`${idx}-bullets`] = true;
      if (sec.quote) nextExtras[`${idx}-quote`] = true;
      if (sec.callout) nextExtras[`${idx}-callout`] = true;
      if (sec.code) nextExtras[`${idx}-code`] = true;
    });

    if (
      parsed.categoryExplicit &&
      parsed.category &&
      !BLOG_CATEGORIES.includes(parsed.category) &&
      !customCategories.includes(parsed.category)
    ) {
      const nextCats = [...customCategories, parsed.category];
      setCustomCategories(nextCats);
      try {
        localStorage.setItem('ag_custom_categories_v1', JSON.stringify(nextCats));
      } catch {
        // ignore
      }
    }

    setSlugTouched(Boolean(parsed.slug));
    setForm((prev) => {
      const next = {
        ...prev,
        title: parsed.title || prev.title,
        category: parsed.category || prev.category,
        featured: parsed.featured !== null ? parsed.featured : prev.featured,
        coverImage: parsed.coverImage || prev.coverImage,
        coverAlt: parsed.coverAlt || prev.coverAlt,
        slug: parsed.slug || (parsed.title ? slugify(parsed.title) : prev.slug),
        slugManuallyEdited: Boolean(parsed.slug),
        readTime: parsed.readTime || prev.readTime,
        excerpt: parsed.excerpt || prev.excerpt,
        introduction: parsed.introduction || prev.introduction,
        keyTakeaways: parsed.keyTakeaways || prev.keyTakeaways,
        sections: nextSections,
        faqs: parsed.faqs?.length ? parsed.faqs : prev.faqs,
        conclusion: parsed.conclusion || prev.conclusion,
        tags: parsed.tags || prev.tags,
        ctaHeading: parsed.ctaHeading || prev.ctaHeading,
        ctaText: parsed.ctaText || prev.ctaText,
        internalLinks: parsed.internalLinks?.length ? parsed.internalLinks : prev.internalLinks,
      };
      next.bodyHtml = blogStructureToHtml(next);
      return next;
    });
    setOpenExtras(nextExtras);
    setCategoryTouched(Boolean(parsed.categoryExplicit));
    setCustomCategoryMode(false);
    setShowAiPaste(false);
    setRawAiText('');
    showNotice(
      'success',
      `Auto-filled cleanly: ${nextSections.length} section(s)${
        parsed.faqs?.length ? `, ${parsed.faqs.length} FAQs` : ''
      }${parsed.internalLinks?.length ? `, ${parsed.internalLinks.length} internal link(s)` : ''}${
        parsed.slug ? ', slug' : ''
      }${parsed.coverAlt ? ', image ALT' : ''}!`
    );
  };

  const handleCoverFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const dataUrl = await compressImageFile(file, 1280, 0.85);
      setForm((prev) => ({ ...prev, coverImage: dataUrl }));
      showNotice('success', 'Photo uploaded & optimized!');
    } catch (err) {
      showNotice('error', err.message || 'Could not process image.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const loadSampleExample = () => {
    setSlugTouched(false);
    setForm({
      title: 'How to Save 15 Hours a Week with Simple AI Workflows (2026 Guide)',
      slug: 'save-15-hours-week-simple-ai-workflows',
      category: 'AI & Automation',
      excerpt:
        'A complete step-by-step playbook showing how businesses automate lead replies, CRM entry, and daily follow-ups without hiring extra staff.',
      introduction:
        'Every growing business faces the same bottleneck: inquiries arrive across website forms, WhatsApp, and email, while your team spends hours manually copying details into spreadsheets and CRMs. When prospects wait hours for a reply, warm leads go cold.\n\nIn this guide, you will learn the exact automation architecture we deploy at Infotive Solutionsâ€”including real workflows, a side-by-side manual vs. automated comparison table, common mistakes to avoid, and a practical 14-day launch checklist.',
      coverImage: COVER_PRESETS[1].url,
      author: 'Avinash Gour',
      authorRole: 'Founder & CEO, Infotive Solutions',
      readTime: '',
      tags: 'AI Automation, n8n, Workflows, ROI',
      featured: false,
      status: 'published',
      publishedAt: formatBlogDate(),
      keyTakeaways: [
        'Automate repetitive copy-paste tasks first before complex workflows.',
        'Instant lead reply within 60 seconds dramatically improves call bookings.',
        'Use comparison metrics to measure hours saved and ROI every week.',
      ],
      sections: [
        {
          heading: 'Start with the Tasks You Repeat Every Day',
          body: 'Look at what eats up your teamâ€™s morning: answering the same WhatsApp questions, copying form leads into a sheet, or sending manual reminders.',
          subSections: [
            {
              heading: 'Common Mistakes Businesses Make First',
              body: 'Most teams try to automate complex multi-department approvals on day one. Instead, start with high-frequency lead capture and instant acknowledgment.',
            },
            {
              heading: 'The 3-Step Fix That Works Immediately',
              body: 'Connect your web form webhook to n8n, enrich the lead with AI, and trigger an instant confirmation email + WhatsApp alert to your sales team.',
            },
          ],
          tableTitle: 'Manual Process vs. AI Automation Comparison',
          tableText:
            'Stage | Manual Workflow | Automated AI System\nLead Response Time | 2â€“6 hours | Under 60 seconds\nCRM Data Entry | 15 hrs / week | 0 hrs (100% auto)\nFollow-Up Consistency | Often missed | 24/7 scheduled',
          bulletText:
            'Connect website form to Google Sheet / CRM\nSend instant confirmation message\nAlert your sales team on WhatsApp or Slack',
          quote: 'Automate the boring work so your team can focus on real customers.',
          image: '',
          imageAlt: '',
          imageCaption: '',
          extraImages: [],
          relatedLink: { label: '', url: '' },
          callout: 'Start with a single lead-capture workflow before automating multi-department approvals.',
          code: '',
          metricsText: '15+ hrs | Saved Weekly\n< 60s | Lead Response\n3.2x | Higher Conversion',
        },
        {
          heading: 'Keep a Human Check on High-Value Decisions',
          body: 'Good automation does not mean zero control. Always send alerts when a high-value lead arrives or when a customer asks a custom pricing question.',
          subSections: [],
          tableTitle: '',
          tableText: '',
          bulletText: '',
          quote: '',
          image: '',
          imageAlt: '',
          imageCaption: '',
          extraImages: [],
          relatedLink: { label: '', url: '' },
          callout: '',
          code: '',
          metricsText: '',
        },
      ],
      faqs: [
        {
          q: 'How fast can we launch our first AI workflow?',
          a: 'A focused automation sprint takes 2â€“3 weeks from workflow audit to live production.',
        },
        {
          q: 'Do we need to replace our existing CRM or website?',
          a: 'No. We connect directly to HubSpot, GoHighLevel, Google Sheets, Notion, Webflow, or custom MERN sites.',
        },
      ],
      conclusion:
        'Scaling operations does not require doubling your headcount. By automating repetitive lead triage, CRM syncing, and follow-ups first, your team gains back 15+ hours every week while responding to prospects faster than competitors.',
      seoTitle: '',
      seoDescription: '',
      ctaHeading: '',
      ctaText: '',
    });
    setOpenExtras({ '0-sub': true, '0-table': true, '0-bullets': true, '0-callout': true, '0-metrics': true });
    showNotice('success', 'Complete 8-part sample blog loaded! Edit or click Full Page Preview.');
  };

  // History filter
  const [historySearch, setHistorySearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'published' | 'draft'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Team & Password state
  const [teamUsers, setTeamUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('editor');
  const [creatingUser, setCreatingUser] = useState(false);

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const [newLoginEmail, setNewLoginEmail] = useState('');
  const [newLoginName, setNewLoginName] = useState('');
  const [emailPassConfirm, setEmailPassConfirm] = useState('');
  const [updatingEmail, setUpdatingEmail] = useState(false);

  const handleUpdateEmail = async (e) => {
    e.preventDefault();
    setUpdatingEmail(true);
    const res = await updateMyEmail({
      newEmail: newLoginEmail,
      newName: newLoginName,
      currentPassword: emailPassConfirm,
    });
    setUpdatingEmail(false);
    if (!res.ok) {
      showNotice('error', res.error || 'Failed to update email.');
      return;
    }
    setAdmin(res.admin);
    setNewLoginEmail('');
    setNewLoginName('');
    setEmailPassConfirm('');
    if (isSuperAdmin) loadUsers();
    showNotice('success', `Login email updated to ${res.admin.email}!`);
  };

  const isSuperAdmin = String(admin?.role || '').toLowerCase() === 'admin';

  const loadUsers = async () => {
    setLoadingUsers(true);
    const res = await fetchTeamUsers();
    if (res.ok) setTeamUsers(res.users || []);
    setLoadingUsers(false);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreatingUser(true);
    const res = await createTeamUser({
      name: newUserName,
      email: newUserEmail,
      password: newUserPassword,
      role: newUserRole,
    });
    setCreatingUser(false);
    if (!res.ok) {
      showNotice('error', res.error || 'Could not create user.');
      return;
    }
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('');
    setNewUserRole('editor');
    showNotice('success', `User "${res.user.name}" created! They can now log in and upload blogs.`);
    loadUsers();
  };

  const handleDeleteUser = async (id, name) => {
    const res = await deleteTeamUser(id);
    if (!res.ok) {
      showNotice('error', res.error || 'Could not delete user.');
      return;
    }
    setTeamUsers((prev) => prev.filter((u) => u._id !== id));
    showNotice('success', `Removed user "${name}".`);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      showNotice('error', 'New password must be at least 6 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      showNotice('error', 'New password and confirmation do not match.');
      return;
    }
    setChangingPass(true);
    const res = await changeMyPassword(currPass, newPass);
    setChangingPass(false);
    if (!res.ok) {
      showNotice('error', res.error || 'Failed to change password.');
      return;
    }
    setCurrPass('');
    setNewPass('');
    setConfirmPass('');
    showNotice('success', 'Password updated successfully!');
  };

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadHistory = async (force = false) => {
    setLoadingBlogs(true);
    const [res, leadsList] = await Promise.all([
      fetchAllBlogsAdmin(force),
      fetchAdminLeads(force).catch(() => []),
    ]);
    if (res.unauthorized) {
      setStoredToken('');
      setAdmin(null);
    } else if (res.serverError) {
      showNotice('error', res.error || 'Could not load blogs from backend server.');
    } else {
      setBlogs(res.blogs || []);
    }
    if (Array.isArray(leadsList)) {
      setNewLeadsCount(leadsList.filter((l) => !l.status || l.status === 'new').length);
    }
    setLoadingBlogs(false);
  };

  useEffect(() => {
    let active = true;
    verifyAdminSession().then((res) => {
      if (!active) return;
      if (res.valid) {
        setAdmin(res.admin);
        loadHistory(false);
      }
      setAuthChecking(false);
    });
    const onBlogsEvent = () => {
      if (getStoredToken()) loadHistory(false);
    };
    const onLeadsEvent = () => {
      if (!getStoredToken()) return;
      fetchAdminLeads(false)
        .then((leadsList) => {
          if (Array.isArray(leadsList)) {
            setNewLeadsCount(leadsList.filter((l) => !l.status || l.status === 'new').length);
          }
        })
        .catch(() => {});
    };
    window.addEventListener('ag-blogs-updated', onBlogsEvent);
    window.addEventListener('ag-leads-updated', onLeadsEvent);
    return () => {
      active = false;
      window.removeEventListener('ag-blogs-updated', onBlogsEvent);
      window.removeEventListener('ag-leads-updated', onLeadsEvent);
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    const res = await adminLogin(email, password);
    setLoginBusy(false);
    if (!res.ok) {
      setLoginError(res.error || 'Login failed.');
      return;
    }
    setAdmin(res.admin);
    setPassword('');
    loadHistory();
  };

  const handleLogout = () => {
    setStoredToken('');
    setAdmin(null);
    setBlogs([]);
    setEditingId(null);
    setForm(createEmptyForm());
  };

  const handleSave = async (statusOverride) => {
    if (!form.title.trim()) {
      showNotice('error', 'Please enter a blog title.');
      return;
    }

    const effectiveStatus = statusOverride || form.status || 'draft';
    if (effectiveStatus === 'scheduled' && !form.scheduledFor) {
      showNotice('error', 'Please pick a future date & time to schedule this blog.');
      return;
    }

    if (form.customSchemaJson && form.customSchemaJson.trim()) {
      try {
        JSON.parse(form.customSchemaJson);
      } catch {
        showNotice('error', 'Add schema (JSON-LD) must be valid JSON.');
        return;
      }
    }

    if (form.ctaButtonUrl && form.ctaButtonUrl.trim() && !form.ctaButtonUrl.trim().startsWith('/')) {
      showNotice('error', 'CTA Button link must start with a slash (e.g. /contact).');
      return;
    }

    setSaving(true);
    const payload = formToPayload(form, effectiveStatus, blogs);
    if (!payload.excerpt.trim()) {
      setSaving(false);
      showNotice('error', 'Please add a Summary or write an Article body first.');
      return;
    }
    if (!isSuperAdmin) {
      payload.author = 'Avinash Gour';
      payload.authorRole = 'Founder & CEO, Infotive Solutions';
    }
    const res = await saveBlogPost(payload, editingId);
    setSaving(false);

    if (!res.ok) {
      showNotice('error', res.error || 'Could not save blog.');
      return;
    }

    if (res.blog) {
      setBlogs((prev) =>
        editingId
          ? prev.map((b) => (b._id === editingId || b._id === res.blog._id ? res.blog : b))
          : [res.blog, ...prev.filter((b) => b._id !== res.blog._id)]
      );
    }
    showNotice(
      'success',
      editingId
        ? `Blog updated (${payload.status}).`
        : payload.status === 'published'
        ? 'Blog published! It is now live on the Blog page.'
        : payload.status === 'scheduled'
        ? `Blog scheduled for ${new Date(payload.scheduledFor).toLocaleString('en-IN')}!`
        : 'Draft saved to your Blog History.'
    );
    setEditingId(null);
    setSlugTouched(false);
    setForm(createEmptyForm());
    setActiveTab('history');
  };

  const startEdit = (blog) => {
    setEditingId(blog._id);
    setSlugTouched(true);
    setForm(blogToForm(blog));
    setActiveTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetEditor = () => {
    setEditingId(null);
    setSlugTouched(false);
    setForm(createEmptyForm());
  };

  const handleDelete = async (id) => {
    const res = await deleteBlogPost(id);
    if (!res.ok) {
      showNotice('error', res.error || 'Failed to delete blog.');
      return;
    }
    setConfirmDeleteId(null);
    setBlogs((prev) => prev.filter((b) => b._id !== id));
    if (editingId === id) resetEditor();
    showNotice('success', 'Blog deleted from history.');
  };

  const handleToggleStatus = async (blog) => {
    const res = await toggleBlogStatus(blog);
    if (!res.ok) {
      showNotice('error', res.error || 'Failed to update status.');
      return;
    }
    await loadHistory();
    showNotice(
      'success',
      `Marked as ${blog.status === 'published' ? 'Draft' : 'Published'}.`
    );
  };

  // Dynamic Takeaway helpers
  const updateTakeaway = (idx, val) => {
    setForm((prev) => {
      const next = [...prev.keyTakeaways];
      next[idx] = val;
      return { ...prev, keyTakeaways: next };
    });
  };
  const addTakeaway = () =>
    setForm((prev) => ({ ...prev, keyTakeaways: [...prev.keyTakeaways, ''] }));
  const removeTakeaway = (idx) =>
    setForm((prev) => ({
      ...prev,
      keyTakeaways: prev.keyTakeaways.filter((_, i) => i !== idx),
    }));

  // Dynamic Section helpers
  const updateSection = (idx, field, val) => {
    setForm((prev) => {
      const next = [...prev.sections];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, sections: next };
    });
  };
  const addSection = () =>
    setForm((prev) => ({
      ...prev,
      sections: [...prev.sections, emptySection()],
    }));
  const removeSection = (idx) =>
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
  const moveSection = (idx, dir) => {
    setForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.sections.length) return prev;
      const next = [...prev.sections];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, sections: next };
    });
  };

  const stats = useMemo(() => {
    const published = blogs.filter((b) => b.status === 'published').length;
    const scheduled = blogs.filter((b) => b.status === 'scheduled').length;
    const drafts = blogs.filter((b) => b.status === 'draft').length;
    const views = blogs.reduce((sum, b) => sum + (Number(b.views) || 0), 0);
    return { total: blogs.length, published, scheduled, drafts, views };
  }, [blogs]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return blogs.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (b.title || '').toLowerCase().includes(q) ||
        (b.slug || '').toLowerCase().includes(q) ||
        (b.category || '').toLowerCase().includes(q)
      );
    });
  }, [blogs, historySearch, statusFilter]);

  const previewBlog = useMemo(() => formToPayload(form), [form]);

  if (authChecking) {
    return (
      <div className="pt-40 pb-24 text-center">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-mono text-slate-400 mt-4">Checking admin session...</p>
      </div>
    );
  }

  // ---------- LOGIN SCREEN ----------
  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md mx-auto glass-card rounded-3xl p-6 sm:p-10 border border-cyan-500/20 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-400/30 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-5 h-5 text-cyan-400" />
            </div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
              Admin Panel
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Admin Login
            </h1>
            <p className="text-xs text-slate-400">
              Sign in to manage website pages, blogs, leads, and live visitor analytics.
            </p>
          </div>

          {loginError && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-300">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-slate-300">Email Address</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-slate-300">Password</label>
              <div className="relative">
                <input
                  required
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl pl-4 pr-11 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              {loginBusy ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="text-center pt-2">
            <Link to="/blog" className="text-xs font-mono text-slate-400 hover:text-cyan-400">
              â† Back to Blog Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ---------- ADMIN DASHBOARD ----------
  const toggleTheme = () => {
    const next = !isLight;
    setIsLight(next);
    document.documentElement.classList.toggle('light-mode', next);
    try {
      localStorage.setItem('theme', next ? 'light' : 'dark');
    } catch {
      // ignore
    }
  };

  const navGroups = [
    {
      title: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Submissions',
      items: [
        { id: 'leads', label: 'Leads & Forms', icon: Inbox, badge: newLeadsCount },
      ],
    },
    {
      title: 'Website',
      items: [
        { id: 'cms', label: 'Manage Pages', icon: SlidersHorizontal },
        { id: 'history', label: 'Blogs', icon: FileText, badge: blogs.length, badgeTone: 'neutral' },
        { id: 'media', label: 'Media Library', icon: ImageIcon },
      ],
    },
    {
      title: 'Analytics & SEO',
      items: [
        { id: 'analytics', label: 'Analytics', icon: Activity },
        { id: 'seo-console', label: 'Search & SEO Console', icon: Globe },
      ],
    },
    {
      title: 'Administration',
      items: [
        {
          id: 'team',
          label: isSuperAdmin ? 'Users & Access' : 'My Account',
          icon: isSuperAdmin ? UserPlus : KeyRound,
        },
        { id: 'activity', label: 'Alerts & Activity', icon: ShieldCheck },
      ],
    },
  ];

  const activeNavTitle =
    activeTab === 'editor'
      ? editingId
        ? 'Edit Blog Post'
        : 'Write New Blog'
      : activeTab === 'preview'
      ? 'Live Blog Preview'
      : navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Dashboard';

  const TAB_DESCRIPTIONS = {
    dashboard: 'Executive overview of traffic, AI Bot questions, recent leads, and blogs.',
    leads: 'Track and reply to Contact, Growth Plan, SEO, and tool inquiries.',
    cms: 'Edit any page text, visibility, SEO tags, and AI Chatbot FAQs live.',
    history: 'Manage, preview, schedule, or edit all blog articles.',
    media: 'Copy and reuse cover images and uploaded site photos.',
    analytics: 'Live visitors, page traffic, bounce rate, conversion funnel, and world map.',
    'seo-console': 'Organic search performance, sitemap health, 404 monitor, and SEO scores.',
    team: 'Manage admin password, email, and team editor accounts.',
    activity: 'WhatsApp alerts, email auto-reply, JSON backup, and activity logs.',
    editor: 'Write, Smart-Paste, and optimize your blog article.',
    preview: 'Full-page live preview of your blog template.',
  };

  const handleSelectTab = (id) => {
    if (id === 'visitors' || id === 'traffic' || id === 'insights' || id === 'locations') {
      setAnalyticsSubTab(id);
      setActiveTab('analytics');
    } else {
      setActiveTab(id);
    }
    if (id === 'team' && isSuperAdmin) loadUsers();
    setSidebarOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col min-h-full justify-between p-3.5 gap-4">
      <div className="space-y-4">
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-display font-bold text-sm shadow-lg shadow-cyan-500/20 shrink-0">
              AG
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-white leading-tight truncate">
                Infotive Admin
              </div>
              <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                Live Workspace
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer shrink-0"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-4">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {group.title}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    activeTab === item.id ||
                    (item.id === 'history' && (activeTab === 'editor' || activeTab === 'preview'));
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`relative w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer text-left ${
                        active
                          ? 'bg-gradient-to-r from-cyan-500/20 via-blue-600/15 to-transparent text-white border border-cyan-400/35 shadow-sm'
                          : 'text-slate-300 hover:text-white hover:bg-white/[0.04] border border-transparent'
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-cyan-400" />
                      )}
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                      <span className="truncate flex-1">{item.label}</span>
                      {item.badge > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                            active
                              ? 'bg-white/20 text-white'
                              : item.badgeTone === 'neutral'
                              ? 'bg-white/[0.07] text-slate-300'
                              : 'bg-amber-500/20 border border-amber-400/40 text-amber-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom User & Quick Controls */}
      <div className="space-y-2.5 pt-3 border-t border-white/10 shrink-0">
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-display font-bold text-xs shrink-0">
            {(admin.name || 'AG')
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">
              {admin.name || 'Avinash Gour'}
            </div>
            <div className="text-[10px] font-mono text-slate-400 truncate">
              {isSuperAdmin ? 'Super Admin' : 'Editor'} â€¢ {admin.email}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/"
            target="_blank"
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-[11px] font-medium text-slate-200"
          >
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
            Live Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500/20 text-[11px] font-medium text-rose-300 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-shell min-h-screen flex bg-[#05070B] text-slate-100 overflow-x-clip">
      {/* Desktop Sticky Sidebar (scrollable on shorter screens) */}
      <aside className="admin-sidebar hidden lg:flex lg:w-64 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r border-white/10 bg-[#070B14]/90 backdrop-blur-xl shrink-0 overflow-y-auto overscroll-contain">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Out Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          data-lenis-prevent
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="admin-sidebar relative z-10 w-72 max-w-[85vw] h-full bg-[#070B14] border-r border-white/10 overflow-y-auto overscroll-contain">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Right Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header Bar */}
        <header className="admin-header sticky top-0 z-30 border-b border-white/10 bg-[#05070B]/90 backdrop-blur-2xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white/[0.04] border border-white/10 text-slate-200 hover:text-white cursor-pointer shrink-0"
                aria-label="Open admin menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                  Admin Panel
                </div>
                <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {activeNavTitle}
                </h1>
                {TAB_DESCRIPTIONS[activeTab] && (
                  <p className="hidden sm:block text-xs text-slate-400 truncate">
                    {TAB_DESCRIPTIONS[activeTab]}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-slate-300 hover:text-white cursor-pointer"
                title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {isLight ? <Moon className="w-4 h-4 text-cyan-400" /> : <Sun className="w-4 h-4 text-amber-300" />}
              </button>
              <button
                type="button"
                onClick={() => loadHistory(true)}
                disabled={loadingBlogs}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs font-medium text-white cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loadingBlogs ? 'animate-spin' : ''}`} />
                Sync
              </button>
              <button
                type="button"
                onClick={() => {
                  resetEditor();
                  setActiveTab('editor');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New Blog</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Toast Notice */}
          {notice && (
            <div
              className={`rounded-2xl px-4 py-3 text-sm flex items-center justify-between gap-3 border ${
                notice.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {notice.text}
              </span>
              <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Quick Blog Stats Strip (shown on Blogs list only) */}
          {activeTab === 'history' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { label: 'Total Blogs', value: stats.total, color: 'text-white' },
                { label: 'Published', value: stats.published, color: 'text-emerald-400' },
                { label: 'Scheduled', value: stats.scheduled, color: 'text-purple-400' },
                { label: 'Drafts', value: stats.drafts, color: 'text-amber-400' },
                { label: 'Blog Reads', value: stats.views, color: 'text-cyan-400' },
              ].map((s) => (
                <div key={s.label} className="glass-card rounded-2xl p-3.5 sm:p-4 border border-white/10">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    {s.label}
                  </div>
                  <div className={`font-display text-2xl font-bold mt-1 ${s.color}`}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          )}

        {/* OVERVIEW: CLEAN EXECUTIVE DASHBOARD */}
        {activeTab === 'dashboard' && (
          <AdminDashboardOverview
            blogStats={stats}
            blogs={blogs}
            newLeadsCount={newLeadsCount}
            onNavigate={handleSelectTab}
          />
        )}

        {/* SUBMISSIONS: LEADS & ALL-FORMS CRM */}
        {activeTab === 'leads' && <AdminLeadsTab />}

        {/* WEBSITE: MANAGE PAGES */}
        {activeTab === 'cms' && <AdminCmsTab showNotice={showNotice} />}

        {/* WEBSITE: MEDIA LIBRARY */}
        {activeTab === 'media' && <AdminMediaTab blogs={blogs} />}

        {/* ANALYTICS: UNIFIED ANALYTICS WORKSPACE */}
        {activeTab === 'analytics' && <AdminAnalyticsWorkspace initialTab={analyticsSubTab} />}
        {activeTab === 'seo-console' && (
          <AdminSeoConsoleTab
            blogs={blogs}
            onNavigate={handleSelectTab}
            onEditBlog={(blog) => {
              setEditingId(blog._id);
              setSlugTouched(true);
              setForm(blogToForm(blog));
              setActiveTab('editor');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* ADMINISTRATION: ALERTS & ACTIVITY LOG */}
        {activeTab === 'activity' && (
          <AdminActivityTab blogs={blogs} showNotice={showNotice} />
        )}

        {/* BLOG STUDIO EDITOR (Opened from Blogs â†’ + Add Blog / Edit) */}
        {activeTab === 'editor' && (
          <AdminBlogDocumentEditor
            editingId={editingId}
            form={form}
            setForm={setForm}
            previewBlog={previewBlog}
            saving={saving}
            blogs={blogs}
            coverPresets={COVER_PRESETS}
            onSubmit={handleSave}
            onCancel={() => setActiveTab('history')}
            onOpenSmartPaste={() => setShowAiPaste(true)}
            onNotify={({ type, text }) => showNotice(type, text)}
            slugify={slugify}
          />
        )}

        {/* TAB 2: BLOG HISTORY (VISUAL CARDS + LIST MANAGER) */}
        {activeTab === 'history' && (
          <div className="space-y-5">
            <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search blogs by title, slug, category, or tags..."
                  className="w-full bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: `All (${blogs.length})` },
                  { id: 'published', label: `Published (${stats.published || 0})` },
                  { id: 'scheduled', label: `Scheduled (${stats.scheduled || 0})` },
                  { id: 'draft', label: `Draft (${stats.drafts || 0})` },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      statusFilter === st.id
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                        : 'bg-white/[0.03] text-slate-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}

                <div className="inline-flex rounded-full bg-white/[0.04] border border-white/10 p-0.5 ml-auto sm:ml-0">
                  <button
                    type="button"
                    onClick={() => setHistoryViewMode('cards')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs cursor-pointer ${
                      historyViewMode === 'cards'
                        ? 'bg-cyan-500/25 text-cyan-300'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Cards Grid View"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Cards
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryViewMode('list')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs cursor-pointer ${
                      historyViewMode === 'list'
                        ? 'bg-cyan-500/25 text-cyan-300'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="List View"
                  >
                    <List className="w-3.5 h-3.5" />
                    List
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    resetEditor();
                    setActiveTab('editor');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Blog
                </button>
              </div>
            </div>

            {loadingBlogs ? (
              <div className="glass-card rounded-3xl p-12 text-center text-sm text-slate-400">
                Loading blog history...
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center space-y-3 border border-white/10">
                <History className="w-10 h-10 text-slate-500 mx-auto" />
                <p className="text-white font-semibold">No blogs match this filter</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('editor')}
                  className="px-5 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
                >
                  + Write First Blog
                </button>
              </div>
            ) : historyViewMode === 'cards' ? (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredHistory.map((blog) => (
                    <div
                      key={blog._id || blog.slug}
                      className="glass-card rounded-2xl overflow-hidden border border-white/10 hover:border-cyan-400/40 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cyan-500/5 transition-all duration-200 flex flex-col"
                    >
                      {/* Compact Cover Preview */}
                      <div className="relative h-36 w-full overflow-hidden border-b border-white/10 bg-[#070B14]">
                        <BlogCover
                          src={blog.coverImage}
                          alt={blog.title}
                          category={blog.category}
                          fitMode="smart"
                        />
                        <div className="absolute top-2.5 left-2.5 z-20 flex flex-wrap items-center gap-1 text-[10px] font-mono">
                          <span
                            className={`px-2 py-0.5 rounded-full border backdrop-blur-md ${
                              blog.status === 'published'
                                ? 'bg-emerald-500/25 border-emerald-400/40 text-emerald-200'
                                : blog.status === 'scheduled'
                                ? 'bg-purple-500/25 border-purple-400/40 text-purple-200'
                                : 'bg-amber-500/25 border-amber-400/40 text-amber-200'
                            }`}
                          >
                            {blog.status === 'published'
                              ? 'Published'
                              : blog.status === 'scheduled'
                              ? `Scheduled${blog.scheduledFor ? ` (${new Date(blog.scheduledFor).toLocaleString('en-IN')})` : ''}`
                              : 'Draft'}
                          </span>
                          {blog.featured && (
                            <span className="px-2 py-0.5 rounded-full bg-blue-500/30 border border-blue-400/50 text-blue-100 backdrop-blur-md">
                              Featured
                            </span>
                          )}
                        </div>
                        <div className="absolute top-2.5 right-2.5 z-20 px-2 py-0.5 rounded-full bg-black/65 border border-white/15 text-[10px] font-mono text-cyan-200 backdrop-blur-md inline-flex items-center gap-1">
                          <Eye className="w-3 h-3 text-cyan-400" />
                          {blog.views || 0}
                        </div>
                      </div>

                      {/* Compact Card Body */}
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-cyan-300 truncate">
                              {blog.category || 'AI & Automation'}
                            </span>
                            <span className="text-slate-400 shrink-0">{blog.readTime || '5 min read'}</span>
                          </div>

                          <h3
                            className="font-display text-base font-bold text-white leading-snug line-clamp-2"
                            title={`/blog/${blog.slug}`}
                          >
                            {blog.title}
                          </h3>

                          <div className="text-[11px] font-mono text-slate-400 truncate">
                            {blog.uploadedBy || 'Avinash Gour'} ({blog.uploadedByRole && blog.uploadedByRole !== 'admin' ? 'Editor' : 'Admin'}) â€¢ {blog.publishedAt}
                          </div>
                        </div>

                        {/* Single-Row Compact Actions */}
                        <div className="pt-2.5 border-t border-white/10">
                          {confirmDeleteId === blog._id ? (
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDelete(blog._id)}
                                className="py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="py-1.5 rounded-lg bg-white/10 text-xs text-slate-300 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => startEdit(blog)}
                                className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-cyan-500/15 border border-cyan-400/30 hover:bg-cyan-500/25 text-[11px] font-semibold text-cyan-200 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(blog._id);
                                  setSlugTouched(true);
                                  setForm(blogToForm(blog));
                                  setActiveTab('preview');
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-[11px] text-slate-200 cursor-pointer"
                                title="Preview Full Article"
                              >
                                <Eye className="w-3 h-3 text-cyan-400" /> Preview
                              </button>
                              <Link
                                to={`/blog/${blog.slug}`}
                                target="_blank"
                                className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-[11px] text-cyan-300"
                                title={`Open /blog/${blog.slug}`}
                              >
                                <ExternalLink className="w-3 h-3" /> Live
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(blog)}
                                className="py-1.5 px-2.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-[11px] text-slate-200 cursor-pointer"
                              >
                                {blog.status === 'published' ? 'Draft' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(blog._id)}
                                className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-300 cursor-pointer ml-auto"
                                title="Delete blog"
                                aria-label="Delete blog"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredHistory.map((blog) => (
                  <div
                    key={blog._id || blog.slug}
                    className="glass-card rounded-2xl p-4 sm:p-5 border border-white/10 flex flex-col lg:flex-row lg:items-center gap-4"
                  >
                    <div className="w-full lg:w-36 aspect-[16/10] rounded-xl overflow-hidden shrink-0 border border-white/10">
                      <BlogCover
                        src={blog.coverImage}
                        alt={blog.title}
                        category={blog.category}
                        fitMode="smart"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span
                          className={`px-2.5 py-0.5 rounded-full border ${
                            blog.status === 'published'
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                              : blog.status === 'scheduled'
                              ? 'bg-purple-500/15 border-purple-500/30 text-purple-300'
                              : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                          }`}
                        >
                          {blog.status === 'published'
                            ? 'Published'
                            : blog.status === 'scheduled'
                            ? `Scheduled${blog.scheduledFor ? ` (${new Date(blog.scheduledFor).toLocaleString('en-IN')})` : ''}`
                            : 'Draft'}
                        </span>
                        <span className="text-cyan-400">{blog.category}</span>
                        {blog.featured && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
                            Featured
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-white line-clamp-2 sm:truncate">
                        {blog.title}
                      </h3>
                      {blog.excerpt && (
                        <p className="text-xs text-slate-400 line-clamp-1">{blog.excerpt}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 text-[11px] font-mono text-slate-400">
                        <span className="text-cyan-300">
                          Uploaded by: {blog.uploadedBy || 'Avinash Gour'}
                          {blog.uploadedByRole && blog.uploadedByRole !== 'admin' ? ' (Editor)' : ' (Admin)'}
                        </span>
                        <span className="break-all">/blog/{blog.slug}</span>
                        <span>Published: {blog.publishedAt}</span>
                        <span>Views: {blog.views || 0}</span>
                        {blog.updatedAt && (
                          <span>
                            Saved: {new Date(blog.updatedAt).toLocaleDateString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(blog)}
                        className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs text-slate-200 cursor-pointer"
                      >
                        {blog.status === 'published' ? 'Move to Draft' : 'Publish'}
                      </button>
                      <Link
                        to={`/blog/${blog.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs text-cyan-300"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View
                      </Link>
                      <button
                        type="button"
                        onClick={() => startEdit(blog)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs text-white cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>

                      {confirmDeleteId === blog._id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(blog._id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded-lg bg-white/10 text-xs text-slate-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(blog._id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-xs text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: LIVE TEMPLATE PREVIEW */}
        {activeTab === 'preview' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-cyan-200">
              <span>
                Exact preview of the fixed Blog Template â€” every uploaded article uses this same UI automatically.
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className="underline hover:text-white cursor-pointer"
              >
                â† Back to Editor
              </button>
            </div>
            <div className="glass-card rounded-3xl p-3.5 sm:p-10 border border-white/10 overflow-x-clip">
              <BlogDetailTemplate blog={previewBlog} previewMode />
            </div>
          </div>
        )}

        {/* TAB 4: TEAM USERS & PASSWORD */}
        {activeTab === 'team' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start min-w-0">
            {/* Left Column: Update Email & Change Password */}
            <div className={`${isSuperAdmin ? 'lg:col-span-5' : 'lg:col-span-6 lg:col-start-4'} space-y-6 min-w-0`}>
              <div className="glass-card rounded-3xl p-4 sm:p-7 border border-white/10 space-y-5">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-5 h-5 text-cyan-400" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">Change Login Email</h2>
                    <p className="text-xs text-slate-400">
                      Current: {admin.email}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleUpdateEmail} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">New Email Address *</label>
                    <input
                      required
                      type="email"
                      value={newLoginEmail}
                      onChange={(e) => setNewLoginEmail(e.target.value)}
                      placeholder="new-email@example.com"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">Display Name (optional)</label>
                    <input
                      type="text"
                      value={newLoginName}
                      onChange={(e) => setNewLoginName(e.target.value)}
                      placeholder={admin.name || 'Your Name'}
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">Current Password *</label>
                    <input
                      required
                      type="password"
                      value={emailPassConfirm}
                      onChange={(e) => setEmailPassConfirm(e.target.value)}
                      placeholder="Confirm with current password"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={updatingEmail}
                    className="w-full py-2.5 rounded-xl bg-white/[0.06] border border-cyan-500/30 hover:bg-cyan-500/15 text-xs font-semibold text-cyan-300 disabled:opacity-60 cursor-pointer"
                  >
                    {updatingEmail ? 'Updating...' : 'Save New Email'}
                  </button>
                </form>
              </div>

              <div className="glass-card rounded-3xl p-4 sm:p-7 border border-white/10 space-y-5">
                <div className="flex items-center gap-2.5">
                  <KeyRound className="w-5 h-5 text-cyan-400" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">Change Password</h2>
                    <p className="text-xs text-slate-400">
                      Update login password for {admin.email}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">Current Password</label>
                    <input
                      required
                      type="password"
                      value={currPass}
                      onChange={(e) => setCurrPass(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">New Password (min 6 chars)</label>
                    <input
                      required
                      type="password"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">Confirm New Password</label>
                    <input
                      required
                      type="password"
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={changingPass}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                  >
                    {changingPass ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </div>
            </div>

            {/* Create & Manage Team Users (Admin Only) */}
            {isSuperAdmin && (
              <div className="lg:col-span-7 space-y-6 min-w-0">
                <div className="glass-card rounded-3xl p-4 sm:p-7 border border-cyan-500/20 space-y-5">
                  <div className="flex items-center gap-2.5">
                    <UserPlus className="w-5 h-5 text-cyan-400" />
                    <div>
                      <h2 className="font-display text-lg font-bold text-white">
                        Create Blog Writer / User
                      </h2>
                      <p className="text-xs text-slate-400">
                        Created users can log in &amp; upload blogs. Admin Panel tracks their name, while the public blog page always displays Avinash Gour.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleCreateUser} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-300">Full Name *</label>
                        <input
                          required
                          type="text"
                          value={newUserName}
                          onChange={(e) => setNewUserName(e.target.value)}
                          placeholder="e.g., Rahul Sharma"
                          className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-300">Email *</label>
                        <input
                          required
                          type="email"
                          value={newUserEmail}
                          onChange={(e) => setNewUserEmail(e.target.value)}
                          placeholder="writer@infotivesolutions.com"
                          className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-300">Password (min 6 chars) *</label>
                        <input
                          required
                          type="password"
                          value={newUserPassword}
                          onChange={(e) => setNewUserPassword(e.target.value)}
                          placeholder="Set user password"
                          className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-300">Role</label>
                        <select
                          value={newUserRole}
                          onChange={(e) => setNewUserRole(e.target.value)}
                          className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                        >
                          <option value="editor">Editor (Can upload &amp; edit blogs)</option>
                          <option value="admin">Admin (Full access + team control)</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={creatingUser}
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      {creatingUser ? 'Creating...' : 'Create User Account'}
                    </button>
                  </form>
                </div>

                {/* Existing Team Users List */}
                <div className="glass-card rounded-3xl p-4 sm:p-7 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
                      <ShieldCheck className="w-4 h-4" />
                      Team Accounts ({teamUsers.length})
                    </div>
                    <button
                      type="button"
                      onClick={loadUsers}
                      className="text-xs font-mono text-slate-400 hover:text-cyan-300 cursor-pointer"
                    >
                      Refresh
                    </button>
                  </div>

                  {loadingUsers ? (
                    <p className="text-xs text-slate-400">Loading users...</p>
                  ) : (
                    <div className="space-y-2.5">
                      {teamUsers.map((u) => (
                        <div
                          key={u._id}
                          className="rounded-2xl bg-[#05070B]/70 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-white">{u.name}</span>
                              <span
                                className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                                  u.role === 'admin'
                                    ? 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300'
                                    : 'bg-white/[0.05] border-white/15 text-slate-300'
                                }`}
                              >
                                {u.role}
                              </span>
                            </div>
                            <div className="text-xs font-mono text-slate-400 break-all">{u.email}</div>
                          </div>
                          {!u.isPrimary && u.email !== admin.email && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u._id, u.name)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-xs text-rose-300 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
};
