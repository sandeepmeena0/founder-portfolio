export const BLOG_CATEGORIES = [
  'AI & Automation',
  'Web Development',
  'Digital Marketing',
  'Video Production',
  'Case Notes',
  'Growth Strategy',
];

export const optimizeImageUrl = (url, width = 960, quality = 82) => {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (raw.includes('images.unsplash.com')) {
    try {
      const parsed = new URL(raw);
      parsed.searchParams.set('auto', 'format,compress');
      parsed.searchParams.set('fm', 'webp');
      parsed.searchParams.set('fit', 'crop');
      parsed.searchParams.set('w', String(width));
      parsed.searchParams.set('q', String(quality));
      return parsed.toString();
    } catch {
      return raw;
    }
  }
  return raw;
};

export const buildImageSrcSet = (url) => {
  const raw = String(url || '').trim();
  if (!raw.includes('images.unsplash.com')) return undefined;
  return `${optimizeImageUrl(raw, 640, 80)} 640w, ${optimizeImageUrl(raw, 960, 82)} 960w, ${optimizeImageUrl(raw, 1400, 82)} 1400w`;
};

export const COVER_PRESETS = [
  {
    label: 'AI Systems',
    url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
  },
  {
    label: 'Automation Flow',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
  },
  {
    label: 'Web Engineering',
    url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
  },
  {
    label: 'Marketing Growth',
    url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
  },
  {
    label: 'Video Studio',
    url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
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
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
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
      'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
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
      'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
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
  {
    _id: 'seed-rag-chatbot-business-guide',
    slug: 'building-rag-ai-chatbots-that-never-hallucinate',
    title: 'Building RAG AI Chatbots That Answer Accurately From Your Own Data',
    category: 'AI & Automation',
    excerpt:
      'A practical guide to grounding customer-facing AI assistants in your SOPs, pricing PDFs, and FAQs so they answer accurately 24/7 and hand off cleanly to your team.',
    coverImage:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
    author: 'Avinash Gour',
    authorRole: 'Founder & CEO, Infotive Solutions',
    readTime: '6 min read',
    tags: ['RAG', 'Chatbots', 'LLM', 'Customer Support'],
    publishedAt: 'Dec 02, 2026',
    status: 'published',
    featured: false,
    views: 0,
    keyTakeaways: [
      'Chunk your knowledge base by topic and keep one clean source of truth for pricing, timelines, and policies.',
      'Always force strict citation-backed answers and a polite fallback message for out-of-scope questions.',
      'Log unanswered user questions weekly—they become your highest-converting FAQ and blog topics.',
    ],
    sections: [
      {
        heading: 'Why generic chatbots hurt brand trust',
        body: 'Out-of-the-box AI bots love to improvise. When a prospective client asks about your exact refund policy, sprint timeline, or pricing tier, a guessed answer destroys credibility immediately.\n\nRetrieval-Augmented Generation (RAG) solves this by forcing the AI to pull verified passages from your own approved documents before writing a single word of the reply.',
        bulletPoints: [
          'Connect approved Notion pages, Google Docs, product PDFs, and website FAQs',
          'Apply strict system guardrails so the bot never invents discounts or guarantees',
          'Escalate high-intent or complex pricing questions straight to a human advisor',
        ],
        quote: 'An AI assistant should never sound smarter than it is accurate. Grounded answers convert better than flashy guesses.',
      },
      {
        heading: 'Our 4-step deployment checklist',
        body: 'Before exposing an AI advisor to live traffic, we run an internal stress test using 40+ real customer objections, edge cases, and off-topic prompts.\n\nOnce accuracy crosses 95%, we embed it inside your Webflow or MERN site and connect conversation summaries directly to your CRM.',
        bulletPoints: [
          'Step 1: Clean and structure core business documents into focused chunks',
          'Step 2: Configure semantic search + similarity threshold rules',
          'Step 3: Add real-time lead capture when visitors show buying intent',
          'Step 4: Monitor chat logs weekly to tighten answers and capture new FAQs',
        ],
        quote: '',
      },
      {
        heading: 'Measuring real ROI from an AI advisor',
        body: 'Do not judge your chatbot by message volume alone. Track how many after-hours visitors received instant answers, how many qualified emails were captured, and how many strategy calls were booked without manual back-and-forth.',
        bulletPoints: [],
        quote: '',
      },
    ],
    ctaHeading: 'Want a custom RAG AI Advisor trained on your business?',
    ctaText: 'Infotive Solutions builds grounded AI assistants wired directly into your website and CRM.',
    createdAt: '2026-12-02T10:00:00.000Z',
    updatedAt: '2026-12-02T10:00:00.000Z',
  },
  {
    _id: 'seed-mern-vs-webflow-guide',
    slug: 'webflow-vs-mern-stack-which-should-you-choose',
    title: 'Webflow vs. Custom MERN Stack: Which One Fits Your Growth Stage?',
    category: 'Web Development',
    excerpt:
      'Should your next website launch on Webflow or a custom React/MERN architecture? Here is an honest founder breakdown of speed, cost, SEO, and scalability.',
    coverImage:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
    author: 'Avinash Gour',
    authorRole: 'Founder & CEO, Infotive Solutions',
    readTime: '6 min read',
    tags: ['Webflow', 'MERN', 'Architecture', 'Founders'],
    publishedAt: 'Nov 26, 2026',
    status: 'published',
    featured: false,
    views: 0,
    keyTakeaways: [
      'Choose Webflow when your marketing team needs rapid landing pages, blogs, and clean visual polish.',
      'Choose MERN when you need user accounts, admin dashboards, custom APIs, or complex interactive workflows.',
      'Many high-growth companies pair both: Webflow for marketing SEO and MERN/Node for the product backend.',
    ],
    sections: [
      {
        heading: 'When Webflow is the smarter move',
        body: 'If your primary goal is generating inbound leads, launching paid-ad landing pages quickly, and maintaining strong technical SEO without waiting on engineering sprints, Webflow is hard to beat.\n\nWe pair Webflow builds with n8n webhooks so every lead form, newsletter signup, and interactive calculator feeds straight into your CRM.',
        bulletPoints: [
          'Fastest path from design mockup to high-converting live site',
          'Built-in CMS, responsive breakpoints, and clean semantic markup',
          'Zero server maintenance for marketing teams',
        ],
        quote: '',
      },
      {
        heading: 'When custom MERN (React + Node + MongoDB) wins',
        body: 'Once your business needs login portals, multi-role admin panels, live analytics, custom AI tools, or database-driven SaaS workflows, a custom MERN stack gives you complete ownership and flexibility.',
        bulletPoints: [
          'Custom admin panels, role-based access, and saved data history',
          'Direct integration with Gemini/OpenAI APIs, payment gateways, and CRMs',
          'Clean component reuse and fast global CDN deployment on Vercel + Render',
        ],
        quote: 'Choose the simplest stack that solves today’s bottleneck without blocking next year’s product roadmap.',
      },
      {
        heading: 'The hybrid architecture advantage',
        body: 'At Infotive Solutions, we are not locked to a single tool. We recommend whichever architecture delivers the fastest ROI, cleanest maintainability, and highest conversion rate for your specific stage.',
        bulletPoints: [],
        quote: '',
      },
    ],
    ctaHeading: 'Unsure which stack fits your next build?',
    ctaText: 'Share your goals and we will map the fastest, most cost-effective architecture for you.',
    createdAt: '2026-11-26T10:00:00.000Z',
    updatedAt: '2026-11-26T10:00:00.000Z',
  },
  {
    _id: 'seed-short-form-video-conversion',
    slug: 'short-form-video-reels-framework-that-drives-leads',
    title: 'The 3-Second Hook Framework: Reels & Brand Films That Actually Sell',
    category: 'Video Production',
    excerpt:
      'Views do not pay invoices—qualified inquiries do. Here is how our video production team scripts, shoots, and edits short-form content built to convert.',
    coverImage:
      'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
    author: 'Avinash Gour',
    authorRole: 'Founder & CEO, Infotive Solutions',
    readTime: '5 min read',
    tags: ['Video Production', 'Reels', 'Brand Films', 'Creative'],
    publishedAt: 'Nov 20, 2026',
    status: 'published',
    featured: false,
    views: 0,
    keyTakeaways: [
      'Your opening 3 seconds determine whether 80% of viewers keep watching or scroll past.',
      'Pair bold on-screen captions and pattern interrupts every 2–3 seconds to sustain attention.',
      'Always end with one crystal-clear next step tied to an automated DM or landing page.',
    ],
    sections: [
      {
        heading: 'Structure beats expensive camera gear',
        body: 'Founders often delay video marketing because they think they need a cinema budget. In reality, a clear problem-agitation-solution script shot cleanly with strong lighting and crisp audio consistently outperforms vague, over-produced brand promos.',
        bulletPoints: [
          '0–3s (Hook): Call out a painful bottleneck your ideal buyer recognizes immediately',
          '3–18s (Proof & Value): Show a real workflow, before/after result, or quick teardown',
          '18–30s (CTA): Invite them to comment a keyword or visit a focused landing page',
        ],
        quote: 'Every second of your ad creative should earn the next second—and point toward a clear business action.',
      },
      {
        heading: 'Batching 12 high-converting videos in one shoot day',
        body: 'Our studio plans scripts, b-roll shot lists, and motion graphic overlays before the cameras ever roll. That lets founders record a full month of reels, ad variations, and website hero clips in a single focused session.',
        bulletPoints: [
          'Pre-tested hook variations for Meta & YouTube split testing',
          'Clean vertical (9:16) and widescreen (16:9) exports from one production',
          'Direct handoff to our paid ads and WhatsApp automation team',
        ],
        quote: '',
      },
    ],
    ctaHeading: 'Need scroll-stopping videos built for ROI?',
    ctaText: 'Talk to Infotive Solutions about product launch films, reels, and ad creative sprints.',
    createdAt: '2026-11-20T10:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z',
  },
  {
    _id: 'seed-founder-growth-case-note',
    slug: 'from-manual-chaos-to-scalable-client-system-blueprint',
    title: 'From Manual Chaos to a Scalable Growth System: Our 4-Phase Blueprint',
    category: 'Case Notes',
    excerpt:
      'Inside the exact Understand → Plan → Build → Launch framework we use across USA, UK, UAE, Singapore, and Australia to turn messy operations into predictable pipelines.',
    coverImage:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format,compress&fm=webp&fit=crop&w=1200&q=82',
    author: 'Avinash Gour',
    authorRole: 'Founder & CEO, Infotive Solutions',
    readTime: '6 min read',
    tags: ['Case Study', 'Strategy', 'Systems', 'Global'],
    publishedAt: 'Nov 12, 2026',
    status: 'published',
    featured: false,
    views: 0,
    keyTakeaways: [
      'Audit before you automate—automating a broken process only creates faster chaos.',
      'Ship in focused 2–3 week sprints so your team sees measurable wins quickly.',
      'Document every workflow, webhook, and fallback alert so the client owns a maintainable system.',
    ],
    sections: [
      {
        heading: 'Phase 1 & 2: Understand and Plan',
        body: 'Every engagement begins by mapping where leads, time, and money leak today. Instead of selling generic packages, we pinpoint the single highest-leverage workflow and write a plain-English blueprint with expected time saved and break-even logic.',
        bulletPoints: [
          'Full audit of current forms, CRM stages, follow-up delays, and manual handoffs',
          'Prioritized roadmap ranked by speed of launch vs. revenue impact',
          'Clear KPIs agreed before building starts',
        ],
        quote: '',
      },
      {
        heading: 'Phase 3 & 4: Build and Launch',
        body: 'During the build sprint, our AI engineers, automation architects, and web developers work in parallel. Every system goes through live edge-case testing before launch, followed by clean documentation and team onboarding.',
        bulletPoints: [
          'Modular n8n / Make workflows with automatic retry and error notifications',
          'Real-time dashboards so founders see response speed and lead conversion clearly',
          'Full credentials and ownership handed over cleanly at completion',
        ],
        quote: 'Predictable growth comes from connected systems—not isolated tools.',
      },
    ],
    ctaHeading: 'Want us to run this blueprint on your business?',
    ctaText: 'Start with a Free Growth Plan or book a 1-on-1 strategy call with Avinash Gour’s team.',
    createdAt: '2026-11-12T10:00:00.000Z',
    updatedAt: '2026-11-12T10:00:00.000Z',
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
    // Merge any newly added default seed articles missing from older caches
    const existingIds = new Set(cleaned.map((b) => b._id));
    const missingSeeds = DEFAULT_SEED_BLOGS.filter((s) => !existingIds.has(s._id));
    if (missingSeeds.length > 0 && cleaned.some((b) => String(b._id || '').startsWith('seed-'))) {
      const merged = [...cleaned, ...missingSeeds];
      localStorage.setItem(LOCAL_BLOGS_KEY, JSON.stringify(merged));
      return merged;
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
