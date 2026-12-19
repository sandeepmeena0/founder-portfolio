export const BLOG_CATEGORIES = [
  'AI & Automation',
  'Web Development',
  'Digital Marketing',
  'Video Production',
  'Case Notes',
  'Growth Strategy',
];

export const COVER_PRESETS = [
  {
    label: 'AI Systems',
    url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=80',
  },
  {
    label: 'Automation Flow',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80',
  },
  {
    label: 'Web Engineering',
    url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1400&q=80',
  },
  {
    label: 'Marketing Growth',
    url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80',
  },
  {
    label: 'Video Studio',
    url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1400&q=80',
  },
];

export const DEFAULT_SEED_BLOGS = [
  {
    _id: 'seed-ai-agents-operations',
    slug: 'autonomous-ai-agents-save-100-hours-month',
    title: 'How Autonomous AI Agents Save Growing Teams 100+ Hours Every Month',
    category: 'AI & Automation',
    excerpt:
      'A practical breakdown of how we replace repetitive CRM syncing, lead triage, and internal handoffs using n8n, RAG agents, and reliable human-in-the-loop checkpoints.',
    coverImage:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=80',
    author: 'Avinash Gour',
    authorRole: 'Founder & CEO, Infotive Solutions',
    readTime: '6 min read',
    tags: ['AI Agents', 'n8n', 'Operations', 'ROI'],
    publishedAt: 'Dec 18, 2026',
    status: 'published',
    featured: true,
    views: 0,
    keyTakeaways: [
      'Start with high-frequency, rule-heavy workflows like lead qualification and CRM updates before automating complex judgment calls.',
      'Combine deterministic automation (n8n / Make) with LLM reasoning only where unstructured text or voice needs understanding.',
      'Always build exception alerts in Slack or WhatsApp so your team keeps full control over edge cases.',
    ],
    sections: [
      {
        heading: 'Where most teams lose hidden hours every week',
        body: 'Before writing a single prompt, we audit how inquiries, quotes, and client updates actually move across your company. In most growing agencies and B2B brands, staff spend 25–35% of their week copying details between forms, spreadsheets, CRM pipelines, and chat threads.',
        bulletPoints: [
          'Unanswered leads sitting in email inboxes after business hours',
          'Manual HubSpot or GoHighLevel contact creation from WhatsApp and web forms',
          'Copy-pasting weekly status updates across Slack, Notion, and client emails',
        ],
        quote: '',
      },
      {
        heading: 'The 3-layer automation architecture we deploy',
        body: 'At Infotive Solutions, we avoid fragile one-off scripts. Every production system follows a clean three-layer blueprint: an event trigger, an AI decision layer, and a verified action layer with logging.',
        bulletPoints: [
          'Trigger Layer: Webhooks from Webflow, Meta Ads, WhatsApp Cloud API, or inbound email',
          'Reasoning Layer: RAG-grounded LLM agent trained only on your approved SOPs, pricing, and FAQs',
          'Action Layer: Structured CRM writes, calendar booking links, and instant owner alerts',
        ],
        quote:
          'Technology builds speed. Trust builds longevity. When AI and automation are designed with human judgment and transparency, businesses scale without losing their soul.',
      },
      {
        heading: 'How to roll out your first AI agent in 14 days',
        body: 'You do not need a six-month transformation roadmap. Pick one revenue-leaking bottleneck, launch a focused pilot with real metrics, measure response speed and hours saved, and only then expand to the next workflow.',
        bulletPoints: [
          'Week 1: Map triggers, edge cases, approved replies, and CRM fields',
          'Week 2: Build, stress-test with 30+ real scenarios, and deploy live with monitoring',
        ],
        quote: '',
      },
    ],
    ctaHeading: 'Want to map your highest-ROI automation?',
    ctaText:
      'Share your current bottleneck and Avinash Gour’s team will send back a step-by-step architecture plan within 24 hours.',
    createdAt: '2026-12-18T10:00:00.000Z',
    updatedAt: '2026-12-18T10:00:00.000Z',
  },
  {
    _id: 'seed-webflow-ai-lead-engine',
    slug: 'webflow-plus-ai-lead-qualification-engine',
    title: 'Turning Static Websites into 24/7 AI Lead Qualification Engines',
    category: 'Web Development',
    excerpt:
      'Why a fast design alone is no longer enough—and how wiring your Webflow or React site to instant AI follow-up doubles qualified strategy call bookings.',
    coverImage:
      'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1400&q=80',
    author: 'Avinash Gour',
    authorRole: 'Founder & CEO, Infotive Solutions',
    readTime: '5 min read',
    tags: ['Webflow', 'MERN', 'Conversion', 'CRO'],
    publishedAt: 'Dec 12, 2026',
    status: 'published',
    featured: false,
    views: 0,
    keyTakeaways: [
      'Speed-to-lead drops conversion sharply after the first 5 minutes—instant AI acknowledgment keeps intent warm.',
      'Structured hero messaging + interactive proof beats bloated multi-step brochure pages.',
      'Every form submission should automatically enrich, score, and route to the right team member.',
    ],
    sections: [
      {
        heading: 'The gap between traffic and booked calls',
        body: 'Many businesses invest heavily in SEO, Meta Ads, and reels only to send visitors to a passive contact form that replies 24 hours later. By then, the prospect has already messaged two competitors.',
        bulletPoints: [
          'Connect every landing page directly to CRM + instant WhatsApp/email confirmation',
          'Add an embedded AI advisor trained on your services to answer pre-call objections',
          'Track exact source attribution from ad click to closed deal',
        ],
        quote: '',
      },
      {
        heading: 'Design speed meets backend intelligence',
        body: 'Whether we build in Webflow for rapid marketing iteration or MERN for custom web applications, the front end is engineered for sub-second clarity while the backend handles enrichment, scheduling, and automated follow-up sequences.',
        bulletPoints: [],
        quote: 'A great website looks sharp on day one. An automated website compounds revenue every single month.',
      },
    ],
    ctaHeading: 'Need a high-converting website wired to AI?',
    ctaText: 'Let Infotive Solutions redesign your front door and automate every inquiry behind it.',
    createdAt: '2026-12-12T10:00:00.000Z',
    updatedAt: '2026-12-12T10:00:00.000Z',
  },
  {
    _id: 'seed-video-ads-whatsapp-funnel',
    slug: 'video-ads-whatsapp-automation-4x-roas-playbook',
    title: 'The Video Ads + WhatsApp Automation Playbook for Higher ROAS',
    category: 'Digital Marketing',
    excerpt:
      'How combining short-form product launch videos with automated Meta Ads follow-up and instant WhatsApp qualification closes leads faster with lower ad waste.',
    coverImage:
      'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1400&q=80',
    author: 'Avinash Gour',
    authorRole: 'Founder & CEO, Infotive Solutions',
    readTime: '4 min read',
    tags: ['Meta Ads', 'Video Production', 'WhatsApp', 'Funnels'],
    publishedAt: 'Dec 06, 2026',
    status: 'published',
    featured: false,
    views: 0,
    keyTakeaways: [
      'Creative hooks drive the majority of paid social performance—test 3–5 angles in the first 3 seconds.',
      'Pair click-to-WhatsApp ads with automated qualification scripts to stop losing night-time leads.',
      'Feed closed-deal outcomes back into Meta Conversions API so algorithms optimize for real buyers.',
    ],
    sections: [
      {
        heading: 'Why great creative fails without fast follow-up',
        body: 'We have audited dozens of ad accounts where the videos actually pulled strong click-through rates, yet ROAS stayed flat because leads waited hours for a human reply on WhatsApp or Instagram DMs.',
        bulletPoints: [
          'Instant greeting + interactive service picker within 3 seconds of message arrival',
          'Automatic budget/timeline qualification synced directly to Google Sheets or HubSpot',
          'Smart reminder nudges for warm prospects who opened the quote but did not book',
        ],
        quote: '',
      },
      {
        heading: 'Closing the creative-to-revenue loop',
        body: 'When our video production, performance marketing, and automation teams work under one roof, every hook, landing page, and follow-up message shares the same conversion goal.',
        bulletPoints: [],
        quote: '',
      },
    ],
    ctaHeading: 'Ready to connect ads, video & automation?',
    ctaText: 'Book a quick strategy call to review your creative pipeline and lead follow-up speed.',
    createdAt: '2026-12-06T10:00:00.000Z',
    updatedAt: '2026-12-06T10:00:00.000Z',
  },
];

const LOCAL_BLOGS_KEY = 'ag_blogs_history_v1';
const ADMIN_TOKEN_KEY = 'ag_admin_token';

export const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `blog-${Date.now()}`;

export const estimateReadTime = (blog = {}) => {
  const parts = [
    blog.title || '',
    blog.excerpt || '',
    ...(blog.keyTakeaways || []),
    ...((blog.sections || []).flatMap((s) => [s.heading || '', s.body || '', s.quote || '', ...(s.bulletPoints || [])])),
  ];
  const words = parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.ceil(words / 180));
  return `${mins} min read`;
};

export const formatBlogDate = (dateVal = new Date()) => {
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const getStoredToken = () => {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredToken = (token) => {
  try {
    if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
};

const readLocalStore = () => {
  try {
    const raw = localStorage.getItem(LOCAL_BLOGS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_BLOGS_KEY, JSON.stringify(DEFAULT_SEED_BLOGS));
      return DEFAULT_SEED_BLOGS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_SEED_BLOGS;
    // One-time cleanup of old placeholder view counts from initial seed blogs
    const fakeSeedViews = {
      'seed-ai-agents-operations': 342,
      'seed-webflow-ai-lead-engine': 218,
      'seed-video-ads-whatsapp-funnel': 189,
    };
    let changed = false;
    const cleaned = parsed.map((b) => {
      if (fakeSeedViews[b._id] && b.views === fakeSeedViews[b._id]) {
        changed = true;
        return { ...b, views: 0 };
      }
      return b;
    });
    if (changed) {
      localStorage.setItem(LOCAL_BLOGS_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return DEFAULT_SEED_BLOGS;
  }
};

const writeLocalStore = (blogs) => {
  try {
    localStorage.setItem(LOCAL_BLOGS_KEY, JSON.stringify(blogs));
  } catch {
    // ignore storage errors
  }
};

export const fetchPublishedBlogs = async () => {
  try {
    const res = await fetch('/api/blogs');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.blogs) && data.blogs.length > 0) {
        return { blogs: data.blogs, source: data.storageMode || 'server' };
      }
      if (Array.isArray(data.blogs) && data.blogs.length === 0) {
        const local = readLocalStore().filter((b) => b.status === 'published');
        return { blogs: local, source: data.storageMode || 'server' };
      }
    }
  } catch {
    // fallback below
  }
  const local = readLocalStore().filter((b) => b.status === 'published');
  return { blogs: local, source: 'local' };
};

export const fetchAllBlogsAdmin = async () => {
  const token = getStoredToken();
  try {
    const res = await fetch('/api/blogs?all=true', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      const serverBlogs = Array.isArray(data.blogs) ? data.blogs : [];
      if (serverBlogs.length > 0) {
        writeLocalStore(serverBlogs);
        return { blogs: serverBlogs, source: data.storageMode || 'server' };
      }
      return { blogs: readLocalStore(), source: data.storageMode || 'server' };
    }
    if (res.status === 401 && token && !token.startsWith('local-')) {
      return { blogs: [], unauthorized: true, source: 'server' };
    }
  } catch {
    // fallback below
  }
  return { blogs: readLocalStore(), source: 'local' };
};

export const fetchBlogBySlug = async (slug) => {
  const token = getStoredToken();
  // Prevent React StrictMode double-mount from double-counting a single visit
  let shouldCountView = true;
  try {
    const viewKey = `ag_viewed_${slug}`;
    const last = Number(sessionStorage.getItem(viewKey) || 0);
    if (Date.now() - last < 3000) {
      shouldCountView = false;
    } else {
      sessionStorage.setItem(viewKey, String(Date.now()));
    }
  } catch {
    // ignore sessionStorage errors
  }

  try {
    const res = await fetch(`/api/blogs/${encodeURIComponent(slug)}`, {
      headers: token && !shouldCountView ? { Authorization: `Bearer ${token}` } : {},
    });
    if (res.ok) {
      const data = await res.json();
      if (data.blog) return { blog: data.blog, source: data.storageMode || 'server' };
    }
  } catch {
    // fallback below
  }

  const list = readLocalStore();
  const idx = list.findIndex((b) => b.slug === slug || b._id === slug);
  if (idx === -1) return { blog: null, source: 'local' };

  if (shouldCountView && list[idx].status === 'published') {
    list[idx] = { ...list[idx], views: (Number(list[idx].views) || 0) + 1 };
    writeLocalStore(list);
  }
  return { blog: list[idx], source: 'local' };
};

export const adminLogin = async (email, password) => {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.token) {
      setStoredToken(data.token);
      return { ok: true, admin: data.admin, storageMode: data.storageMode || 'server' };
    }
    if (res.status === 401) {
      return { ok: false, error: data.error || 'Invalid email or password.' };
    }
  } catch {
    // allow local preview fallback only when backend server is unreachable
  }

  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (normalizedEmail === 'admin@infotivesolutions.com' && password === 'Admin@12345') {
    const localToken = `local-${Date.now()}`;
    setStoredToken(localToken);
    return {
      ok: true,
      admin: { email: normalizedEmail, name: 'Avinash Gour', role: 'Admin' },
      storageMode: 'local',
    };
  }
  return { ok: false, error: 'Invalid email or password.' };
};

export const verifyAdminSession = async () => {
  const token = getStoredToken();
  if (!token) return { valid: false };
  if (token.startsWith('local-')) {
    return {
      valid: true,
      admin: { email: 'admin@infotivesolutions.com', name: 'Avinash Gour', role: 'Admin' },
      storageMode: 'local',
    };
  }
  try {
    const res = await fetch('/api/admin/verify', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      return { valid: true, admin: data.admin, storageMode: data.storageMode || 'server' };
    }
    if (res.status === 401) {
      setStoredToken('');
      return { valid: false };
    }
  } catch {
    return { valid: false };
  }
  return { valid: false };
};

export const saveBlogPost = async (blog, editingId = null) => {
  const token = getStoredToken();
  const payload = {
    ...blog,
    slug: slugify(blog.slug || blog.title),
    readTime: blog.readTime || estimateReadTime(blog),
    publishedAt: blog.publishedAt || formatBlogDate(),
  };

  if (token && !token.startsWith('local-')) {
    try {
      const url = editingId ? `/api/blogs/${encodeURIComponent(editingId)}` : '/api/blogs';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        const saved = data.blog;
        const current = readLocalStore();
        const next = editingId
          ? current.map((b) => (b._id === editingId || b._id === saved._id ? saved : b))
          : [saved, ...current.filter((b) => b._id !== saved._id)];
        writeLocalStore(next);
        return { ok: true, blog: saved, storageMode: data.storageMode || 'server' };
      }
      const errData = await res.json().catch(() => ({}));
      return { ok: false, error: errData.error || 'Failed to save blog.' };
    } catch {
      // fall through to local save
    }
  }

  const current = readLocalStore();
  const now = new Date().toISOString();
  if (editingId) {
    let updated = null;
    const next = current.map((b) => {
      if (b._id === editingId) {
        updated = { ...b, ...payload, updatedAt: now };
        return updated;
      }
      return b;
    });
    if (!updated) {
      updated = { _id: editingId, ...payload, views: 0, createdAt: now, updatedAt: now };
      next.unshift(updated);
    }
    writeLocalStore(next);
    return { ok: true, blog: updated, storageMode: 'local' };
  }

  let uniqueSlug = payload.slug;
  if (current.some((b) => b.slug === uniqueSlug)) {
    uniqueSlug = `${uniqueSlug}-${Date.now().toString().slice(-4)}`;
  }
  const created = {
    _id: `blog-${Date.now()}`,
    ...payload,
    slug: uniqueSlug,
    views: 0,
    createdAt: now,
    updatedAt: now,
  };
  writeLocalStore([created, ...current]);
  return { ok: true, blog: created, storageMode: 'local' };
};

export const deleteBlogPost = async (id) => {
  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    try {
      const res = await fetch(`/api/blogs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return { ok: false, error: errData.error || 'Failed to delete blog.' };
      }
    } catch {
      // fall through to local delete
    }
  }
  const next = readLocalStore().filter((b) => b._id !== id);
  writeLocalStore(next);
  return { ok: true };
};

export const toggleBlogStatus = async (blog) => {
  const nextStatus = blog.status === 'published' ? 'draft' : 'published';
  return saveBlogPost({ ...blog, status: nextStatus }, blog._id);
};
