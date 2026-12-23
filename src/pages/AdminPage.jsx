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
  Database,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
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
  MapPin,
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
  Users,
  Wand2,
  X,
} from 'lucide-react';
import {
  AdminDashboardOverview,
  AdminVisitorsView,
  AdminTrafficView,
  AdminLocationsView,
} from '../components/AdminAnalyticsTab';
import { AdminLeadsTab } from '../components/AdminLeadsTab';
import { AdminCmsTab } from '../components/AdminCmsTab';
import { AdminMediaTab, AdminActivityTab } from '../components/AdminEnterpriseTab';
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
  category: 'AI & Automation',
  excerpt: '',
  quickAnswer: '',
  introduction: '',
  coverImage: COVER_PRESETS[0].url,
  coverAlt: '',
  author: 'Avinash Gour',
  authorRole: 'Founder & CEO, Infotive Solutions',
  authorBio: '',
  readTime: '',
  tags: '',
  featured: false,
  status: 'published',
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
  ctaHeading: '',
  ctaText: '',
});

const blogToForm = (blog) => ({
  title: blog.title || '',
  slug: blog.slug || '',
  category: blog.category || 'AI & Automation',
  excerpt: blog.excerpt || '',
  quickAnswer: blog.quickAnswer || '',
  introduction: blog.introduction || '',
  coverImage: blog.coverImage || '',
  coverAlt: blog.coverAlt || '',
  author: blog.author || 'Avinash Gour',
  authorRole: blog.authorRole || 'Founder & CEO, Infotive Solutions',
  authorBio: blog.authorBio || '',
  readTime: blog.readTime || '',
  tags: Array.isArray(blog.tags) ? blog.tags.join(', ') : blog.tags || '',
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
  ctaHeading: blog.ctaHeading || '',
  ctaText: blog.ctaText || '',
});

const cleanMultiline = (val = '') =>
  String(val || '')
    .split(/\n{2,}/)
    .map((p) => stripTagsPreserveLinks(p))
    .filter(Boolean)
    .join('\n\n');

const formToPayload = (form, statusOverride) => {
  const sections = form.sections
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
          .map((line) => stripTagsPreserveLinks(line.replace(/^[-•*]\s*/, '')))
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
  const tags = String(form.tags || '')
    .split(',')
    .map((t) => stripTagsPreserveLinks(t))
    .filter(Boolean);

  const draft = {
    title: stripTagsPreserveLinks(form.title),
    slug: slugify(form.slug || stripTagsPreserveLinks(form.title)),
    category: form.category,
    excerpt: stripTagsPreserveLinks(form.excerpt),
    quickAnswer: cleanMultiline(form.quickAnswer || ''),
    introduction: cleanMultiline(form.introduction || ''),
    coverImage: form.coverImage.trim(),
    coverAlt: stripTagsPreserveLinks(form.coverAlt || ''),
    author: stripTagsPreserveLinks(form.author) || 'Avinash Gour',
    authorRole: stripTagsPreserveLinks(form.authorRole) || 'Founder & CEO, Infotive Solutions',
    authorBio: stripTagsPreserveLinks(form.authorBio || ''),
    tags,
    keyTakeaways,
    sections,
    faqs,
    internalLinks,
    conclusion: cleanMultiline(form.conclusion || ''),
    sources: String(form.sources || '')
      .split('\n')
      .map((src) => stripTagsPreserveLinks(src))
      .filter(Boolean),
    seoTitle: (form.seoTitle || '').trim(),
    seoDescription: (form.seoDescription || '').trim(),
    ctaHeading: form.ctaHeading.trim(),
    ctaText: form.ctaText.trim(),
    featured: Boolean(form.featured),
    status: statusOverride || form.status || 'published',
    scheduledFor:
      (statusOverride || form.status) === 'scheduled' && form.scheduledFor
        ? new Date(form.scheduledFor).toISOString()
        : null,
    publishedAt: form.publishedAt.trim() || formatBlogDate(),
  };

  draft.readTime = form.readTime.trim() || estimateReadTime(draft);
  return draft;
};

export const AdminPage = () => {
  const [authChecking, setAuthChecking] = useState(true);
  const [admin, setAdmin] = useState(null);
  const [storageMode, setStorageMode] = useState('local');

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'leads' | 'cms' | 'history' | 'media' | 'visitors' | 'traffic' | 'locations' | 'activity' | 'team' | 'editor' | 'preview'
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
  const [editorStep, setEditorStep] = useState('basics'); // 'basics' | 'sections' | 'faq' | 'seo'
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
    setForm((prev) => ({
      ...prev,
      title: parsed.title || prev.title,
      category: parsed.category || prev.category,
      featured: parsed.featured !== null ? parsed.featured : prev.featured,
      coverImage: parsed.coverImage || prev.coverImage,
      coverAlt: parsed.coverAlt || prev.coverAlt,
      slug: parsed.slug || (parsed.title ? slugify(parsed.title) : prev.slug),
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
    }));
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
        'Every growing business faces the same bottleneck: inquiries arrive across website forms, WhatsApp, and email, while your team spends hours manually copying details into spreadsheets and CRMs. When prospects wait hours for a reply, warm leads go cold.\n\nIn this guide, you will learn the exact automation architecture we deploy at Infotive Solutions—including real workflows, a side-by-side manual vs. automated comparison table, common mistakes to avoid, and a practical 14-day launch checklist.',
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
          body: 'Look at what eats up your team’s morning: answering the same WhatsApp questions, copying form leads into a sheet, or sending manual reminders.',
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
            'Stage | Manual Workflow | Automated AI System\nLead Response Time | 2–6 hours | Under 60 seconds\nCRM Data Entry | 15 hrs / week | 0 hrs (100% auto)\nFollow-Up Consistency | Often missed | 24/7 scheduled',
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
          a: 'A focused automation sprint takes 2–3 weeks from workflow audit to live production.',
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
      if (res.source) setStorageMode(res.source);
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
        setStorageMode(res.storageMode || 'local');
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
    setStorageMode(res.storageMode || 'local');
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
    if (!form.excerpt.trim()) {
      showNotice('error', 'Please enter a short excerpt/summary.');
      return;
    }

    if (statusOverride === 'scheduled' && !form.scheduledFor) {
      showNotice('error', 'Please pick a future date & time to schedule this blog.');
      return;
    }

    setSaving(true);
    const payload = formToPayload(form, statusOverride);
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

    if (res.storageMode) setStorageMode(res.storageMode);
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
    setEditorStep('basics');
    setActiveTab('history');
  };

  const startEdit = (blog) => {
    setEditingId(blog._id);
    setSlugTouched(true);
    setForm(blogToForm(blog));
    setEditorStep('basics');
    setActiveTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetEditor = () => {
    setEditingId(null);
    setSlugTouched(false);
    setForm(createEmptyForm());
    setEditorStep('basics');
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

  const storageLabel =
    storageMode === 'mongodb'
      ? 'MongoDB Live'
      : storageMode === 'local-json'
      ? 'Server JSON DB'
      : 'Browser Local Sync';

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
              Admin Command Center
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
              ← Back to Blog Page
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
      title: 'Analytics',
      items: [
        { id: 'visitors', label: 'Visitors', icon: Users },
        { id: 'traffic', label: 'Traffic & Pages', icon: Activity },
        { id: 'locations', label: 'Locations & Map', icon: MapPin },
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

  const handleSelectTab = (id) => {
    setActiveTab(id);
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
              <div className="text-[10px] font-mono text-cyan-400 flex items-center gap-1 truncate">
                <Database className="w-2.5 h-2.5 shrink-0" />
                {storageLabel}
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
        <nav className="space-y-3.5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-3 text-[10px] font-mono uppercase tracking-widest text-slate-500">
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
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer text-left ${
                        active
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                          : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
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
              {isSuperAdmin ? 'Super Admin' : 'Editor'} • {admin.email}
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
        <header className="admin-header sticky top-0 z-30 border-b border-white/10 bg-[#05070B]/85 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3.5">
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
                  Admin Command Center
                </div>
                <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {activeNavTitle}
                </h1>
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
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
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
            storageMode={storageMode}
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

        {/* ANALYTICS: SEPARATE VISITORS, TRAFFIC & LOCATIONS */}
        {activeTab === 'visitors' && <AdminVisitorsView />}
        {activeTab === 'traffic' && <AdminTrafficView />}
        {activeTab === 'locations' && <AdminLocationsView />}

        {/* ADMINISTRATION: ALERTS & ACTIVITY LOG */}
        {activeTab === 'activity' && (
          <AdminActivityTab blogs={blogs} showNotice={showNotice} />
        )}

        {/* BLOG STUDIO EDITOR (Opened from Blogs → + Add Blog / Edit) */}
        {activeTab === 'editor' && (
          <div className="space-y-4">
            {/* Unified Slim Top Studio Bar */}
            <div className="glass-card rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3 border border-white/10 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  All Blogs
                </button>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono ${
                    editingId
                      ? 'bg-cyan-500/15 border border-cyan-400/35 text-cyan-300'
                      : 'bg-amber-500/15 border border-amber-400/30 text-amber-300'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${editingId ? 'bg-cyan-400' : 'bg-amber-400'}`} />
                  {editingId ? 'Editing Live Post' : 'New Draft'}
                </span>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetEditor}
                    className="text-[11px] font-mono text-slate-400 hover:text-cyan-300 underline cursor-pointer"
                  >
                    + Switch to New
                  </button>
                )}
                <span className="hidden md:inline-flex items-center text-[11px] font-mono text-slate-400 pl-1">
                  {form.readTime || previewBlog.readTime} • {form.sections.length} {form.sections.length === 1 ? 'section' : 'sections'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAiPaste((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                    showAiPaste
                      ? 'bg-cyan-500 text-white border-cyan-400'
                      : 'bg-cyan-500/15 border-cyan-400/40 hover:bg-cyan-500/25 text-cyan-300'
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  Smart Paste (AI)
                </button>
                {!editingId && (
                  <button
                    type="button"
                    onClick={loadSampleExample}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    Fill Example
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">Preview</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave('published')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60 cursor-pointer shadow-md shadow-cyan-500/20"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Publish'}
                </button>
              </div>
            </div>

            {showAiPaste && (
              <div className="glass-card rounded-2xl bg-[#05070B]/90 border border-cyan-400/35 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-cyan-300">
                    Paste raw content from ChatGPT / Gemini / Claude / HTML (auto-fills all 4 tabs cleanly)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAiPaste(false)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={7}
                  value={rawAiText}
                  onChange={(e) => setRawAiText(e.target.value)}
                  placeholder="Paste your Markdown (# Title, ## Heading, **bold**, | tables |) or HTML (<h1>, <p>, <ul>, <li>, <a href='...'>) blog here..."
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3 text-xs font-mono text-slate-200 placeholder:text-slate-500 outline-none"
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRawAiText('')}
                    className="px-3.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={handleSmartPaste}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Clean Tags &amp; Auto-Fill Blog
                  </button>
                </div>
              </div>
            )}

          <div className="grid lg:grid-cols-12 gap-5 items-start min-w-0">
            {/* Left: 4-Step Distraction-Free Blog Studio */}
            <div className="lg:col-span-8 space-y-4 min-w-0">
              {/* 4-Tab Studio Switcher */}
              <div className="glass-card rounded-2xl p-1.5 border border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {[
                  {
                    id: 'basics',
                    num: '1',
                    label: 'Basics & Cover',
                    badge: form.title.trim() && form.excerpt.trim() ? 'Ready' : 'Required',
                    ready: Boolean(form.title.trim() && form.excerpt.trim()),
                  },
                  {
                    id: 'sections',
                    num: '2',
                    label: 'Sections',
                    badge: `${form.sections.filter((s) => s.heading?.trim() || s.body?.trim()).length}/${form.sections.length}`,
                    ready: form.sections.some((s) => s.heading?.trim() || s.body?.trim()),
                  },
                  {
                    id: 'faq',
                    num: '3',
                    label: 'FAQs & Summary',
                    badge: `${form.faqs.filter((f) => f.q?.trim() || f.a?.trim()).length} FAQs`,
                    ready: Boolean(form.conclusion?.trim() || form.faqs.some((f) => f.q?.trim())),
                  },
                  {
                    id: 'seo',
                    num: '4',
                    label: 'Links & SEO',
                    badge: `${(form.internalLinks || []).length} links`,
                    ready: Boolean((form.internalLinks || []).length > 0 || form.tags?.trim()),
                  },
                ].map((step) => {
                  const active = editorStep === step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setEditorStep(step.id)}
                      className={`px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer border ${
                        active
                          ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/15 border-cyan-400/50 text-white shadow-sm'
                          : 'bg-transparent border-transparent hover:bg-white/[0.04] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className={`text-[10px] font-mono ${active ? 'text-cyan-300' : 'text-slate-500'}`}>
                          STEP {step.num}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                            step.ready
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : active
                              ? 'bg-cyan-500/15 text-cyan-300'
                              : 'bg-white/[0.05] text-slate-400'
                          }`}
                        >
                          {step.badge}
                        </span>
                      </div>
                      <div className="text-xs font-semibold mt-0.5 truncate">{step.label}</div>
                    </button>
                  );
                })}
              </div>

            {editorStep === 'basics' && (
              <div className="space-y-4">
            {/* ARTICLE HEADER (Matches /blog/:slug exact layout) */}
            <div className="glass-card rounded-3xl p-5 sm:p-8 border border-white/10 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5 text-xs font-mono">
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <select
                    value={customCategoryMode ? '__custom__' : form.category}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCategoryTouched(true);
                      if (val === '__custom__') {
                        setCustomCategoryMode(true);
                        setNewCategoryInput('');
                      } else {
                        setCustomCategoryMode(false);
                        setForm((prev) => ({ ...prev, category: val }));
                      }
                    }}
                    title="Select Category"
                    className="w-full sm:w-auto px-3 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 outline-none cursor-pointer"
                  >
                    {allCategories.map((c) => (
                      <option key={c} value={c} className="bg-[#05070B] text-white">
                        {c}
                      </option>
                    ))}
                    <option value="__custom__" className="bg-[#05070B] text-cyan-300">
                      + Add New Category...
                    </option>
                  </select>
                  {customCategoryMode && (
                    <div className="flex items-center gap-1.5 w-full sm:w-auto">
                      <input
                        autoFocus
                        type="text"
                        value={newCategoryInput}
                        onChange={(e) => setNewCategoryInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomCategory();
                          }
                        }}
                        placeholder="New category name..."
                        className="flex-1 min-w-0 sm:w-44 px-3 py-1.5 rounded-full bg-[#05070B] border border-cyan-500/50 text-cyan-200 placeholder:text-slate-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomCategory}
                        className="px-3 py-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[11px] font-semibold cursor-pointer shrink-0"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomCategoryMode(false);
                          setNewCategoryInput('');
                        }}
                        className="px-2.5 py-1.5 rounded-full bg-white/[0.06] text-slate-300 hover:text-white text-[11px] cursor-pointer shrink-0"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  value={form.publishedAt}
                  onChange={(e) => setForm((prev) => ({ ...prev, publishedAt: e.target.value }))}
                  placeholder="Dec 19, 2026"
                  title="Publish Date"
                  className="w-full sm:w-32 px-3 py-2 rounded-full bg-[#05070B] border border-white/10 focus:border-cyan-400 text-slate-300 outline-none text-center"
                />
                <input
                  type="text"
                  value={form.readTime}
                  onChange={(e) => setForm((prev) => ({ ...prev, readTime: e.target.value }))}
                  placeholder={previewBlog.readTime || '2 min read'}
                  title="Read Time (editable)"
                  className="w-full sm:w-28 px-3 py-2 rounded-full bg-[#05070B] border border-white/10 focus:border-cyan-400 text-slate-300 placeholder:text-slate-400 outline-none text-center"
                />
                <div className="flex items-center bg-[#05070B] border border-white/10 focus-within:border-cyan-400 rounded-full px-3 py-2 sm:col-span-2 lg:ml-auto w-full lg:w-auto min-w-0">
                  <span className="text-slate-500 mr-0.5 shrink-0">/blog/</span>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                    }}
                    placeholder={previewBlog.slug}
                    title="URL Slug (editable)"
                    className="bg-transparent text-cyan-300 outline-none w-full lg:w-44 min-w-0 truncate"
                  />
                </div>
              </div>

              {/* Big H1 Title */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Blog Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: val,
                      slug: slugTouched ? prev.slug : slugify(val),
                      category:
                        !categoryTouched && val.trim().length > 6
                          ? detectBlogCategory(`${val} ${prev.excerpt || ''} ${prev.tags || ''}`)
                          : prev.category,
                    }));
                  }}
                  placeholder="Enter your blog headline..."
                  className="w-full bg-[#05070B]/70 border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 font-display text-base sm:text-lg font-semibold text-white placeholder:text-slate-500 outline-none"
                />
              </div>

              {/* Subtitle / Excerpt */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Short Summary / Card Excerpt *
                </label>
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                  placeholder="2–3 lines shown on the blog card and right below the H1 title..."
                  className="w-full bg-[#05070B]/70 border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-500 outline-none"
                />
              </div>

              {/* Target SEO Keywords / Topic Pills */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <label className="uppercase tracking-wider text-cyan-400">
                    SEO Keywords &amp; Topic Pills (Shown at top of article)
                  </label>
                  <span className="text-slate-400">
                    {String(form.tags || '').split(',').map((t) => t.trim()).filter(Boolean).length} keywords
                  </span>
                </div>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))}
                  placeholder="e.g., AI Agents, n8n Automation, Business Workflows, CRM Sync, Digital Growth"
                  className="w-full bg-[#05070B]/70 border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                />
              </div>

              {/* Quick Answer (Google Featured Snippet Box) */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                  Quick Answer / TL;DR (Google Featured Snippet — 40–60 words, Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.quickAnswer || ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, quickAnswer: e.target.value }))}
                  placeholder="Direct 2–3 sentence answer right below the cover photo for Google Featured Snippets & AI Overviews..."
                  className="w-full bg-[#05070B]/70 border border-emerald-500/20 focus:border-emerald-400 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-500 outline-none"
                />
              </div>

              {/* 2. Introduction (100-150 words) */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                  Introduction (100–150 words — Problem &amp; What Readers Will Learn)
                </label>
                <textarea
                  rows={4}
                  value={form.introduction || ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, introduction: e.target.value }))}
                  placeholder="Introduce the reader's problem, why it matters, and what this guide covers..."
                  className="w-full bg-[#05070B]/70 border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-500 outline-none"
                />
              </div>

              {/* Author Strip + Bio */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-display font-bold text-sm">
                      {(form.author || 'AG')
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={form.author}
                        onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                        placeholder="Author Name"
                        className="bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-lg px-2.5 py-1 text-xs font-semibold text-white outline-none w-full sm:w-36"
                      />
                      <input
                        type="text"
                        value={form.authorRole}
                        onChange={(e) => setForm((prev) => ({ ...prev, authorRole: e.target.value }))}
                        placeholder="Role"
                        className="bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-lg px-2.5 py-1 text-xs text-slate-300 outline-none w-full sm:w-56"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, featured: e.target.checked }))
                      }
                      className="w-4 h-4 accent-cyan-400"
                    />
                    Featured on Blog Page
                  </label>
                </div>
                <input
                  type="text"
                  value={form.authorBio || ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, authorBio: e.target.value }))}
                  placeholder="Optional custom Author Bio shown at bottom of article..."
                  className="w-full bg-[#05070B]/60 border border-white/10 focus:border-cyan-400 rounded-xl px-3.5 py-2 text-xs text-slate-300 placeholder:text-slate-500 outline-none"
                />
              </div>
            </div>

            {/* COVER IMAGE + PRESETS / UPLOAD / ANY URL */}
            <div className="glass-card rounded-3xl p-4 sm:p-6 border border-white/10 space-y-4">
              <div className="h-40 sm:h-56 w-full rounded-2xl overflow-hidden border border-white/10 shadow-xl">
                <BlogCover
                  src={form.coverImage}
                  alt={form.title || 'Blog Cover Preview'}
                  category={form.category}
                  priority
                  fitMode="smart"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {COVER_PRESETS.map((p) => {
                  const selected = form.coverImage === p.url;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, coverImage: p.url }))}
                      className={`rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-cyan-400 ring-2 ring-cyan-400/40'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#070B14]">
                        <img
                          src={optimizeImageUrl(p.url, 400)}
                          alt={p.label}
                          loading="eager"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="px-2 py-1 text-[10px] font-mono text-slate-300 truncate bg-[#070B14]">
                        {p.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-300 cursor-pointer shrink-0">
                  <Upload className="w-4 h-4" />
                  {uploadingCover ? 'Optimizing...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverFile}
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  value={form.coverImage}
                  onChange={(e) => setForm((prev) => ({ ...prev, coverImage: e.target.value }))}
                  placeholder="Or paste ANY website image URL (Pexels, Google, Pixabay, Cloudinary, etc.)..."
                  className="flex-1 min-w-0 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                />
              </div>
              <input
                type="text"
                value={form.coverAlt || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, coverAlt: e.target.value }))}
                placeholder="Cover Image ALT text (SEO description, optional)..."
                className="w-full bg-[#05070B]/70 border border-white/10 focus:border-cyan-400 rounded-xl px-4 py-2 text-xs text-slate-300 placeholder:text-slate-500 outline-none"
              />
            </div>

            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  setEditorStep('sections');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-200 cursor-pointer"
              >
                Next: Content &amp; Sections
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
              </div>
            )}

            {editorStep === 'sections' && (
              <div className="space-y-5">
            {/* KEY TAKEAWAYS BOX (Exact cyan template box) */}
            <div className="glass-card rounded-2xl p-4 sm:p-7 border border-cyan-500/25 bg-cyan-500/[0.03] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
                  <Sparkles className="w-4 h-4" />
                  Key Takeaways
                </div>
                <button
                  type="button"
                  onClick={addTakeaway}
                  className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add takeaway
                </button>
              </div>
              <div className="space-y-2.5">
                {form.keyTakeaways.map((point, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                    <input
                      type="text"
                      value={point}
                      onChange={(e) => updateTakeaway(idx, e.target.value)}
                      placeholder={`Key takeaway #${idx + 1} (optional)`}
                      className="flex-1 min-w-0 bg-[#05070B]/80 border border-white/10 focus:border-cyan-400 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                    {form.keyTakeaways.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTakeaway(idx)}
                        className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* NUMBERED ARTICLE SECTIONS (01, 02...) */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                  Article Sections
                </div>
                <button
                  type="button"
                  onClick={addSection}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Section
                </button>
              </div>

                {form.sections.map((section, idx) => {
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl bg-white/[0.02] border border-white/10 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono text-cyan-400">
                          SECTION {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 rounded-lg bg-white/[0.04] text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === form.sections.length - 1}
                            className="p-1.5 rounded-lg bg-white/[0.04] text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          {form.sections.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeSection(idx)}
                              className="p-1.5 rounded-lg bg-white/[0.04] text-slate-400 hover:text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                              title="Delete section"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                          Section Heading
                        </label>
                        <input
                          type="text"
                          value={section.heading}
                          onChange={(e) => updateSection(idx, 'heading', e.target.value)}
                          placeholder="e.g., Why Automation Matters"
                          className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm font-semibold text-white placeholder:text-slate-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                          Article Content
                        </label>
                        <textarea
                          rows={4}
                          value={section.body}
                          onChange={(e) => updateSection(idx, 'body', e.target.value)}
                          placeholder="Write your paragraphs here (press Enter twice to start a new paragraph)..."
                          className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                        />
                        {/* 1-Click Inline Internal Link Inserter */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[10px] font-mono text-cyan-400 inline-flex items-center gap-1 mr-1">
                            <Link2 className="w-3 h-3" />
                            Insert Internal Link:
                          </span>
                          {[
                            ...INTERNAL_SITE_PAGES.slice(0, 6).map((p) => ({ label: p.label, url: p.url })),
                            ...blogs
                              .filter((b) => b.status === 'published' && b._id !== editingId && b.slug)
                              .slice(0, 3)
                              .map((b) => ({ label: b.title, url: `/blog/${b.slug}` })),
                          ].map((lnk) => (
                            <button
                              key={`${idx}-${lnk.url}`}
                              type="button"
                              onClick={() => {
                                const md = `[${lnk.label}](${lnk.url})`;
                                const cur = (section.body || '').trim();
                                updateSection(idx, 'body', cur ? `${cur} ${md}` : md);
                                setForm((prev) => {
                                  const exists = (prev.internalLinks || []).some((x) => x.url === lnk.url);
                                  if (exists) return prev;
                                  return {
                                    ...prev,
                                    internalLinks: [...(prev.internalLinks || []), { label: lnk.label, url: lnk.url }],
                                  };
                                });
                                showNotice('success', `Inserted link to "${lnk.label}"`);
                              }}
                              className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-cyan-400/50 text-[10px] text-slate-300 hover:text-cyan-300 cursor-pointer truncate max-w-[170px]"
                              title={`Insert [${lnk.label}](${lnk.url})`}
                            >
                              + {lnk.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Rich Block Toggles */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {[
                          { key: 'sub', label: '+ H3 Subheading', active: Boolean(openExtras[`${idx}-sub`] || (section.subSections && section.subSections.length > 0)) },
                          { key: 'table', label: '+ Comparison / Table', active: Boolean(openExtras[`${idx}-table`] || section.tableText) },
                          { key: 'bullets', label: '+ Checklist / Bullets', active: Boolean(openExtras[`${idx}-bullets`] || section.bulletText) },
                          { key: 'image', label: `+ Photos (${(section.image ? 1 : 0) + (section.extraImages?.length || 0)})`, active: Boolean(openExtras[`${idx}-image`] || section.image || (section.extraImages && section.extraImages.length > 0)) },
                          { key: 'related', label: '+ Related Blog Box', active: Boolean(openExtras[`${idx}-related`] || section.relatedLink?.url) },
                          { key: 'callout', label: '+ Pro Tip Box', active: Boolean(openExtras[`${idx}-callout`] || section.callout) },
                          { key: 'metrics', label: '+ Metrics Cards', active: Boolean(openExtras[`${idx}-metrics`] || section.metricsText) },
                          { key: 'quote', label: '+ Highlight Quote', active: Boolean(openExtras[`${idx}-quote`] || section.quote) },
                          { key: 'code', label: '+ Code / Config', active: Boolean(openExtras[`${idx}-code`] || section.code) },
                        ].map((blk) => (
                          <button
                            key={blk.key}
                            type="button"
                            onClick={() =>
                              setOpenExtras((prev) => ({
                                ...prev,
                                [`${idx}-${blk.key}`]: !blk.active,
                              }))
                            }
                            className={`px-3 py-1 rounded-full text-[11px] font-mono border transition-colors cursor-pointer ${
                              blk.active
                                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                                : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                            }`}
                          >
                            {blk.label}
                          </button>
                        ))}
                      </div>

                      {(openExtras[`${idx}-sub`] || (section.subSections && section.subSections.length > 0)) && (
                        <div className="space-y-3 rounded-xl bg-[#05070B]/60 border border-cyan-500/20 p-3.5">
                          <div className="flex items-center justify-between">
                            <label className="text-[11px] font-mono text-cyan-300">H3 Subheadings (Steps, Tips, Mistakes)</label>
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(idx, 'subSections', [
                                  ...(section.subSections || []),
                                  { heading: '', body: '' },
                                ])
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-400 hover:text-white cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Add H3
                            </button>
                          </div>
                          {(section.subSections || []).map((sub, subIdx) => (
                            <div key={subIdx} className="space-y-2 border-l-2 border-cyan-500/40 pl-3">
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={sub.heading}
                                  onChange={(e) => {
                                    const next = [...(section.subSections || [])];
                                    next[subIdx] = { ...next[subIdx], heading: e.target.value };
                                    updateSection(idx, 'subSections', next);
                                  }}
                                  placeholder={`H3 Subheading #${subIdx + 1}...`}
                                  className="flex-1 min-w-0 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs font-semibold text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSection(
                                      idx,
                                      'subSections',
                                      (section.subSections || []).filter((_, i) => i !== subIdx)
                                    )
                                  }
                                  className="text-slate-400 hover:text-rose-300 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <textarea
                                rows={2}
                                value={sub.body}
                                onChange={(e) => {
                                  const next = [...(section.subSections || [])];
                                  next[subIdx] = { ...next[subIdx], body: e.target.value };
                                  updateSection(idx, 'subSections', next);
                                }}
                                placeholder="Details for this H3 subheading..."
                                className="w-full bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {(openExtras[`${idx}-table`] || section.tableText) && (
                        <div className="space-y-2 rounded-xl bg-[#05070B]/60 border border-white/10 p-3.5">
                          <label className="text-[11px] font-mono text-cyan-300">
                            Comparison / Budget / Timeline Table (Separate columns with | )
                          </label>
                          <input
                            type="text"
                            value={section.tableTitle || ''}
                            onChange={(e) => updateSection(idx, 'tableTitle', e.target.value)}
                            placeholder="Table Title (e.g., Manual vs Automated Comparison)"
                            className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
                          />
                          <textarea
                            rows={4}
                            value={section.tableText || ''}
                            onChange={(e) => updateSection(idx, 'tableText', e.target.value)}
                            placeholder={'Column 1 | Column 2 | Column 3\nRow 1 A | Row 1 B | Row 1 C\nRow 2 A | Row 2 B | Row 2 C'}
                            className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-lg px-3 py-2 text-xs font-mono text-cyan-200 placeholder:text-slate-500 outline-none"
                          />
                        </div>
                      )}

                      {(openExtras[`${idx}-bullets`] || section.bulletText) && (
                        <div className="space-y-1">
                          <label className="text-[11px] font-mono text-slate-400">Bullet Points (one per line)</label>
                          <textarea
                            rows={2}
                            value={section.bulletText}
                            onChange={(e) => updateSection(idx, 'bulletText', e.target.value)}
                            placeholder="Enter one bullet point per line..."
                            className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-500 outline-none"
                          />
                        </div>
                      )}

                      {(openExtras[`${idx}-quote`] || section.quote) && (
                        <div className="space-y-1">
                          <label className="text-[11px] font-mono text-slate-400">Highlight Quote</label>
                          <input
                            type="text"
                            value={section.quote}
                            onChange={(e) => updateSection(idx, 'quote', e.target.value)}
                            placeholder="Memorable founder quote or insight..."
                            className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-xs italic text-white placeholder:text-slate-500 outline-none"
                          />
                        </div>
                      )}

                      {(openExtras[`${idx}-image`] || section.image || (section.extraImages && section.extraImages.length > 0)) && (
                        <div className="space-y-3 rounded-xl bg-[#05070B]/60 border border-cyan-500/20 p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="text-[11px] font-mono text-cyan-300">
                              Section Photos &amp; Gallery (Add 1 or multiple extra photos)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(idx, 'extraImages', [
                                  ...(section.extraImages || []),
                                  { url: '', alt: '', caption: '' },
                                ])
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 hover:bg-cyan-500/25 text-[11px] font-mono text-cyan-300 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Add Extra Photo
                            </button>
                          </div>

                          {/* Primary Section Photo */}
                          <div className="space-y-2">
                            <div className="flex flex-col sm:flex-row gap-2">
                              <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300 cursor-pointer shrink-0">
                                <Upload className="w-3.5 h-3.5" />
                                Upload Photo #1
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (!f) return;
                                    try {
                                      const dataUrl = await compressImageFile(f, 1280, 0.85);
                                      updateSection(idx, 'image', dataUrl);
                                    } catch {
                                      showNotice('error', 'Could not optimize section image.');
                                    }
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              <input
                                type="url"
                                value={section.image || ''}
                                onChange={(e) => updateSection(idx, 'image', e.target.value)}
                                placeholder="Paste image URL or upload..."
                                className="flex-1 min-w-0 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none"
                              />
                            </div>
                            <div className="grid sm:grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={section.imageAlt || ''}
                                onChange={(e) => updateSection(idx, 'imageAlt', e.target.value)}
                                placeholder="Descriptive ALT text (for SEO & accessibility)..."
                                className="w-full bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs text-slate-300 placeholder:text-slate-500 outline-none"
                              />
                              <input
                                type="text"
                                value={section.imageCaption || ''}
                                onChange={(e) => updateSection(idx, 'imageCaption', e.target.value)}
                                placeholder="Optional visible caption..."
                                className="w-full bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs text-slate-300 placeholder:text-slate-500 outline-none"
                              />
                            </div>
                          </div>

                          {/* Unlimited Extra Photos in this Section */}
                          {(section.extraImages || []).map((exImg, exIdx) => (
                            <div
                              key={exIdx}
                              className="space-y-2 pt-2.5 border-t border-white/10"
                            >
                              <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
                                <span>Extra Photo #{exIdx + 2}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSection(
                                      idx,
                                      'extraImages',
                                      (section.extraImages || []).filter((_, i) => i !== exIdx)
                                    )
                                  }
                                  className="text-slate-400 hover:text-rose-300 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300 cursor-pointer shrink-0">
                                  <Upload className="w-3.5 h-3.5" />
                                  Upload
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const f = e.target.files?.[0];
                                      if (!f) return;
                                      try {
                                        const dataUrl = await compressImageFile(f, 1280, 0.85);
                                        const next = [...(section.extraImages || [])];
                                        next[exIdx] = { ...next[exIdx], url: dataUrl };
                                        updateSection(idx, 'extraImages', next);
                                      } catch {
                                        showNotice('error', 'Could not optimize extra photo.');
                                      }
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                                <input
                                  type="url"
                                  value={exImg.url || ''}
                                  onChange={(e) => {
                                    const next = [...(section.extraImages || [])];
                                    next[exIdx] = { ...next[exIdx], url: e.target.value };
                                    updateSection(idx, 'extraImages', next);
                                  }}
                                  placeholder="Paste extra image URL..."
                                  className="flex-1 min-w-0 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none"
                                />
                              </div>
                              <div className="grid sm:grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={exImg.alt || ''}
                                  onChange={(e) => {
                                    const next = [...(section.extraImages || [])];
                                    next[exIdx] = { ...next[exIdx], alt: e.target.value };
                                    updateSection(idx, 'extraImages', next);
                                  }}
                                  placeholder="SEO ALT text..."
                                  className="w-full bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs text-slate-300 placeholder:text-slate-500 outline-none"
                                />
                                <input
                                  type="text"
                                  value={exImg.caption || ''}
                                  onChange={(e) => {
                                    const next = [...(section.extraImages || [])];
                                    next[exIdx] = { ...next[exIdx], caption: e.target.value };
                                    updateSection(idx, 'extraImages', next);
                                  }}
                                  placeholder="Photo caption (optional)..."
                                  className="w-full bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs text-slate-300 placeholder:text-slate-500 outline-none"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Mid-Article Inline "Related Blog / Page" Banner Builder */}
                      {(openExtras[`${idx}-related`] || section.relatedLink?.url) && (
                        <div className="space-y-2.5 rounded-xl bg-[#05070B]/60 border border-cyan-500/20 p-3.5">
                          <div className="flex items-center justify-between">
                            <label className="text-[11px] font-mono text-cyan-300">
                              Mid-Article &ldquo;Related Read&rdquo; Internal Link Banner
                            </label>
                            {section.relatedLink?.url && (
                              <button
                                type="button"
                                onClick={() => updateSection(idx, 'relatedLink', { label: '', url: '' })}
                                className="text-[10px] font-mono text-rose-300 hover:underline cursor-pointer"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          <div className="grid sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={section.relatedLink?.label || ''}
                              onChange={(e) =>
                                updateSection(idx, 'relatedLink', {
                                  ...(section.relatedLink || {}),
                                  label: e.target.value,
                                })
                              }
                              placeholder="Related blog / page title..."
                              className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
                            />
                            <input
                              type="text"
                              value={section.relatedLink?.url || ''}
                              onChange={(e) =>
                                updateSection(idx, 'relatedLink', {
                                  ...(section.relatedLink || {}),
                                  url: e.target.value,
                                })
                              }
                              placeholder="/blog/slug or /expertise"
                              className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-300 outline-none"
                            />
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              ...INTERNAL_SITE_PAGES.slice(0, 5).map((p) => ({ label: p.label, url: p.url })),
                              ...blogs
                                .filter((b) => b.status === 'published' && b._id !== editingId && b.slug)
                                .slice(0, 4)
                                .map((b) => ({ label: b.title, url: `/blog/${b.slug}` })),
                            ].map((opt) => (
                              <button
                                key={`${idx}-rel-${opt.url}`}
                                type="button"
                                onClick={() =>
                                  updateSection(idx, 'relatedLink', { label: opt.label, url: opt.url })
                                }
                                className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 hover:border-cyan-400/50 text-[10px] text-slate-300 hover:text-cyan-300 cursor-pointer truncate max-w-[190px]"
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {(openExtras[`${idx}-callout`] || section.callout) && (
                        <div className="space-y-1">
                          <label className="text-[11px] font-mono text-amber-300">Pro Tip / Callout Box</label>
                          <textarea
                            rows={2}
                            value={section.callout || ''}
                            onChange={(e) => updateSection(idx, 'callout', e.target.value)}
                            placeholder="Key warning, tip, or checklist highlight..."
                            className="w-full bg-[#05070B] border border-amber-400/25 focus:border-amber-400 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-500 outline-none"
                          />
                        </div>
                      )}

                      {(openExtras[`${idx}-metrics`] || section.metricsText) && (
                        <div className="space-y-1">
                          <label className="text-[11px] font-mono text-cyan-300">
                            Metrics Cards (Value | Label — one per line)
                          </label>
                          <textarea
                            rows={2}
                            value={section.metricsText || ''}
                            onChange={(e) => updateSection(idx, 'metricsText', e.target.value)}
                            placeholder={'120+ hrs | Saved Monthly\n4.1x | Campaign ROAS\n< 60s | Lead Response'}
                            className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-xs font-mono text-white placeholder:text-slate-500 outline-none"
                          />
                        </div>
                      )}

                      {(openExtras[`${idx}-code`] || section.code) && (
                        <div className="space-y-1">
                          <label className="text-[11px] font-mono text-slate-300">Code / JSON / Prompt Snippet</label>
                          <textarea
                            rows={3}
                            value={section.code || ''}
                            onChange={(e) => updateSection(idx, 'code', e.target.value)}
                            placeholder="Paste code, n8n JSON, or AI prompt template..."
                            className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-xs font-mono text-cyan-200 placeholder:text-slate-500 outline-none"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditorStep('basics');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-300 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back: Basics &amp; Cover
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorStep('faq');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-200 cursor-pointer"
                >
                  Next: FAQs &amp; Summary
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              </div>
            )}

            {editorStep === 'faq' && (
              <div className="space-y-5">
              {/* FAQ ACCORDION BUILDER */}
              <div className="glass-card rounded-3xl p-6 sm:p-7 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                      Frequently Asked Questions (Optional)
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Add Q&amp;A items for long-form guides &amp; SEO.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, faqs: [...(prev.faqs || []), { q: '', a: '' }] }))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/15 hover:border-cyan-400/50 text-xs font-medium text-cyan-300 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add FAQ
                  </button>
                </div>

                {(form.faqs || []).length > 0 && (
                  <div className="space-y-3">
                    {(form.faqs || []).map((faq, fIdx) => (
                      <div key={fIdx} className="rounded-2xl bg-[#05070B]/60 border border-white/10 p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono text-cyan-400">FAQ #{fIdx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                faqs: prev.faqs.filter((_, i) => i !== fIdx),
                              }))
                            }
                            className="text-slate-400 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={faq.q}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              faqs: prev.faqs.map((item, i) =>
                                i === fIdx ? { ...item, q: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Question..."
                          className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2 text-xs font-semibold text-white placeholder:text-slate-500 outline-none"
                        />
                        <textarea
                          rows={2}
                          value={faq.a}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              faqs: prev.faqs.map((item, i) =>
                                i === fIdx ? { ...item, a: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Answer..."
                          className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder:text-slate-500 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CONCLUSION SUMMARY */}
              <div className="glass-card rounded-3xl p-6 sm:p-7 border border-white/10 space-y-4">
                <div className="space-y-2.5">
                  <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                    Conclusion Summary
                  </div>
                  <textarea
                    rows={3}
                    value={form.conclusion || ''}
                    onChange={(e) => setForm((prev) => ({ ...prev, conclusion: e.target.value }))}
                    placeholder="Summarize key takeaways and guide the reader to the next step (Strategy Call / Consultation)..."
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="text-xs font-mono uppercase tracking-widest text-slate-300">
                    Sources &amp; Citations (E-E-A-T Authority — one per line, optional)
                  </div>
                  <textarea
                    rows={2}
                    value={form.sources || ''}
                    onChange={(e) => setForm((prev) => ({ ...prev, sources: e.target.value }))}
                    placeholder={'e.g., [Google Search Central SEO Guide](https://developers.google.com/search/docs)\nn8n Official Documentation (https://docs.n8n.io)'}
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditorStep('sections');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-300 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back: Sections
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorStep('seo');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-200 cursor-pointer"
                >
                  Next: Links &amp; SEO
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              </div>
            )}

            {editorStep === 'seo' && (
              <div className="space-y-5">
              {/* INTERNAL LINKS & RELATED READING */}
              <div className="glass-card rounded-3xl p-4 sm:p-7 border border-cyan-500/20 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
                      <Link2 className="w-4 h-4" />
                      Internal Linking &amp; Related Pages
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Click any site page or blog below to attach it, or copy its `[Label](/url)` link to paste inside any paragraph.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        internalLinks: [...(prev.internalLinks || []), { label: '', url: '' }],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/15 hover:border-cyan-400/50 text-xs font-medium text-cyan-300 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Custom Link
                  </button>
                </div>

                {/* Quick Site Page Chips */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Quick Add Site Pages
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {INTERNAL_SITE_PAGES.map((p) => {
                      const added = (form.internalLinks || []).some((l) => l.url === p.url);
                      return (
                        <button
                          key={p.url}
                          type="button"
                          onClick={() => {
                            if (added) return;
                            setForm((prev) => ({
                              ...prev,
                              internalLinks: [...(prev.internalLinks || []), { label: p.label, url: p.url }],
                            }));
                            showNotice('success', `Added internal link: ${p.label}`);
                          }}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors cursor-pointer ${
                            added
                              ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-300'
                              : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                          }`}
                        >
                          {added ? '✓ ' : '+ '}
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Other Published Blogs Chips */}
                {blogs.filter((b) => b._id !== editingId && b.slug !== form.slug).length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      Link to Your Other Blogs
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {blogs
                        .filter((b) => b._id !== editingId && b.slug !== form.slug)
                        .slice(0, 6)
                        .map((b) => {
                          const url = `/blog/${b.slug}`;
                          const added = (form.internalLinks || []).some((l) => l.url === url);
                          return (
                            <button
                              key={b._id}
                              type="button"
                              onClick={() => {
                                if (added) return;
                                setForm((prev) => ({
                                  ...prev,
                                  internalLinks: [...(prev.internalLinks || []), { label: b.title, url }],
                                }));
                                showNotice('success', `Linked blog: ${b.title}`);
                              }}
                              className={`px-2.5 py-1 rounded-full text-[11px] border max-w-full sm:max-w-[260px] truncate transition-colors cursor-pointer ${
                                added
                                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                  : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                              }`}
                            >
                              {added ? '✓ ' : '+ '}
                              {b.title}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Selected Internal Links List */}
                {(form.internalLinks || []).length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    {(form.internalLinks || []).map((lnk, lIdx) => (
                      <div key={lIdx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="text"
                          value={lnk.label}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              internalLinks: prev.internalLinks.map((item, i) =>
                                i === lIdx ? { ...item, label: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="Link text (e.g., AI Services)"
                          className="flex-1 min-w-0 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white outline-none"
                        />
                        <input
                          type="text"
                          value={lnk.url}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              internalLinks: prev.internalLinks.map((item, i) =>
                                i === lIdx ? { ...item, url: e.target.value } : item
                              ),
                            }))
                          }
                          placeholder="/expertise or /blog/slug"
                          className="flex-1 min-w-0 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 outline-none"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(`[${lnk.label}](${lnk.url})`);
                                showNotice('success', `Copied inline link: [${lnk.label}](${lnk.url})`);
                              } catch {
                                // ignore
                              }
                            }}
                            className="px-2.5 py-2 rounded-lg bg-white/[0.05] border border-white/10 hover:border-cyan-400/40 text-[11px] font-mono text-cyan-300 cursor-pointer shrink-0"
                            title="Copy markdown link to paste in any paragraph"
                          >
                            Copy
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                internalLinks: prev.internalLinks.filter((_, i) => i !== lIdx),
                              }))
                            }
                            className="p-2 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tags, Custom URL, SEO Meta & Live Google SERP Analyzer */}
              <div className="glass-card rounded-3xl p-5 sm:p-7 border border-cyan-500/20 space-y-5">
                {(() => {
                  const effTitle = (form.seoTitle || form.title || '').trim();
                  const effDesc = (form.seoDescription || form.excerpt || '').trim();
                  const tagCount = String(form.tags || '')
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean).length;
                  const sectionCount = form.sections.filter((s) => (s.heading || '').trim()).length;
                  const faqCount = form.faqs.filter((f) => (f.q || '').trim() && (f.a || '').trim()).length;
                  const linkCount = (form.internalLinks || []).filter((l) => (l.label || '').trim() && (l.url || '').trim()).length;
                  const checks = [
                    { label: 'SEO Title (30–65 chars)', ok: effTitle.length >= 30 && effTitle.length <= 70 },
                    { label: 'Meta Desc (110–165 chars)', ok: effDesc.length >= 100 && effDesc.length <= 170 },
                    { label: 'Clean URL Slug', ok: Boolean((form.slug || '').trim() && !form.slug.startsWith('blog-')) },
                    { label: 'Cover Image + ALT Text', ok: Boolean(form.coverImage?.trim() && form.coverAlt?.trim()) },
                    { label: '3+ Keywords / Tags', ok: tagCount >= 3 },
                    { label: '3+ H2 Article Sections', ok: sectionCount >= 3 },
                    { label: 'FAQ Schema Items', ok: faqCount >= 2 },
                    { label: '2+ Internal Links', ok: linkCount >= 2 },
                  ];
                  const passed = checks.filter((c) => c.ok).length;
                  const seoScore = Math.round((passed / checks.length) * 100);

                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
                          <div>
                            <div className="text-sm font-display font-bold text-white">
                              Search Engine Optimization (SEO), URL &amp; CTA
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Auto-generates BlogPosting + FAQPage JSON-LD schema &amp; adds to /sitemap.xml
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-mono font-semibold border ${
                            seoScore >= 80
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : seoScore >= 50
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                              : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                          }`}
                        >
                          SEO Score: {seoScore}% ({passed}/{checks.length})
                        </span>
                      </div>

                      {/* SEO Meta Title & Description */}
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <label className="text-slate-300">SEO Meta Title (Optional Override)</label>
                            <span className={`font-mono text-[10px] ${effTitle.length > 65 ? 'text-amber-300' : 'text-cyan-400'}`}>
                              {effTitle.length}/60 chars
                            </span>
                          </div>
                          <input
                            type="text"
                            value={form.seoTitle || ''}
                            onChange={(e) => setForm((prev) => ({ ...prev, seoTitle: e.target.value }))}
                            placeholder={form.title || 'Defaults to your Blog Title...'}
                            className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <label className="text-slate-300">SEO Meta Description (Optional Override)</label>
                            <span className={`font-mono text-[10px] ${effDesc.length > 165 ? 'text-amber-300' : 'text-cyan-400'}`}>
                              {effDesc.length}/160 chars
                            </span>
                          </div>
                          <input
                            type="text"
                            value={form.seoDescription || ''}
                            onChange={(e) => setForm((prev) => ({ ...prev, seoDescription: e.target.value }))}
                            placeholder={form.excerpt ? `${form.excerpt.slice(0, 60)}...` : 'Defaults to your Short Summary...'}
                            className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                          />
                        </div>
                      </div>

                      {/* Google SERP Preview + 8-Point SEO Audit */}
                      <div className="grid md:grid-cols-12 gap-4 items-start">
                        <div className="md:col-span-6 rounded-2xl bg-[#05070B]/80 border border-white/10 p-4 space-y-1.5">
                          <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                            Google Search Result Preview
                          </div>
                          <div className="text-[11px] font-mono text-emerald-400 truncate">
                            https://infotivesolutions.com/blog/{previewBlog.slug}
                          </div>
                          <div className="text-sm font-semibold text-blue-400 leading-snug line-clamp-1">
                            {effTitle || 'Your SEO Blog Headline'}
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                            {effDesc || 'Write a concise summary or custom meta description to boost click-through rate on Google.'}
                          </p>
                        </div>

                        <div className="md:col-span-6 grid grid-cols-2 gap-1.5 text-[11px]">
                          {checks.map((c) => (
                            <div
                              key={c.label}
                              className={`px-2.5 py-1.5 rounded-xl border truncate ${
                                c.ok
                                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                                  : 'bg-white/[0.03] border-white/10 text-slate-400'
                              }`}
                            >
                              {c.ok ? '✓ ' : '○ '}
                              {c.label}
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  );
                })()}

                <div className="grid sm:grid-cols-3 gap-4 pt-1 border-t border-white/10">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">URL Slug</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                      }}
                      placeholder="auto-generated-from-title"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-xs font-mono text-cyan-300 placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">Tags / Keywords (comma-separated)</label>
                    <input
                      type="text"
                      value={form.tags}
                      onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))}
                      placeholder="AI Agents, n8n, Growth"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300">Read Time</label>
                    <input
                      type="text"
                      value={form.readTime}
                      onChange={(e) => setForm((prev) => ({ ...prev, readTime: e.target.value }))}
                      placeholder="Auto calculated"
                      className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={form.ctaHeading}
                    onChange={(e) => setForm((prev) => ({ ...prev, ctaHeading: e.target.value }))}
                    placeholder="Custom CTA Heading (optional)"
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                  <input
                    type="text"
                    value={form.ctaText}
                    onChange={(e) => setForm((prev) => ({ ...prev, ctaText: e.target.value }))}
                    placeholder="Custom CTA Subtext (optional)"
                    className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditorStep('faq');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-300 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back: FAQs &amp; Summary
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-200 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Full Page Preview
                </button>
              </div>
              </div>
            )}
            </div>

            {/* Right: Compact Sticky Card Preview + Readiness + Publish */}
            <aside className="lg:col-span-4 lg:sticky lg:top-20 min-w-0">
              <div className="glass-card rounded-3xl p-4 sm:p-5 border border-cyan-500/25 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                    Card Preview
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Sync
                  </span>
                </div>

                <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#070B14]">
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    <BlogCover
                      src={form.coverImage}
                      alt={form.title}
                      category={form.category}
                      priority
                    />
                  </div>
                  <div className="p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-cyan-400 truncate max-w-[65%]">{form.category}</span>
                      <span className="text-slate-400 shrink-0">
                        {form.readTime || previewBlog.readTime}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-white leading-snug line-clamp-2">
                      {form.title || 'Your blog headline will appear here'}
                    </h3>
                    <p className="text-[11px] text-slate-400 line-clamp-2">
                      {form.excerpt || 'Your short summary fills right here on the blog card.'}
                    </p>
                  </div>
                </div>

                {/* Publish Readiness Checklist */}
                <div className="grid grid-cols-4 gap-1.5 text-[10px] font-mono">
                  {[
                    { label: 'Title', ok: Boolean(form.title.trim()) },
                    { label: 'Summary', ok: Boolean(form.excerpt.trim()) },
                    { label: 'Cover', ok: Boolean(form.coverImage.trim()) },
                    { label: 'Body', ok: form.sections.some((s) => s.heading?.trim() || s.body?.trim()) },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`px-2 py-1 rounded-lg border text-center truncate ${
                        item.ok
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-white/[0.03] border-white/10 text-slate-400'
                      }`}
                    >
                      {item.ok ? '✓ ' : '• '}
                      {item.label}
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-0.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave('published')}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs sm:text-sm font-semibold hover:opacity-95 disabled:opacity-60 cursor-pointer"
                    >
                      {saving
                        ? 'Saving...'
                        : editingId
                        ? 'Update Live'
                        : 'Publish Live'}
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave('draft')}
                      className="w-full py-2.5 px-3 rounded-xl bg-white/[0.05] border border-white/15 hover:border-amber-400/50 text-xs sm:text-sm font-medium text-slate-200 cursor-pointer"
                    >
                      Save Draft
                    </button>
                  </div>

                  {/* Compact Schedule Publish */}
                  <div className="rounded-xl bg-[#05070B]/70 border border-purple-500/25 p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-mono text-purple-300">
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="w-3 h-3" />
                        Schedule Auto-Live
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="datetime-local"
                        value={form.scheduledFor || ''}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, scheduledFor: e.target.value }))
                        }
                        className="flex-1 min-w-0 bg-[#070B14] border border-white/15 focus:border-purple-400 rounded-lg px-2 py-1.5 text-[11px] text-white outline-none"
                      />
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSave('scheduled')}
                        className="px-2.5 py-1.5 rounded-lg bg-purple-500/20 border border-purple-400/40 hover:bg-purple-500/30 text-[11px] font-semibold text-purple-200 cursor-pointer shrink-0"
                      >
                        Set
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('preview')}
                      className="text-[11px] font-mono text-cyan-300 hover:underline cursor-pointer"
                    >
                      Full Page Preview →
                    </button>
                    <span className="text-[10px] font-mono text-slate-400 truncate max-w-[155px]" title={`/blog/${previewBlog.slug}`}>
                      /blog/{previewBlog.slug}
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
          </div>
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
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredHistory.map((blog) => {
                  const secCount = Array.isArray(blog.sections) ? blog.sections.length : 0;
                  const faqCount = Array.isArray(blog.faqs) ? blog.faqs.length : 0;
                  const tagCount = Array.isArray(blog.tags) ? blog.tags.length : 0;
                  const hasSeo = Boolean(blog.seoTitle || blog.seoDescription || tagCount > 0);
                  return (
                    <div
                      key={blog._id || blog.slug}
                      className="glass-card rounded-3xl overflow-hidden border border-white/10 hover:border-cyan-400/35 transition-colors flex flex-col"
                    >
                      {/* Visual Cover Preview */}
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#070B14]">
                        <BlogCover
                          src={blog.coverImage}
                          alt={blog.title}
                          category={blog.category}
                          fitMode="smart"
                        />
                        <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                          <span
                            className={`px-2.5 py-0.5 rounded-full border backdrop-blur-md ${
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
                        <div className="absolute top-3 right-3 z-20 px-2.5 py-0.5 rounded-full bg-black/65 border border-white/15 text-[10px] font-mono text-cyan-200 backdrop-blur-md inline-flex items-center gap-1">
                          <Eye className="w-3 h-3 text-cyan-400" />
                          {blog.views || 0}
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 truncate max-w-[60%]">
                              {blog.category || 'AI & Automation'}
                            </span>
                            <span className="text-slate-400">{blog.readTime || '5 min read'}</span>
                          </div>

                          <h3 className="font-display text-lg font-bold text-white leading-snug line-clamp-2">
                            {blog.title}
                          </h3>

                          {blog.excerpt && (
                            <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                              {blog.excerpt}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-mono">
                            <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-slate-300">
                              {secCount} Sections
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-slate-300">
                              {faqCount} FAQs
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md border ${
                                hasSeo
                                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                                  : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                              }`}
                            >
                              {hasSeo ? 'SEO Ready' : 'Add SEO'}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-3 border-t border-white/10">
                          <div className="rounded-xl bg-white/[0.025] border border-white/[0.07] p-2.5 space-y-1 text-[11px] font-mono text-slate-400">
                            <div className="text-cyan-300 truncate">
                              Uploaded by: {blog.uploadedBy || 'Avinash Gour'}
                              {blog.uploadedByRole && blog.uploadedByRole !== 'admin' ? ' (Editor)' : ' (Admin)'}
                            </div>
                            <div className="text-slate-300 truncate" title={`/blog/${blog.slug}`}>
                              /blog/{blog.slug}
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] text-slate-400">
                              <span>Pub: {blog.publishedAt}</span>
                              {blog.updatedAt && (
                                <span>
                                  Saved: {new Date(blog.updatedAt).toLocaleDateString('en-IN')}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Symmetrical 2-Row Action Grid (Zero orphan buttons) */}
                          <div className="space-y-1.5">
                            <div className="grid grid-cols-3 gap-1.5">
                              <button
                                type="button"
                                onClick={() => startEdit(blog)}
                                className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/30 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-200 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Edit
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
                                className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs text-slate-200 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-cyan-400" /> Preview
                              </button>
                              <Link
                                to={`/blog/${blog.slug}`}
                                target="_blank"
                                className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs text-cyan-300"
                              >
                                <ExternalLink className="w-3.5 h-3.5" /> View
                              </Link>
                            </div>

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
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(blog)}
                                  className="py-1.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs text-slate-200 cursor-pointer"
                                >
                                  {blog.status === 'published' ? 'Move to Draft' : 'Publish'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(blog._id)}
                                  className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-xs text-rose-300 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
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
                Exact preview of the fixed Blog Template — every uploaded article uses this same UI automatically.
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className="underline hover:text-white cursor-pointer"
              >
                ← Back to Editor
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
