import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLOGS_FALLBACK_FILE = path.join(__dirname, 'blogs.json');
const USERS_FALLBACK_FILE = path.join(__dirname, 'users.json');
const VISITORS_FALLBACK_FILE = path.join(__dirname, 'visitors.json');
const LEADS_FALLBACK_FILE = path.join(__dirname, 'leads.json');
const SITE_CONTENT_FALLBACK_FILE = path.join(__dirname, 'site-content.json');
const AUDIT_FALLBACK_FILE = path.join(__dirname, 'audit.json');
const CHATBOT_STATS_FALLBACK_FILE = path.join(__dirname, 'chatbot-stats.json');

dotenv.config({ path: './server/.env' });

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/founder_portfolio';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@infotivesolutions.com').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@12345';
const ADMIN_TOKEN_SECRET =
  process.env.ADMIN_TOKEN_SECRET ||
  crypto.createHash('sha256').update(`${ADMIN_EMAIL}:${ADMIN_PASSWORD}:ag-blog-cms`).digest('hex');

app.use(cors());
app.use(express.json({ limit: '4mb' }));

// Signed token helpers (zero extra deps)
const signToken = (payload) => {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', ADMIN_TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
};

const verifyToken = (token) => {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', ADMIN_TOKEN_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
};

const extractBearer = (req) => {
  const auth = req.headers.authorization || '';
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
};

const requireAdmin = (req, res, next) => {
  const user = verifyToken(extractBearer(req));
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }
  req.admin = user;
  next();
};

const requireSuperAdmin = (req, res, next) => {
  if (String(req.admin?.role || '').toLowerCase() !== 'admin') {
    return res.status(403).json({ error: 'Only Admin can manage users or team settings.' });
  }
  next();
};

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const verifyPasswordHash = (password, stored) => {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const hashBuf = Buffer.from(hash, 'hex');
  return derived.length === hashBuf.length && crypto.timingSafeEqual(derived, hashBuf);
};

const readLocalUsers = () => {
  try {
    if (!fs.existsSync(USERS_FALLBACK_FILE)) return [];
    const raw = fs.readFileSync(USERS_FALLBACK_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLocalUsers = (users) => {
  try {
    fs.writeFileSync(USERS_FALLBACK_FILE, JSON.stringify(users, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to write fallback users.json:', err.message);
  }
};

const makeSlug = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `post-${Date.now()}`;

const formatDisplayDate = (dateObj = new Date()) =>
  dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// Local JSON fallback helpers when MongoDB is unavailable
const readLocalBlogs = () => {
  try {
    if (!fs.existsSync(BLOGS_FALLBACK_FILE)) return [];
    const raw = fs.readFileSync(BLOGS_FALLBACK_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLocalBlogs = (blogs) => {
  try {
    fs.writeFileSync(BLOGS_FALLBACK_FILE, JSON.stringify(blogs, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to write fallback blogs.json:', err.message);
  }
};

// MongoDB Contact Schema
const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

const Contact = mongoose.models.Contact || mongoose.model('Contact', contactSchema);

// MongoDB Blog Schema
const blogSectionSchema = new mongoose.Schema(
  {
    heading: { type: String, default: '' },
    body: { type: String, default: '' },
    subSections: {
      type: [{ heading: String, body: String }],
      default: [],
    },
    table: {
      title: { type: String, default: '' },
      headers: { type: [String], default: [] },
      rows: { type: [[String]], default: [] },
    },
    quote: { type: String, default: '' },
    bulletPoints: { type: [String], default: [] },
    image: { type: String, default: '' },
    imageAlt: { type: String, default: '' },
    imageCaption: { type: String, default: '' },
    extraImages: {
      type: [{ url: String, alt: String, caption: String }],
      default: [],
    },
    relatedLink: {
      label: { type: String, default: '' },
      url: { type: String, default: '' },
    },
    callout: { type: String, default: '' },
    code: { type: String, default: '' },
    metrics: {
      type: [{ label: String, value: String }],
      default: [],
    },
  },
  { _id: false }
);

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, default: 'AI & Automation' },
    excerpt: { type: String, required: true },
    quickAnswer: { type: String, default: '' },
    introduction: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    coverAlt: { type: String, default: '' },
    author: { type: String, default: 'Avinash Gour' },
    authorRole: { type: String, default: 'Founder & CEO, Infotive Solutions' },
    authorBio: { type: String, default: '' },
    uploadedBy: { type: String, default: 'Avinash Gour' },
    uploadedByEmail: { type: String, default: '' },
    uploadedByRole: { type: String, default: 'admin' },
    readTime: { type: String, default: '5 min read' },
    tags: { type: [String], default: [] },
    keyTakeaways: { type: [String], default: [] },
    sections: { type: [blogSectionSchema], default: [] },
    faqs: {
      type: [{ q: String, a: String }],
      default: [],
    },
    internalLinks: {
      type: [{ label: String, url: String }],
      default: [],
    },
    conclusion: { type: String, default: '' },
    bodyHtml: { type: String, default: '' },
    autoKeywords: { type: Boolean, default: true },
    metaKeywords: { type: [String], default: [] },
    canonicalUrl: { type: String, default: '' },
    updatedAtLabel: { type: String, default: '' },
    customSchemaJson: { type: String, default: '' },
    sources: { type: [String], default: [] },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    ctaHeading: { type: String, default: '' },
    ctaText: { type: String, default: '' },
    ctaButtonLabel: { type: String, default: '' },
    ctaButtonUrl: { type: String, default: '' },
    status: { type: String, enum: ['published', 'draft', 'scheduled'], default: 'published' },
    scheduledFor: { type: Date, default: null },
    featured: { type: Boolean, default: false },
    publishedAt: { type: String, default: () => formatDisplayDate() },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Blog = mongoose.models.Blog || mongoose.model('Blog', blogSchema);

// MongoDB Visitor Analytics Schema
const visitorEventSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, index: true },
    pageTitle: { type: String, default: '' },
    referrer: { type: String, default: 'Direct' },
    utmSource: { type: String, default: '' },
    utmMedium: { type: String, default: '' },
    utmCampaign: { type: String, default: '' },
    utmTerm: { type: String, default: '' },
    utmContent: { type: String, default: '' },
    adPlatform: { type: String, default: '' },
    country: { type: String, default: 'Unknown' },
    region: { type: String, default: '' },
    city: { type: String, default: '' },
    ip: { type: String, default: '' },
    isp: { type: String, default: '' },
    lat: { type: Number, default: null },
    lon: { type: Number, default: null },
    deviceType: { type: String, default: 'Desktop' },
    browser: { type: String, default: 'Other' },
    os: { type: String, default: 'Other' },
    screenResolution: { type: String, default: '' },
    viewport: { type: String, default: '' },
    timezone: { type: String, default: '' },
    connectionType: { type: String, default: '' },
    deviceMemory: { type: String, default: '' },
    cpuCores: { type: Number, default: null },
    language: { type: String, default: 'en' },
    theme: { type: String, default: 'dark' },
    visitorId: { type: String, default: '' },
    visitCount: { type: Number, default: 1 },
    isReturning: { type: Boolean, default: false },
    landingPage: { type: String, default: '' },
    previousPath: { type: String, default: '' },
    sessionId: { type: String, default: '' },
    durationMs: { type: Number, default: 0 },
    pageLoadMs: { type: Number, default: 0 },
    scrollDepthPct: { type: Number, default: 0 },
    clickCount: { type: Number, default: 0 },
    lastClickedCta: { type: String, default: '' },
    isExit: { type: Boolean, default: false },
    is404: { type: Boolean, default: false },
    outboundClicks: { type: [String], default: [] },
    blogSearchTerms: { type: [String], default: [] },
    faqOpened: { type: [String], default: [] },
    blogShared: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const VisitorEvent =
  mongoose.models.VisitorEvent || mongoose.model('VisitorEvent', visitorEventSchema);

// MongoDB Unified Lead & Form Submissions Schema
const leadSubmissionSchema = new mongoose.Schema(
  {
    formType: { type: String, required: true, index: true },
    sourcePage: { type: String, default: '/' },
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    company: { type: String, default: '' },
    targetUrl: { type: String, default: '' },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    country: { type: String, default: 'Unknown' },
    region: { type: String, default: '' },
    city: { type: String, default: '' },
    ip: { type: String, default: '' },
    isp: { type: String, default: '' },
    deviceType: { type: String, default: 'Desktop' },
    browser: { type: String, default: 'Other' },
    os: { type: String, default: 'Other' },
    referrer: { type: String, default: 'Direct' },
    visitorId: { type: String, default: '' },
    visitCount: { type: Number, default: 1 },
    isReturning: { type: Boolean, default: false },
    landingPage: { type: String, default: '' },
    pagesVisited: { type: Number, default: 1 },
    screenResolution: { type: String, default: '' },
    timezone: { type: String, default: '' },
    utmSource: { type: String, default: '' },
    utmCampaign: { type: String, default: '' },
    adPlatform: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'contacted', 'qualified', 'converted', 'archived'],
      default: 'new',
    },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

const LeadSubmission =
  mongoose.models.LeadSubmission || mongoose.model('LeadSubmission', leadSubmissionSchema);

// MongoDB SiteContent CMS Schema
const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);
const SiteContent = mongoose.models.SiteContent || mongoose.model('SiteContent', siteContentSchema);

// MongoDB Audit Log Schema
const auditLogSchema = new mongoose.Schema(
  {
    actorName: { type: String, default: 'Admin' },
    actorEmail: { type: String, default: '' },
    actorRole: { type: String, default: 'admin' },
    action: { type: String, required: true },
    target: { type: String, default: '' },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);
const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

const crawlerHitSchema = new mongoose.Schema(
  {
    botName: { type: String, required: true, unique: true },
    lastPath: { type: String, default: '/' },
    hits: { type: Number, default: 1 },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
const CrawlerHit = mongoose.models.CrawlerHit || mongoose.model('CrawlerHit', crawlerHitSchema);
const localCrawlerHits = new Map();

const detectCrawlerName = (ua = '') => {
  const s = String(ua || '');
  if (!s) return '';
  if (/googlebot|google-inspectiontool|adsbot-google/i.test(s)) return 'Googlebot';
  if (/bingbot|msnbot/i.test(s)) return 'Bingbot';
  if (/oai-searchbot|gptbot|chatgpt-user/i.test(s)) return 'OpenAI / GPTBot';
  if (/perplexitybot/i.test(s)) return 'PerplexityBot';
  if (/claudebot|anthropic-ai/i.test(s)) return 'ClaudeBot';
  if (/applebot/i.test(s)) return 'Applebot';
  if (/duckduckbot/i.test(s)) return 'DuckDuckBot';
  if (/yandexbot/i.test(s)) return 'YandexBot';
  if (/linkedinbot/i.test(s)) return 'LinkedInBot';
  if (/whatsapp/i.test(s)) return 'WhatsApp Preview';
  if (/facebookexternalhit|meta-externalagent/i.test(s)) return 'Meta Crawler';
  if (/slackbot|discordbot|telegrambot|twitterbot/i.test(s)) return 'Social Preview Bot';
  if (/vercel/i.test(s)) return 'Vercel Preview Bot';
  if (/lighthouse|pagespeed|ptst/i.test(s)) return 'Lighthouse / Speed Bot';
  if (/ahrefsbot|semrushbot|mj12bot|dotbot|bytespider/i.test(s)) return 'SEO Scraper Bot';
  if (/headlesschrome|puppeteer|playwright|phantomjs|selenium/i.test(s)) return 'Headless Bot';
  return '';
};

const CLOUD_BOT_ISP_REGEX =
  /amazon\.com|amazonaws|google cloud|google llc|microsoft corporation|digitalocean|linode|vultr|hetzner|ovh|oracle|cloudflare|fastly|vercel/i;

const isCloudHeadlessSignature = (meta = {}, screenResolution = '') => {
  const os = String(meta.os || '');
  const isp = String(meta.isp || '');
  const res = String(screenResolution || '');
  if (os === 'Linux' && CLOUD_BOT_ISP_REGEX.test(isp)) {
    if (!res || res === '800x600' || res === '1280x720' || res === '1024x768') {
      return true;
    }
  }
  return false;
};

const isBotOrFakeVisit = (req, meta = {}, body = {}) => {
  const ua = String(req.headers?.['user-agent'] || '');
  if (detectCrawlerName(ua)) return true;
  if (
    /bot|crawler|spider|headless|puppeteer|playwright|phantom|selenium|lighthouse|vercel|prerender|curl|wget|python-requests|axios|go-http-client|node-fetch|undici|http-client/i.test(
      ua
    )
  ) {
    return true;
  }
  if (body.isBot === true) return true;
  if (isCloudHeadlessSignature(meta, body.screenResolution)) return true;
  return false;
};

const recordCrawlerHit = (req, pathLabel = '/') => {
  const botName = detectCrawlerName(req.headers?.['user-agent']);
  if (!botName) return;
  const cleanPath = String(pathLabel || req.originalUrl || '/').slice(0, 180);
  if (dbConnected) {
    CrawlerHit.findOneAndUpdate(
      { botName },
      { $inc: { hits: 1 }, $set: { lastPath: cleanPath, lastSeenAt: new Date() } },
      { upsert: true }
    ).catch(() => {});
    return;
  }
  const prev = localCrawlerHits.get(botName) || { botName, hits: 0 };
  localCrawlerHits.set(botName, {
    botName,
    lastPath: cleanPath,
    hits: prev.hits + 1,
    lastSeenAt: new Date().toISOString(),
  });
};

// MongoDB Chatbot Question Click Stats Schema
const chatbotClickSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, unique: true },
    clicks: { type: Number, default: 0 },
    lastClickedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
const ChatbotClick =
  mongoose.models.ChatbotClick || mongoose.model('ChatbotClick', chatbotClickSchema);

const readSiteContentStore = async () => {
  if (dbConnected) {
    try {
      const doc = await SiteContent.findOne({ key: 'main' }).lean();
      return doc?.data && typeof doc.data === 'object' ? doc.data : {};
    } catch {
      return {};
    }
  }
  try {
    if (!fs.existsSync(SITE_CONTENT_FALLBACK_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(SITE_CONTENT_FALLBACK_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const writeSiteContentStore = async (data) => {
  if (dbConnected) {
    await SiteContent.findOneAndUpdate(
      { key: 'main' },
      { $set: { key: 'main', data } },
      { upsert: true, new: true }
    );
    return;
  }
  try {
    fs.writeFileSync(SITE_CONTENT_FALLBACK_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to write site-content.json:', err.message);
  }
};

const recordAuditLog = async (actor, action, target = '', details = '') => {
  const entry = {
    actorName: actor?.name || 'Avinash Gour',
    actorEmail: actor?.email || '',
    actorRole: actor?.role || 'admin',
    action: String(action || ''),
    target: String(target || ''),
    details: String(details || ''),
  };
  try {
    if (dbConnected) {
      await AuditLog.create(entry);
      invalidateServerCache('audit:');
      return;
    }
    const list = readLocalJson(AUDIT_FALLBACK_FILE);
    list.unshift({ _id: crypto.randomUUID(), ...entry, createdAt: new Date().toISOString() });
    writeLocalJson(AUDIT_FALLBACK_FILE, list.slice(0, 400));
    invalidateServerCache('audit:');
  } catch {
    // ignore audit errors
  }
};

const triggerLeadWebhook = async (lead) => {
  try {
    const content = await readSiteContentStore();
    const settings = content?.settings || {};
    const webhookUrl = String(settings.webhookUrl || '').trim();
    const summaryText = `New ${lead.formType} on ${lead.sourcePage} | ${lead.name || 'Visitor'} ${lead.email ? `(${lead.email})` : ''} ${lead.targetUrl || ''} | Location: ${[lead.city, lead.country].filter(Boolean).join(', ') || 'Unknown'}`;

    const autoReplyConfig = {
      enabled: Boolean(settings.autoReplyEnabled),
      subject:
        settings.autoReplySubject || 'Thanks for reaching out to Avinash Gour • Infotive Solutions',
      message:
        settings.autoReplyMessage ||
        `Hi ${lead.name || 'there'},\n\nThank you for connecting with Infotive Solutions! We have received your inquiry and our team will reach back to you within 24 hours.\n\nBest regards,\nAvinash Gour`,
      recipientEmail: lead.email || '',
    };

    if (webhookUrl && /^https?:\/\//i.test(webhookUrl)) {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: summaryText,
          content: summaryText,
          event: 'new_lead',
          lead,
          autoReply: autoReplyConfig,
        }),
      }).catch(() => {});
    }

    // Optional direct email auto-reply + admin alert via Resend REST API (if RESEND_API_KEY env var is set)
    const resendKey = process.env.RESEND_API_KEY || '';
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Infotive Solutions <onboarding@resend.dev>';
    if (resendKey) {
      if (autoReplyConfig.enabled && lead.email) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [lead.email],
            subject: autoReplyConfig.subject,
            text: autoReplyConfig.message.replace(/\{\{name\}\}/gi, lead.name || 'there'),
          }),
        }).catch(() => {});
      }
      const alertEmail = String(settings.alertEmail || '').trim();
      if (alertEmail) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [alertEmail],
            subject: `[New Lead] ${lead.formType} from ${lead.name || lead.email || 'Visitor'}`,
            text: summaryText,
          }),
        }).catch(() => {});
      }
    }
  } catch {
    // non-blocking
  }
};

const readLocalJson = (filePath) => {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLocalJson = (filePath, rows) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(rows, null, 2), 'utf8');
  } catch (err) {
    console.error(`Failed to write ${path.basename(filePath)}:`, err.message);
  }
};

const ipGeoCache = new Map();
const regionDisplay =
  typeof Intl !== 'undefined' && Intl.DisplayNames
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

const codeToCountryName = (code = '') => {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return '';
  if (clean.length === 2 && regionDisplay) {
    try {
      return regionDisplay.of(clean) || clean;
    } catch {
      return clean;
    }
  }
  return code;
};

const extractClientIp = (req) => {
  const xff = String(req.headers['x-forwarded-for'] || '');
  const first = xff.split(',')[0]?.trim();
  const raw =
    first ||
    String(req.headers['cf-connecting-ip'] || '') ||
    String(req.headers['x-real-ip'] || '') ||
    String(req.socket?.remoteAddress || '');
  return raw.replace(/^::ffff:/i, '').trim();
};

const isPrivateIp = (ip = '') =>
  !ip ||
  ip === '127.0.0.1' ||
  ip === '::1' ||
  ip.startsWith('10.') ||
  ip.startsWith('192.168.') ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(ip);

const resolveIpGeo = async (ip) => {
  if (isPrivateIp(ip)) return null;
  if (ipGeoCache.has(ip)) return ipGeoCache.get(ip);

  // 1) Primary: ip-api.com
  const c1 = new AbortController();
  const t1 = setTimeout(() => c1.abort(), 1600);
  try {
    const r = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city,lat,lon,isp`,
      { signal: c1.signal }
    );
    clearTimeout(t1);
    if (r.ok) {
      const d = await r.json();
      if (d?.status === 'success') {
        const result = {
          country: d.country || '',
          region: d.regionName || '',
          city: d.city || '',
          lat: typeof d.lat === 'number' ? d.lat : null,
          lon: typeof d.lon === 'number' ? d.lon : null,
          isp: d.isp || '',
        };
        ipGeoCache.set(ip, result);
        if (ipGeoCache.size > 1000) ipGeoCache.delete(ipGeoCache.keys().next().value);
        return result;
      }
    }
  } catch {
    clearTimeout(t1);
  }

  // 2) HTTPS Fallback: ipwho.is
  const c2 = new AbortController();
  const t2 = setTimeout(() => c2.abort(), 1800);
  try {
    const r2 = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, { signal: c2.signal });
    clearTimeout(t2);
    if (r2.ok) {
      const d2 = await r2.json();
      if (d2?.success) {
        const result = {
          country: d2.country || '',
          region: d2.region || '',
          city: d2.city || '',
          lat: typeof d2.latitude === 'number' ? d2.latitude : null,
          lon: typeof d2.longitude === 'number' ? d2.longitude : null,
          isp: d2.connection?.isp || d2.connection?.org || '',
        };
        ipGeoCache.set(ip, result);
        if (ipGeoCache.size > 1000) ipGeoCache.delete(ipGeoCache.keys().next().value);
        return result;
      }
    }
  } catch {
    clearTimeout(t2);
  }

  return null;
};

const extractVisitorMeta = async (req, body = {}) => {
  const ua = String(req.headers['user-agent'] || body.userAgent || '');
  const isTablet = /ipad|tablet|playbook|silk/i.test(ua);
  const isMobile = !isTablet && /mobi|android|iphone|ipod|blackberry|opera mini/i.test(ua);
  const deviceType = isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop';

  let browser = 'Other';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = 'Opera';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
  else if (/safari/i.test(ua)) browser = 'Safari';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';

  let os = 'Other';
  if (/windows/i.test(ua)) os = 'Windows';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
  else if (/linux/i.test(ua)) os = 'Linux';

  const rawCountry =
    req.headers['x-vercel-ip-country'] ||
    req.headers['cf-ipcountry'] ||
    req.headers['x-country-code'] ||
    body.country ||
    '';
  const rawRegion = req.headers['x-vercel-ip-country-region'] || body.region || '';
  const rawCity = req.headers['x-vercel-ip-city'] || body.city || '';
  const decodeHeader = (val) => {
    try {
      return decodeURIComponent(String(val || '').trim());
    } catch {
      return String(val || '').trim();
    }
  };
  const ip = extractClientIp(req);
  const isLocal = isPrivateIp(ip);

  let country = codeToCountryName(decodeHeader(rawCountry));
  let city = decodeHeader(rawCity);
  let region = decodeHeader(rawRegion);
  let lat = req.headers['x-vercel-ip-latitude'] ? Number(req.headers['x-vercel-ip-latitude']) : null;
  let lon = req.headers['x-vercel-ip-longitude'] ? Number(req.headers['x-vercel-ip-longitude']) : null;
  let isp = '';

  if (!isLocal && (!country || !city || lat === null || lon === null)) {
    const geo = await resolveIpGeo(ip);
    if (geo) {
      if (!country && geo.country) country = geo.country;
      if (!region && geo.region) region = geo.region;
      if (!city && geo.city) city = geo.city;
      if (lat === null && geo.lat !== null) lat = geo.lat;
      if (lon === null && geo.lon !== null) lon = geo.lon;
      if (geo.isp) isp = geo.isp;
    }
  }

  if (!country) country = isLocal ? 'Localhost' : 'Unknown';

  let referrer = String(body.referrer || req.headers.referer || 'Direct').trim();
  if (!referrer || referrer === 'Direct') {
    referrer = 'Direct';
  } else {
    try {
      const refUrl = new URL(referrer);
      referrer = refUrl.hostname.replace(/^www\./i, '') || 'Direct';
    } catch {
      // keep raw
    }
  }

  return { deviceType, browser, os, country, region, city, ip, isp, lat, lon, referrer };
};

const serverCache = new Map();
const getServerCache = (key) => {
  const entry = serverCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.exp) {
    serverCache.delete(key);
    return null;
  }
  return entry.val;
};
const setServerCache = (key, val, ttlMs) => {
  serverCache.set(key, { val, exp: Date.now() + ttlMs });
  if (serverCache.size > 200) {
    const oldest = serverCache.keys().next().value;
    serverCache.delete(oldest);
  }
};
const invalidateServerCache = (prefix) => {
  for (const key of serverCache.keys()) {
    if (key.startsWith(prefix)) serverCache.delete(key);
  }
};

let lastScheduledCheckAt = 0;
const publishDueScheduledBlogs = async (force = false) => {
  const nowMs = Date.now();
  if (!force && nowMs - lastScheduledCheckAt < 60 * 1000) return;
  lastScheduledCheckAt = nowMs;

  const now = new Date(nowMs);
  if (dbConnected) {
    try {
      const res = await Blog.updateMany(
        { status: 'scheduled', scheduledFor: { $lte: now } },
        { $set: { status: 'published', publishedAt: formatDisplayDate(now) } }
      );
      if (res?.modifiedCount > 0) invalidateServerCache('blogs:');
    } catch {
      // ignore
    }
    return;
  }
  const local = readLocalBlogs();
  let changed = false;
  for (const b of local) {
    if (b.status === 'scheduled' && b.scheduledFor && new Date(b.scheduledFor) <= now) {
      b.status = 'published';
      b.publishedAt = formatDisplayDate(now);
      b.updatedAt = now.toISOString();
      changed = true;
    }
  }
  if (changed) {
    writeLocalBlogs(local);
    invalidateServerCache('blogs:');
  }
};

const adminUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'editor'], default: 'editor' },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const AdminUser = mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema);

const ensurePrimaryAdminLocal = () => {
  const users = readLocalUsers();
  if (!users.some((u) => u.email === ADMIN_EMAIL)) {
    const now = new Date().toISOString();
    users.unshift({
      _id: 'primary-admin',
      name: 'Avinash Gour',
      email: ADMIN_EMAIL,
      passwordHash: hashPassword(ADMIN_PASSWORD),
      role: 'admin',
      isPrimary: true,
      createdAt: now,
    });
    writeLocalUsers(users);
  }
  return users;
};

const ensurePrimaryAdminMongo = async () => {
  const existing = await AdminUser.findOne({ email: ADMIN_EMAIL });
  if (!existing) {
    await AdminUser.create({
      name: 'Avinash Gour',
      email: ADMIN_EMAIL,
      passwordHash: hashPassword(ADMIN_PASSWORD),
      role: 'admin',
      isPrimary: true,
    });
  }
};

let dbConnected = false;
mongoose.set('bufferCommands', false);

const syncDbState = () => {
  dbConnected = mongoose.connection.readyState === 1;
};

mongoose.connection.on('connected', syncDbState);
mongoose.connection.on('reconnected', syncDbState);
mongoose.connection.on('disconnected', syncDbState);
mongoose.connection.on('error', syncDbState);

const connectMongo = async () => {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 4000,
      socketTimeoutMS: 15000,
    });
    syncDbState();
    console.log('MongoDB connected');
  } catch {
    syncDbState();
    console.log('MongoDB not running locally — using local JSON fallback & retrying automatically.');
  }
};

connectMongo();
setInterval(() => {
  if (mongoose.connection.readyState === 0) {
    connectMongo().catch(() => {});
  }
}, 20000);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', stack: 'MERN', dbConnected });
});

const SYSTEM_PROMPT = `You are Avinash Gour's official AI Advisor on his Founder Portfolio website.
Facts about Avinash Gour (Avinash Sir):
- Name: Avinash Gour, Founder & CEO of Infotive Solutions and Founder of Code of School (EdTech venture with 1,500+ learners).
- Core Services at Infotive Solutions:
  1. AI & Automation: Custom AI agents (RAG chatbots, voice-to-CRM), n8n/Make workflows, and API integrations saving 100+ hours/month.
  2. Website Development: High-converting Webflow, React & MERN web applications wired to AI & automation backends.
  3. Digital Marketing: Performance ads (Meta/Google), SEO, and automated lead-nurture funnels.
  4. Video Production: Brand films, short-form reels, and motion graphics.
- Process: Understand -> Plan -> Build -> Launch. Typical sprint: 2-3 weeks.
- Global presence: HQ in India, serving USA, UK, UAE, Singapore, and Australia (40+ systems deployed, 12,000+ hours automated).

Strict Rules:
1. ALWAYS reply in clear, professional English (2-4 sentences max) in real time.
2. ONLY answer questions related to Avinash Gour (Avinash Sir), Infotive Solutions, Code of School, AI & Automation, Website Development, Digital Marketing, Video Production, or working with his team.
3. If the user asks ANY unrelated/off-topic question (e.g., politics, movies, general trivia), reply ONLY with: "This question is not related to Avinash Gour or his work at Infotive Solutions. Please ask about his services, ventures, or expertise."`;

const ENGLISH_KB = [
  {
    keywords: ['avinash', 'gour', 'sir', 'specialize', 'expertise', 'services', 'work', 'about', 'founder'],
    reply:
      'Avinash Gour is the Founder & CEO of Infotive Solutions and Code of School. He specializes in AI & Automation (custom AI agents, n8n/Make workflows), Website Development (Webflow, React/MERN), Digital Marketing, and Video Production.',
  },
  {
    keywords: ['hi', 'hello', 'hey', 'greetings'],
    reply:
      "Hello! I'm Avinash Gour's AI Advisor. Feel free to ask anything about Infotive Solutions, Code of School, AI Agents, n8n/Make Automation, Webflow engineering, or booking a strategy call.",
  },
  {
    keywords: ['webflow', 'website', 'frontend', 'design', 'ui', 'ux'],
    reply:
      'At Infotive Solutions, we build high-converting Webflow websites wired directly to n8n/Make webhooks and custom AI chatbots—turning static sites into 24/7 lead qualification engines.',
  },
  {
    keywords: ['code of school', 'school', 'course', 'learn', 'education', 'edtech'],
    reply:
      'Code of School is Avinash Gour’s EdTech venture focused on practical AI, Automation, and modern tech skills, with over 1,500+ learners.',
  },
  {
    keywords: ['team', 'infotive', 'company', 'agency', 'who'],
    reply:
      'Avinash Gour leads a specialized team at Infotive Solutions comprising AI Engineers, Automation Architects (n8n/Make), and Webflow Developers, having deployed 40+ production systems globally.',
  },
  {
    keywords: ['automation', 'n8n', 'make', 'zapier', 'workflow', 'manual', 'crm'],
    reply:
      'We automate repetitive operations—like CRM syncing, lead enrichment, invoice parsing, and Slack/Notion updates—using n8n, Make, and custom APIs, saving clients 100+ hours per month.',
  },
  {
    keywords: ['ai', 'agent', 'chatbot', 'rag', 'llm', 'voice', 'gpt', 'claude'],
    reply:
      'We build custom RAG chatbots, Voice-to-CRM agents, and autonomous multi-step AI agents trained on your company knowledge base.',
  },
  {
    keywords: ['price', 'cost', 'budget', 'pricing', 'time', 'timeline', 'long'],
    reply:
      'A standard AI & Automation sprint takes 2–3 weeks to launch. Share your workflow in the Contact section below and our team will send a tailored roadmap within 24 hours.',
  },
  {
    keywords: ['marketing', 'digital marketing', 'seo', 'ads', 'roas', 'funnel', 'growth'],
    reply:
      'Infotive Solutions provides full-funnel Digital Marketing—including Meta & Google Ads, SEO, and automated lead-nurture pipelines—designed to maximize your ROAS.',
  },
  {
    keywords: ['video', 'production', 'reel', 'reels', 'shoot', 'editing', 'motion'],
    reply:
      'Our Video Production team creates high-impact brand films, short-form reels, and motion graphics tailored for social growth and high-converting ad campaigns.',
  },
  {
    keywords: ['contact', 'call', 'book', 'hire', 'meet', 'connect', 'email'],
    reply:
      'You can book a strategy call using the Contact form at the bottom of the page. Avinash and the Infotive Solutions team respond within 24 hours.',
  },
];

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  // Real-time AI response via Google Gemini API
  if (process.env.GEMINI_API_KEY) {
    try {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-goog-api-key': process.env.GEMINI_API_KEY,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ role: 'user', parts: [{ text: message }] }],
          }),
        }
      );
      const data = await response.json();
      const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (aiText) {
        return res.json({ reply: aiText });
      }
    } catch (err) {
      console.error('Gemini API error, using fallback:', err.message);
    }
  }

  const q = message.toLowerCase();
  let bestMatch = null;
  let bestScore = 0;

  for (const item of ENGLISH_KB) {
    const score = item.keywords.reduce((acc, kw) => (q.includes(kw) ? acc + 1 : acc), 0);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  }

  const reply =
    bestMatch?.reply ||
    'This question is not related to Avinash Gour or his work in AI, Automation, and Webflow. Please ask about his services, ventures, or expertise.';

  return res.json({ reply });
});

app.post('/api/contact', async (req, res) => {
  const { name, email, message, formType, sourcePage } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const meta = await extractVisitorMeta(req, req.body);
  const leadDoc = {
    formType: String(formType || 'Contact Call'),
    sourcePage: String(sourcePage || '/contact'),
    name: String(name).trim(),
    email: String(email).trim(),
    payload: { message: String(message).trim() },
    country: meta.country,
    region: meta.region,
    city: meta.city,
    ip: meta.ip,
    isp: meta.isp,
    deviceType: meta.deviceType,
    browser: meta.browser,
    os: meta.os,
    referrer: meta.referrer,
    visitorId: String(body.visitorId || '').slice(0, 80),
    visitCount: Math.max(1, Number(body.visitCount) || 1),
    isReturning: Boolean(body.isReturning),
    landingPage: String(body.landingPage || '').slice(0, 180),
    pagesVisited: Math.max(1, Number(body.pagesVisited) || 1),
    screenResolution: String(body.screenResolution || '').slice(0, 32),
    timezone: String(body.timezone || '').slice(0, 64),
    utmSource: String(body.utmSource || '').slice(0, 80),
    utmCampaign: String(body.utmCampaign || '').slice(0, 80),
    adPlatform: String(body.adPlatform || '').slice(0, 40),
    status: 'new',
  };
  try {
    if (dbConnected) {
      const saved = await Contact.create({ name, email, message });
      await LeadSubmission.create(leadDoc);
      return res.status(201).json({ success: true, data: saved });
    }
    const localLeads = readLocalJson(LEADS_FALLBACK_FILE);
    localLeads.unshift({
      _id: crypto.randomUUID(),
      ...leadDoc,
      createdAt: new Date().toISOString(),
    });
    writeLocalJson(LEADS_FALLBACK_FILE, localLeads.slice(0, 1000));
    return res.status(201).json({ success: true, data: { name, email, message, mode: 'local-json' } });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save inquiry.' });
  }
});

// ---------- VISITOR TRACKING & ANALYTICS ROUTES ----------
app.post('/api/track', async (req, res) => {
  const body = req.body || {};
  const eventId = body.eventId ? String(body.eventId) : '';
  const durationMs = Math.max(0, Math.min(3600000, Number(body.durationMs) || 0));
  const pageLoadMs = Math.max(0, Math.min(60000, Math.round(Number(body.pageLoadMs) || 0)));
  const scrollDepthPct = Math.max(0, Math.min(100, Math.round(Number(body.scrollDepthPct) || 0)));
  const clickCount = Math.max(0, Math.min(500, Math.round(Number(body.clickCount) || 0)));
  const lastClickedCta = String(body.lastClickedCta || '').trim().slice(0, 80);
  const isExit = Boolean(body.isExit);
  const is404 = Boolean(body.is404);
  const blogShared = Boolean(body.blogShared);
  const outboundClicks = Array.isArray(body.outboundClicks)
    ? body.outboundClicks.map((x) => String(x || '').trim().slice(0, 90)).filter(Boolean).slice(0, 20)
    : [];
  const blogSearchTerms = Array.isArray(body.blogSearchTerms)
    ? body.blogSearchTerms.map((x) => String(x || '').trim().slice(0, 80)).filter(Boolean).slice(0, 10)
    : [];
  const faqOpened = Array.isArray(body.faqOpened)
    ? body.faqOpened.map((x) => String(x || '').trim().slice(0, 140)).filter(Boolean).slice(0, 15)
    : [];

  try {
    // Update engagement telemetry (duration, scroll depth, CTA clicks, speed, exit, blog/outbound)
    if (
      eventId &&
      (durationMs > 0 ||
        pageLoadMs > 0 ||
        scrollDepthPct > 0 ||
        clickCount > 0 ||
        lastClickedCta ||
        isExit ||
        is404 ||
        blogShared ||
        outboundClicks.length > 0 ||
        blogSearchTerms.length > 0 ||
        faqOpened.length > 0)
    ) {
      const updateFields = {};
      if (durationMs > 0) updateFields.durationMs = durationMs;
      if (pageLoadMs > 0) updateFields.pageLoadMs = pageLoadMs;
      if (scrollDepthPct > 0) updateFields.scrollDepthPct = scrollDepthPct;
      if (clickCount > 0) updateFields.clickCount = clickCount;
      if (lastClickedCta) updateFields.lastClickedCta = lastClickedCta;
      if (isExit) updateFields.isExit = true;
      if (is404) updateFields.is404 = true;
      if (blogShared) updateFields.blogShared = true;

      if (dbConnected && mongoose.isValidObjectId(eventId)) {
        const updateDoc = {};
        if (Object.keys(updateFields).length > 0) updateDoc.$set = updateFields;
        const addToSet = {};
        if (outboundClicks.length > 0) addToSet.outboundClicks = { $each: outboundClicks };
        if (blogSearchTerms.length > 0) addToSet.blogSearchTerms = { $each: blogSearchTerms };
        if (faqOpened.length > 0) addToSet.faqOpened = { $each: faqOpened };
        if (Object.keys(addToSet).length > 0) updateDoc.$addToSet = addToSet;
        await VisitorEvent.findByIdAndUpdate(eventId, updateDoc);
      } else {
        const local = readLocalJson(VISITORS_FALLBACK_FILE);
        const idx = local.findIndex((v) => v._id === eventId);
        if (idx !== -1) {
          Object.assign(local[idx], updateFields);
          if (outboundClicks.length > 0) {
            local[idx].outboundClicks = Array.from(
              new Set([...(local[idx].outboundClicks || []), ...outboundClicks])
            );
          }
          if (blogSearchTerms.length > 0) {
            local[idx].blogSearchTerms = Array.from(
              new Set([...(local[idx].blogSearchTerms || []), ...blogSearchTerms])
            );
          }
          if (faqOpened.length > 0) {
            local[idx].faqOpened = Array.from(
              new Set([...(local[idx].faqOpened || []), ...faqOpened])
            );
          }
          writeLocalJson(VISITORS_FALLBACK_FILE, local);
        }
      }
      return res.json({ ok: true });
    }

    const pagePath = String(body.path || '/').slice(0, 200);
    if (pagePath.startsWith('/admin')) return res.json({ ok: true, skipped: true });

    const meta = await extractVisitorMeta(req, body);
    if (isBotOrFakeVisit(req, meta, body)) {
      recordCrawlerHit(req, pagePath);
      return res.json({ ok: true, skipped: 'bot' });
    }
    const event = {
      path: pagePath,
      pageTitle: String(body.pageTitle || '').slice(0, 160),
      referrer: meta.referrer,
      utmSource: String(body.utmSource || '').slice(0, 80),
      utmMedium: String(body.utmMedium || '').slice(0, 80),
      utmCampaign: String(body.utmCampaign || '').slice(0, 80),
      utmTerm: String(body.utmTerm || '').slice(0, 80),
      utmContent: String(body.utmContent || '').slice(0, 80),
      adPlatform: String(body.adPlatform || '').slice(0, 40),
      country: meta.country,
      region: meta.region,
      city: meta.city,
      ip: meta.ip,
      isp: meta.isp,
      lat: meta.lat,
      lon: meta.lon,
      deviceType: meta.deviceType,
      browser: meta.browser,
      os: meta.os,
      screenResolution: String(body.screenResolution || '').slice(0, 32),
      viewport: String(body.viewport || '').slice(0, 32),
      timezone: String(body.timezone || '').slice(0, 64),
      connectionType: String(body.connectionType || '').slice(0, 24),
      deviceMemory: String(body.deviceMemory || '').slice(0, 16),
      cpuCores: Number.isFinite(Number(body.cpuCores)) ? Number(body.cpuCores) : null,
      language: String(body.language || 'en').slice(0, 10),
      theme: String(body.theme || 'dark').slice(0, 10),
      visitorId: String(body.visitorId || '').slice(0, 80),
      visitCount: Math.max(1, Number(body.visitCount) || 1),
      isReturning: Boolean(body.isReturning),
      landingPage: String(body.landingPage || '').slice(0, 180),
      previousPath: String(body.previousPath || '').slice(0, 180),
      sessionId: String(body.sessionId || '').slice(0, 80),
      durationMs: 0,
      pageLoadMs,
      scrollDepthPct: 0,
      clickCount: 0,
      lastClickedCta: '',
      isExit: false,
      is404: false,
      outboundClicks: [],
      blogSearchTerms: [],
      faqOpened: [],
      blogShared: false,
    };

    if (dbConnected) {
      const created = await VisitorEvent.create(event);
      invalidateServerCache('analytics:');
      return res.status(201).json({ ok: true, eventId: created._id });
    }

    const local = readLocalJson(VISITORS_FALLBACK_FILE);
    const id = crypto.randomUUID();
    local.unshift({ _id: id, ...event, createdAt: new Date().toISOString() });
    writeLocalJson(VISITORS_FALLBACK_FILE, local.slice(0, 2000));
    invalidateServerCache('analytics:');
    return res.status(201).json({ ok: true, eventId: id });
  } catch {
    return res.status(200).json({ ok: false });
  }
});

app.get('/api/admin/analytics', requireAdmin, async (req, res) => {
  const range = String(req.query.range || '30d');
  const pageFilter = String(req.query.page || '').trim();
  const tzOffsetMin = Number.isFinite(Number(req.query.tz)) ? Number(req.query.tz) : -330; // Default IST (+5:30)
  const forceFresh = req.query.fresh === '1';
  const cacheKey = `analytics:${range}:${pageFilter}:${tzOffsetMin}`;
  if (!forceFresh) {
    const cached = getServerCache(cacheKey);
    if (cached) return res.json(cached);
  }
  const since =
    range === '30m'
      ? new Date(Date.now() - 30 * 60 * 1000)
      : range === '24h'
      ? new Date(Date.now() - 24 * 60 * 60 * 1000)
      : range === '7d'
      ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      : range === '90d'
      ? new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
      : range === 'all'
      ? new Date(0)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const days =
    range === '30m' ? 1 : range === '24h' ? 1 : range === '7d' ? 7 : range === '90d' ? 90 : range === 'all' ? 3650 : 30;

  try {
    let allEvents = [];
    let leads = [];
    if (dbConnected) {
      const dateQuery = range === 'all' ? {} : { createdAt: { $gte: since } };
      allEvents = await VisitorEvent.find(dateQuery).sort({ createdAt: -1 }).limit(5000).lean();
      leads = await LeadSubmission.find(dateQuery).sort({ createdAt: -1 }).limit(1000).lean();
    } else {
      allEvents = readLocalJson(VISITORS_FALLBACK_FILE).filter(
        (e) => range === 'all' || new Date(e.createdAt || 0) >= since
      );
      leads = readLocalJson(LEADS_FALLBACK_FILE).filter(
        (l) => range === 'all' || new Date(l.createdAt || 0) >= since
      );
    }

    const humanEvents = allEvents.filter((e) => !isCloudHeadlessSignature(e, e.screenResolution));
    const events = pageFilter ? humanEvents.filter((e) => e.path === pageFilter) : humanEvents;
    const totalViews = events.length;
    const uniqueSessions = new Set(events.map((e) => e.sessionId || e._id)).size;
    const timedEvents = events.filter((e) => Number(e.durationMs) > 0);
    const avgTimeSec = timedEvents.length
      ? Math.round(
          timedEvents.reduce((acc, e) => acc + Math.min(600000, Number(e.durationMs)), 0) /
            timedEvents.length /
            1000
        )
      : 0;
    const scrolledEvents = events.filter((e) => Number(e.scrollDepthPct) > 0);
    const avgScrollPct = scrolledEvents.length
      ? Math.round(
          scrolledEvents.reduce((acc, e) => acc + Math.min(100, Number(e.scrollDepthPct)), 0) /
            scrolledEvents.length
        )
      : 0;
    const returningEvents = events.filter((e) => e.isReturning || Number(e.visitCount) > 1).length;
    const returningPct = totalViews > 0 ? Math.round((returningEvents / totalViews) * 100) : 0;
    const loadedEvents = events.filter((e) => Number(e.pageLoadMs) > 0);
    const avgLoadMs = loadedEvents.length
      ? Math.round(
          loadedEvents.reduce((acc, e) => acc + Math.min(30000, Number(e.pageLoadMs)), 0) /
            loadedEvents.length
        )
      : 0;
    const totalLeads = leads.length;
    const conversionRate =
      uniqueSessions > 0 ? Number(((totalLeads / uniqueSessions) * 100).toFixed(1)) : 0;
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    const onlineNow = new Set(
      allEvents
        .filter((e) => new Date(e.createdAt || 0) >= fiveMinsAgo)
        .map((e) => e.sessionId || e._id)
    ).size;
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
    const eventsLast30m = allEvents.filter((e) => new Date(e.createdAt || 0) >= thirtyMinsAgo);
    const viewsLast30Min = eventsLast30m.length;
    const visitorsLast30Min = new Set(eventsLast30m.map((e) => e.sessionId || e._id)).size;

    // Client-timezone-adjusted bucket key helper
    const toTzDate = (ms) => new Date(ms - tzOffsetMin * 60000);
    const getBucketKey = (dtInput) => {
      const d = toTzDate(new Date(dtInput || Date.now()).getTime());
      const iso = d.toISOString();
      if (range === '24h') return `${iso.slice(0, 10)} ${iso.slice(11, 13)}:00`;
      if (range === '30m') {
        const minBucket = String(Math.floor(Number(iso.slice(14, 16)) / 5) * 5).padStart(2, '0');
        return `${iso.slice(0, 10)} ${iso.slice(11, 13)}:${minBucket}`;
      }
      return iso.slice(0, 10);
    };

    const dailyMap = new Map();
    if (range === '30m') {
      const nowMs = Date.now();
      for (let i = 5; i >= 0; i -= 1) {
        const key = getBucketKey(nowMs - i * 5 * 60 * 1000);
        if (!dailyMap.has(key)) dailyMap.set(key, { date: key, views: 0, sessions: new Set(), leads: 0 });
      }
    } else if (range === '24h') {
      const nowMs = Date.now();
      for (let h = 23; h >= 0; h -= 1) {
        const key = getBucketKey(nowMs - h * 3600 * 1000);
        if (!dailyMap.has(key)) dailyMap.set(key, { date: key, views: 0, sessions: new Set(), leads: 0 });
      }
    } else {
      const trendDays = Math.min(days, 30);
      for (let d = trendDays - 1; d >= 0; d -= 1) {
        const key = getBucketKey(Date.now() - d * 24 * 60 * 60 * 1000);
        if (!dailyMap.has(key)) dailyMap.set(key, { date: key, views: 0, sessions: new Set(), leads: 0 });
      }
    }
    for (const ev of events) {
      const key = getBucketKey(ev.createdAt);
      if (dailyMap.has(key)) {
        const entry = dailyMap.get(key);
        entry.views += 1;
        entry.sessions.add(ev.sessionId || ev._id);
      }
    }
    for (const ld of leads) {
      const key = getBucketKey(ld.createdAt);
      if (dailyMap.has(key)) {
        dailyMap.get(key).leads += 1;
      }
    }
    const dailyTrend = Array.from(dailyMap.values()).map((d) => ({
      date: d.date,
      views: d.views,
      uniqueVisitors: d.sessions.size,
      leads: d.leads,
    }));

    // Page-by-page breakdown (from allEvents in range so route filter selector stays complete)
    const pageMap = new Map();
    for (const ev of allEvents) {
      const p = ev.path || '/';
      if (!pageMap.has(p)) {
        pageMap.set(p, {
          path: p,
          views: 0,
          sessions: new Set(),
          durationSum: 0,
          durationCount: 0,
          scrollSum: 0,
          scrollCount: 0,
          loadSum: 0,
          loadCount: 0,
          exitCount: 0,
          mobileCount: 0,
          countries: {},
          sources: {},
        });
      }
      const row = pageMap.get(p);
      row.views += 1;
      row.sessions.add(ev.sessionId || ev._id);
      if (Number(ev.durationMs) > 0) {
        row.durationSum += Math.min(600000, Number(ev.durationMs));
        row.durationCount += 1;
      }
      if (Number(ev.scrollDepthPct) > 0) {
        row.scrollSum += Math.min(100, Number(ev.scrollDepthPct));
        row.scrollCount += 1;
      }
      if (Number(ev.pageLoadMs) > 0) {
        row.loadSum += Math.min(30000, Number(ev.pageLoadMs));
        row.loadCount += 1;
      }
      if (ev.isExit) row.exitCount += 1;
      if (ev.deviceType === 'Mobile') row.mobileCount += 1;
      const c = ev.country || 'Unknown';
      row.countries[c] = (row.countries[c] || 0) + 1;
      const s = ev.utmSource || ev.referrer || 'Direct';
      row.sources[s] = (row.sources[s] || 0) + 1;
    }

    const topKey = (obj) =>
      Object.entries(obj).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown';

    const pageBreakdown = Array.from(pageMap.values())
      .map((r) => ({
        path: r.path,
        views: r.views,
        uniqueVisitors: r.sessions.size,
        avgTimeSec: r.durationCount ? Math.round(r.durationSum / r.durationCount / 1000) : 0,
        avgScrollPct: r.scrollCount ? Math.round(r.scrollSum / r.scrollCount) : 0,
        avgLoadMs: r.loadCount ? Math.round(r.loadSum / r.loadCount) : 0,
        exitCount: r.exitCount,
        exitPct: r.views ? Math.round((r.exitCount / r.views) * 100) : 0,
        mobilePct: r.views ? Math.round((r.mobileCount / r.views) * 100) : 0,
        topCountry: topKey(r.countries),
        topSource: topKey(r.sources),
      }))
      .sort((a, b) => b.views - a.views);

    // Country breakdown
    const countryMap = new Map();
    const deviceCounts = { Desktop: 0, Mobile: 0, Tablet: 0 };
    const sourceMap = new Map();

    for (const ev of events) {
      const c = ev.country || 'Unknown';
      if (!countryMap.has(c)) countryMap.set(c, { country: c, views: 0, sessions: new Set() });
      countryMap.get(c).views += 1;
      countryMap.get(c).sessions.add(ev.sessionId || ev._id);

      const dev = ev.deviceType || 'Desktop';
      deviceCounts[dev] = (deviceCounts[dev] || 0) + 1;

      const src = ev.utmSource || ev.referrer || 'Direct';
      sourceMap.set(src, (sourceMap.get(src) || 0) + 1);
    }

    const countryBreakdown = Array.from(countryMap.values())
      .map((c) => ({ country: c.country, views: c.views, uniqueVisitors: c.sessions.size }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 12);

    const deviceBreakdown = Object.entries(deviceCounts).map(([device, count]) => ({
      device,
      count,
    }));

    const sourceBreakdown = Array.from(sourceMap.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const recentVisitors = (
      pageFilter ? events.filter((e) => e.path === pageFilter) : events
    ).slice(0, 60);

    const mapPointMap = new Map();
    for (const ev of events) {
      if (typeof ev.lat === 'number' && typeof ev.lon === 'number') {
        const key = `${ev.city || ''}|${ev.region || ''}|${ev.country || ''}`;
        if (!mapPointMap.has(key)) {
          mapPointMap.set(key, {
            key,
            city: ev.city || '',
            region: ev.region || '',
            country: ev.country || 'Unknown',
            lat: ev.lat,
            lon: ev.lon,
            isp: ev.isp || '',
            views: 0,
            sessions: new Set(),
          });
        }
        const mp = mapPointMap.get(key);
        mp.views += 1;
        mp.sessions.add(ev.sessionId || ev._id);
      }
    }
    const mapPoints = Array.from(mapPointMap.values())
      .map((m) => ({
        key: m.key,
        city: m.city,
        region: m.region,
        country: m.country,
        lat: m.lat,
        lon: m.lon,
        isp: m.isp,
        views: m.views,
        uniqueVisitors: m.sessions.size,
      }))
      .sort((a, b) => b.views - a.views);

    let chatbotStats = [];
    let recentAudit = [];
    let crawlerStats = [];
    if (dbConnected) {
      [chatbotStats, recentAudit, crawlerStats] = await Promise.all([
        ChatbotClick.find().sort({ clicks: -1 }).limit(8).lean(),
        AuditLog.find().sort({ createdAt: -1 }).limit(5).lean(),
        CrawlerHit.find().sort({ lastSeenAt: -1 }).limit(12).lean(),
      ]);
    } else {
      chatbotStats = readLocalJson(CHATBOT_STATS_FALLBACK_FILE)
        .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
        .slice(0, 8);
      recentAudit = readLocalJson(AUDIT_FALLBACK_FILE).slice(0, 5);
      crawlerStats = Array.from(localCrawlerHits.values()).sort(
        (a, b) => new Date(b.lastSeenAt) - new Date(a.lastSeenAt)
      );
    }

    const ctaMap = new Map();
    const outboundMap = new Map();
    const blogSearchMap = new Map();
    const faqOpenMap = new Map();
    const exitPageMap = new Map();
    const hourBuckets = Array.from({ length: 24 }, (_, h) => ({ hour: h, views: 0 }));
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayBuckets = dayNames.map((day, idx) => ({ day, idx, views: 0 }));
    const highIntentSessionIds = new Set();
    let blogSharesCount = 0;

    for (const ev of allEvents) {
      const sid = ev.sessionId || ev._id;
      if (
        ev.path === '/contact' ||
        ev.path === '/ai-map' ||
        ev.path === '/expertise' ||
        String(ev.path || '').startsWith('/tools/')
      ) {
        highIntentSessionIds.add(sid);
      }
    }

    for (const ev of events) {
      const label = String(ev.lastClickedCta || '').trim();
      if (label) {
        ctaMap.set(label, (ctaMap.get(label) || 0) + 1);
      }
      (ev.outboundClicks || []).forEach((ob) => {
        const key = String(ob || '').trim();
        if (key) outboundMap.set(key, (outboundMap.get(key) || 0) + 1);
      });
      (ev.blogSearchTerms || []).forEach((term) => {
        const key = String(term || '').trim().toLowerCase();
        if (key) blogSearchMap.set(key, (blogSearchMap.get(key) || 0) + 1);
      });
      (ev.faqOpened || []).forEach((fq) => {
        const key = String(fq || '').trim();
        if (key) faqOpenMap.set(key, (faqOpenMap.get(key) || 0) + 1);
      });
      if (ev.blogShared) blogSharesCount += 1;
      if (ev.isExit && ev.path) {
        exitPageMap.set(ev.path, (exitPageMap.get(ev.path) || 0) + 1);
      }
      const tzDt = toTzDate(new Date(ev.createdAt || Date.now()).getTime());
      const h = tzDt.getUTCHours();
      const d = tzDt.getUTCDay();
      if (hourBuckets[h]) hourBuckets[h].views += 1;
      if (dayBuckets[d]) dayBuckets[d].views += 1;
    }

    const topClickedCtas = Array.from(ctaMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
    const topOutboundClicks = Array.from(outboundMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
    const topBlogSearches = Array.from(blogSearchMap.entries())
      .map(([term, count]) => ({ term, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
    const topOpenedFaqs = Array.from(faqOpenMap.entries())
      .map(([question, count]) => ({ question, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
    const exitPages = Array.from(exitPageMap.entries())
      .map(([path, exits]) => ({ path, exits }))
      .sort((a, b) => b.exits - a.exits)
      .slice(0, 6);

    const allUniqueSessions = new Set(allEvents.map((e) => e.sessionId || e._id)).size;
    const conversionFunnel = {
      totalVisitors: allUniqueSessions,
      highIntentVisitors: highIntentSessionIds.size,
      formSubmissions: totalLeads,
    };

    // Real Bounce Rate % (sessions with 1 view and <10s duration)
    const sessionStatsMap = new Map();
    for (const ev of events) {
      const sid = String(ev.sessionId || ev._id);
      const cur = sessionStatsMap.get(sid) || { count: 0, maxDur: 0 };
      cur.count += 1;
      cur.maxDur = Math.max(cur.maxDur, Number(ev.durationMs) || 0);
      sessionStatsMap.set(sid, cur);
    }
    let bouncedSessions = 0;
    for (const st of sessionStatsMap.values()) {
      if (st.count === 1 && st.maxDur < 10000) bouncedSessions += 1;
    }
    const bounceRatePct =
      sessionStatsMap.size > 0 ? Math.round((bouncedSessions / sessionStatsMap.size) * 100) : 0;

    // Real Active Visitors in last 5 mins (details, not just count)
    const activeNowMap = new Map();
    for (const ev of allEvents) {
      if (new Date(ev.createdAt || 0) < fiveMinsAgo) continue;
      const sid = String(ev.sessionId || ev._id);
      if (!activeNowMap.has(sid)) {
        activeNowMap.set(sid, {
          sessionId: sid,
          path: ev.path || '/',
          city: ev.city || '',
          country: ev.country || 'Unknown',
          deviceType: ev.deviceType || 'Desktop',
          createdAt: ev.createdAt,
        });
      }
    }
    const activeVisitorsNow = Array.from(activeNowMap.values()).slice(0, 8);

    // Real Campaign / Ad Platform Breakdown
    const campaignMap = new Map();
    for (const ev of events) {
      const camp = [ev.adPlatform, ev.utmCampaign || ev.utmSource].filter(Boolean).join(' • ');
      if (!camp) continue;
      if (!campaignMap.has(camp)) campaignMap.set(camp, { campaign: camp, views: 0, sessions: new Set(), leads: 0 });
      const row = campaignMap.get(camp);
      row.views += 1;
      row.sessions.add(ev.sessionId || ev._id);
    }
    for (const ld of leads) {
      const camp = [ld.adPlatform, ld.utmCampaign || ld.utmSource].filter(Boolean).join(' • ');
      if (camp && campaignMap.has(camp)) {
        campaignMap.get(camp).leads += 1;
      }
    }
    const campaignBreakdown = Array.from(campaignMap.values())
      .map((c) => ({
        campaign: c.campaign,
        views: c.views,
        uniqueVisitors: c.sessions.size,
        leads: c.leads,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8);

    // Real Language & Theme Preferences
    const langMap = new Map();
    const themeMap = new Map();
    for (const ev of events) {
      const l = String(ev.language || 'en').toUpperCase();
      langMap.set(l, (langMap.get(l) || 0) + 1);
      const th = String(ev.theme || 'dark').toLowerCase() === 'light' ? 'Light' : 'Dark';
      themeMap.set(th, (themeMap.get(th) || 0) + 1);
    }
    const languageBreakdown = Array.from(langMap.entries())
      .map(([language, count]) => ({ language, count }))
      .sort((a, b) => b.count - a.count);
    const themeBreakdown = Array.from(themeMap.entries())
      .map(([theme, count]) => ({ theme, count }))
      .sort((a, b) => b.count - a.count);

    // Built-in Search & SEO Console aggregations (Organic Search + 404 Monitor)
    const searchEngineRegex = /google|bing|duckduckgo|yahoo|baidu|yandex|ecosia|search/i;
    const organicEvents = allEvents.filter(
      (ev) => searchEngineRegex.test(String(ev.referrer || '')) || String(ev.utmMedium || '').toLowerCase() === 'organic'
    );
    const organicEngineMap = new Map();
    const organicPageMap = new Map();
    for (const ev of organicEvents) {
      const ref = String(ev.referrer || '').toLowerCase();
      let engine = 'Other Search';
      if (ref.includes('google')) engine = 'Google Search';
      else if (ref.includes('bing')) engine = 'Bing';
      else if (ref.includes('duckduckgo')) engine = 'DuckDuckGo';
      else if (ref.includes('yahoo')) engine = 'Yahoo';
      organicEngineMap.set(engine, (organicEngineMap.get(engine) || 0) + 1);

      const p = ev.path || '/';
      if (!organicPageMap.has(p)) {
        organicPageMap.set(p, { path: p, views: 0, durationSum: 0, durationCount: 0, scrollSum: 0, scrollCount: 0 });
      }
      const op = organicPageMap.get(p);
      op.views += 1;
      if (Number(ev.durationMs) > 0) {
        op.durationSum += Math.min(600000, Number(ev.durationMs));
        op.durationCount += 1;
      }
      if (Number(ev.scrollDepthPct) > 0) {
        op.scrollSum += Math.min(100, Number(ev.scrollDepthPct));
        op.scrollCount += 1;
      }
    }

    const crawl404Map = new Map();
    for (const ev of allEvents) {
      if (!ev.is404) continue;
      const p = ev.path || '/';
      const cur = crawl404Map.get(p) || { path: p, hits: 0, lastSeen: ev.createdAt, referrer: ev.referrer || 'Direct' };
      cur.hits += 1;
      if (new Date(ev.createdAt || 0) > new Date(cur.lastSeen || 0)) {
        cur.lastSeen = ev.createdAt;
        cur.referrer = ev.referrer || 'Direct';
      }
      crawl404Map.set(p, cur);
    }

    const searchConsole = {
      organicViews: organicEvents.length,
      organicUnique: new Set(organicEvents.map((e) => e.sessionId || e._id)).size,
      organicByEngine: Array.from(organicEngineMap.entries())
        .map(([engine, count]) => ({ engine, count }))
        .sort((a, b) => b.count - a.count),
      organicLandingPages: Array.from(organicPageMap.values())
        .map((r) => ({
          path: r.path,
          views: r.views,
          avgTimeSec: r.durationCount ? Math.round(r.durationSum / r.durationCount / 1000) : 0,
          avgScrollPct: r.scrollCount ? Math.round(r.scrollSum / r.scrollCount) : 0,
        }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 8),
      crawlErrors404: Array.from(crawl404Map.values())
        .sort((a, b) => b.hits - a.hits)
        .slice(0, 12),
      crawlers: crawlerStats,
    };

    const formTypeMap = new Map();
    for (const ld of leads) {
      const ft = ld.formType || 'General Form';
      formTypeMap.set(ft, (formTypeMap.get(ft) || 0) + 1);
    }
    const formBreakdown = Array.from(formTypeMap.entries())
      .map(([formType, count]) => ({ formType, count }))
      .sort((a, b) => b.count - a.count);

    const recentLeads = leads.slice(0, 5).map((l) => ({
      _id: l._id,
      formType: l.formType || 'General Form',
      name: l.name || '',
      email: l.email || '',
      targetUrl: l.targetUrl || '',
      country: l.country || '',
      city: l.city || '',
      status: l.status || 'new',
      isReturning: Boolean(l.isReturning),
      visitCount: l.visitCount || 1,
      createdAt: l.createdAt,
    }));

    const analyticsPayload = {
      kpis: {
        totalViews,
        uniqueVisitors: uniqueSessions,
        avgTimeSec,
        avgScrollPct,
        avgLoadMs,
        returningPct,
        bounceRatePct,
        totalLeads,
        conversionRate,
        onlineNow,
        viewsLast30Min,
        visitorsLast30Min,
        topPage: pageBreakdown[0]?.path || '/',
        topCountry: countryBreakdown[0]?.country || 'Unknown',
        topBotQuestion: chatbotStats[0]?.question || '',
        topBotClicks: chatbotStats[0]?.clicks || 0,
      },
      dailyTrend,
      pageBreakdown,
      countryBreakdown,
      deviceBreakdown,
      sourceBreakdown,
      mapPoints,
      recentVisitors,
      activeVisitorsNow,
      topChatbotQuestions: chatbotStats,
      topClickedCtas,
      topOutboundClicks,
      topBlogSearches,
      topOpenedFaqs,
      blogSharesCount,
      exitPages,
      peakHours: hourBuckets,
      peakDays: dayBuckets,
      campaignBreakdown,
      languageBreakdown,
      themeBreakdown,
      conversionFunnel,
      searchConsole,
      formBreakdown,
      recentLeads,
      recentAudit,
    };
    setServerCache(cacheKey, analyticsPayload, 30 * 1000);
    return res.json(analyticsPayload);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load analytics.' });
  }
});

// ---------- UNIFIED LEADS & ALL-FORMS ROUTES ----------
app.post('/api/leads', async (req, res) => {
  const body = req.body || {};
  const meta = await extractVisitorMeta(req, body);
  const doc = {
    formType: String(body.formType || 'General Form').slice(0, 80),
    sourcePage: String(body.sourcePage || '/').slice(0, 180),
    name: String(body.name || '').trim().slice(0, 120),
    email: String(body.email || '').trim().slice(0, 140),
    phone: String(body.phone || '').trim().slice(0, 40),
    company: String(body.company || '').trim().slice(0, 120),
    targetUrl: String(body.targetUrl || '').trim().slice(0, 260),
    payload: body.payload && typeof body.payload === 'object' ? body.payload : {},
    country: meta.country,
    region: meta.region,
    city: meta.city,
    ip: meta.ip,
    isp: meta.isp,
    deviceType: meta.deviceType,
    browser: meta.browser,
    os: meta.os,
    referrer: meta.referrer,
    visitorId: String(body.visitorId || '').slice(0, 80),
    visitCount: Math.max(1, Number(body.visitCount) || 1),
    isReturning: Boolean(body.isReturning),
    landingPage: String(body.landingPage || '').slice(0, 180),
    pagesVisited: Math.max(1, Number(body.pagesVisited) || 1),
    screenResolution: String(body.screenResolution || '').slice(0, 32),
    timezone: String(body.timezone || '').slice(0, 64),
    utmSource: String(body.utmSource || '').slice(0, 80),
    utmCampaign: String(body.utmCampaign || '').slice(0, 80),
    adPlatform: String(body.adPlatform || '').slice(0, 40),
    status: 'new',
    adminNotes: '',
  };

  try {
    if (dbConnected) {
      const saved = await LeadSubmission.create(doc);
      invalidateServerCache('leads:');
      invalidateServerCache('analytics:');
      triggerLeadWebhook(saved);
      return res.status(201).json({ ok: true, lead: saved });
    }
    const local = readLocalJson(LEADS_FALLBACK_FILE);
    const created = { _id: crypto.randomUUID(), ...doc, createdAt: new Date().toISOString() };
    local.unshift(created);
    writeLocalJson(LEADS_FALLBACK_FILE, local.slice(0, 1000));
    invalidateServerCache('leads:');
    invalidateServerCache('analytics:');
    triggerLeadWebhook(created);
    return res.status(201).json({ ok: true, lead: created });
  } catch {
    return res.status(500).json({ error: 'Failed to record form submission.' });
  }
});

app.get('/api/admin/leads', requireAdmin, async (req, res) => {
  const forceFresh = req.query.fresh === '1';
  if (!forceFresh) {
    const cached = getServerCache('leads:all');
    if (cached) return res.json(cached);
  }
  try {
    if (dbConnected) {
      const leads = await LeadSubmission.find().sort({ createdAt: -1 }).limit(500).lean();
      const payload = { leads };
      setServerCache('leads:all', payload, 20 * 1000);
      return res.json(payload);
    }
    const leads = readLocalJson(LEADS_FALLBACK_FILE);
    const payload = { leads };
    setServerCache('leads:all', payload, 20 * 1000);
    return res.json(payload);
  } catch {
    return res.status(500).json({ error: 'Failed to load leads.' });
  }
});

app.patch('/api/admin/leads/:id', requireAdmin, async (req, res) => {
  const { status, adminNotes } = req.body || {};
  const allowed = ['new', 'contacted', 'qualified', 'converted', 'archived'];
  const updates = {};
  if (status && allowed.includes(status)) updates.status = status;
  if (typeof adminNotes === 'string') updates.adminNotes = adminNotes;

  try {
    if (dbConnected) {
      const updated = await LeadSubmission.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true }
      );
      if (!updated) return res.status(404).json({ error: 'Lead not found.' });
      invalidateServerCache('leads:');
      invalidateServerCache('analytics:');
      recordAuditLog(req.admin, 'Updated Lead', updated.email || updated.formType, `Status: ${updated.status}`);
      return res.json({ ok: true, lead: updated });
    }
    const local = readLocalJson(LEADS_FALLBACK_FILE);
    const idx = local.findIndex((l) => l._id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Lead not found.' });
    local[idx] = { ...local[idx], ...updates, updatedAt: new Date().toISOString() };
    writeLocalJson(LEADS_FALLBACK_FILE, local);
    invalidateServerCache('leads:');
    invalidateServerCache('analytics:');
    recordAuditLog(req.admin, 'Updated Lead', local[idx].email || local[idx].formType, `Status: ${local[idx].status}`);
    return res.json({ ok: true, lead: local[idx] });
  } catch {
    return res.status(500).json({ error: 'Failed to update lead.' });
  }
});

app.delete('/api/admin/leads/:id', requireAdmin, async (req, res) => {
  try {
    if (dbConnected) {
      await LeadSubmission.findByIdAndDelete(req.params.id);
      invalidateServerCache('leads:');
      invalidateServerCache('analytics:');
      return res.json({ ok: true });
    }
    const local = readLocalJson(LEADS_FALLBACK_FILE).filter((l) => l._id !== req.params.id);
    writeLocalJson(LEADS_FALLBACK_FILE, local);
    invalidateServerCache('leads:');
    invalidateServerCache('analytics:');
    recordAuditLog(req.admin, 'Deleted Lead', req.params.id);
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Failed to delete lead.' });
  }
});

// ---------- SITE CONTENT CMS, AUDIT LOG & WEBHOOK ROUTES ----------
app.get('/api/site-content', async (_req, res) => {
  try {
    const cached = getServerCache('site-content');
    if (cached) {
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      return res.json({ data: cached });
    }
    const data = await readSiteContentStore();
    setServerCache('site-content', data, 5 * 60 * 1000);
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    return res.json({ data });
  } catch {
    return res.json({ data: {} });
  }
});

app.put('/api/site-content', requireAdmin, async (req, res) => {
  const incoming = req.body?.data;
  if (!incoming || typeof incoming !== 'object') {
    return res.status(400).json({ error: 'Invalid site content payload.' });
  }
  try {
    const existing = await readSiteContentStore();
    const merged = { ...existing, ...incoming };
    await writeSiteContentStore(merged);
    setServerCache('site-content', merged, 5 * 60 * 1000);
    await recordAuditLog(
      req.admin,
      'Updated Site CMS',
      Object.keys(incoming).join(', '),
      'Updated website content/settings'
    );
    return res.json({ ok: true, data: merged });
  } catch (err) {
    console.error('PUT /api/site-content failed:', err?.message || err);
    return res.status(500).json({ error: err?.message || 'Failed to save site content.' });
  }
});

app.post('/api/site-content/reset', requireAdmin, async (_req, res) => {
  try {
    await writeSiteContentStore({});
    invalidateServerCache('site-content');
    await recordAuditLog(_req.admin, 'Reset Site CMS', 'all', 'Restored default site content');
    return res.json({ ok: true, data: {} });
  } catch {
    return res.status(500).json({ error: 'Failed to reset site content.' });
  }
});

app.get('/api/admin/audit', requireAdmin, async (req, res) => {
  const forceFresh = req.query.fresh === '1';
  if (!forceFresh) {
    const cached = getServerCache('audit:all');
    if (cached) return res.json(cached);
  }
  try {
    if (dbConnected) {
      const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(150).lean();
      const payload = { logs };
      setServerCache('audit:all', payload, 30 * 1000);
      return res.json(payload);
    }
    const logs = readLocalJson(AUDIT_FALLBACK_FILE);
    const payload = { logs };
    setServerCache('audit:all', payload, 30 * 1000);
    return res.json(payload);
  } catch {
    return res.status(500).json({ error: 'Failed to load audit logs.' });
  }
});

app.post('/api/admin/test-webhook', requireAdmin, async (req, res) => {
  const url = String(req.body?.webhookUrl || '').trim();
  if (!url || !/^https?:\/\//i.test(url)) {
    return res.status(400).json({ error: 'Please enter a valid http/https webhook URL.' });
  }
  try {
    const testMsg = `Test Lead Alert from Infotive Admin Panel (triggered by ${req.admin?.name || 'Admin'})`;
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: testMsg, content: testMsg, event: 'test_webhook' }),
    });
    if (!r.ok) return res.status(400).json({ error: `Webhook returned HTTP ${r.status}` });
    await recordAuditLog(req.admin, 'Tested Webhook', url);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Webhook request failed.' });
  }
});

// ---------- CHATBOT QUESTION CLICK ANALYTICS ROUTES ----------
app.post('/api/chatbot/click', async (req, res) => {
  const question = String(req.body?.question || '').trim().slice(0, 260);
  if (!question) return res.status(400).json({ error: 'Question required.' });
  try {
    if (dbConnected) {
      await ChatbotClick.findOneAndUpdate(
        { question },
        { $inc: { clicks: 1 }, $set: { lastClickedAt: new Date() } },
        { upsert: true }
      );
      invalidateServerCache('chatbot-stats:');
      invalidateServerCache('analytics:');
      return res.json({ ok: true });
    }
    const list = readLocalJson(CHATBOT_STATS_FALLBACK_FILE);
    const idx = list.findIndex((x) => x.question === question);
    if (idx === -1) {
      list.unshift({ question, clicks: 1, lastClickedAt: new Date().toISOString() });
    } else {
      list[idx].clicks = (list[idx].clicks || 0) + 1;
      list[idx].lastClickedAt = new Date().toISOString();
    }
    writeLocalJson(CHATBOT_STATS_FALLBACK_FILE, list);
    invalidateServerCache('chatbot-stats:');
    invalidateServerCache('analytics:');
    return res.json({ ok: true });
  } catch {
    return res.json({ ok: false });
  }
});

app.get('/api/admin/chatbot-stats', requireAdmin, async (req, res) => {
  const forceFresh = req.query.fresh === '1';
  if (!forceFresh) {
    const cached = getServerCache('chatbot-stats:all');
    if (cached) return res.json(cached);
  }
  try {
    if (dbConnected) {
      const stats = await ChatbotClick.find().sort({ clicks: -1 }).lean();
      const payload = { stats };
      setServerCache('chatbot-stats:all', payload, 30 * 1000);
      return res.json(payload);
    }
    const stats = readLocalJson(CHATBOT_STATS_FALLBACK_FILE).sort(
      (a, b) => (b.clicks || 0) - (a.clicks || 0)
    );
    const payload = { stats };
    setServerCache('chatbot-stats:all', payload, 30 * 1000);
    return res.json(payload);
  } catch {
    return res.status(500).json({ error: 'Failed to load chatbot stats.' });
  }
});

// ---------- ADMIN AUTH & TEAM USER ROUTES ----------
app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body || {};
  const inputEmail = String(email || '').trim().toLowerCase();
  const inputPass = String(password || '');

  try {
    let matchedUser = null;
    if (dbConnected) {
      await ensurePrimaryAdminMongo();
      const dbUser = await AdminUser.findOne({ email: inputEmail });
      if (dbUser && verifyPasswordHash(inputPass, dbUser.passwordHash)) {
        matchedUser = {
          id: String(dbUser._id),
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role,
        };
      }
    } else {
      const users = ensurePrimaryAdminLocal();
      const localUser = users.find((u) => u.email === inputEmail);
      if (localUser && verifyPasswordHash(inputPass, localUser.passwordHash)) {
        matchedUser = {
          id: String(localUser._id),
          email: localUser.email,
          name: localUser.name,
          role: localUser.role,
        };
      }
    }

    if (!matchedUser) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken({
      id: matchedUser.id,
      email: matchedUser.email,
      name: matchedUser.name,
      role: matchedUser.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      token,
      admin: matchedUser,
      storageMode: dbConnected ? 'mongodb' : 'local-json',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed.' });
  }
});

app.get('/api/admin/verify', requireAdmin, (req, res) => {
  return res.json({
    valid: true,
    admin: {
      id: req.admin.id,
      email: req.admin.email,
      name: req.admin.name,
      role: req.admin.role || 'admin',
    },
    storageMode: dbConnected ? 'mongodb' : 'local-json',
  });
});

app.post('/api/admin/change-password', requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  try {
    if (dbConnected) {
      const user = await AdminUser.findOne({ email: req.admin.email });
      if (!user || !verifyPasswordHash(currentPassword, user.passwordHash)) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }
      user.passwordHash = hashPassword(newPassword);
      await user.save();
      return res.json({ success: true });
    }

    const users = ensurePrimaryAdminLocal();
    const idx = users.findIndex((u) => u.email === req.admin.email);
    if (idx === -1 || !verifyPasswordHash(currentPassword, users[idx].passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    users[idx].passwordHash = hashPassword(newPassword);
    writeLocalUsers(users);
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to update password.' });
  }
});

app.post('/api/admin/update-email', requireAdmin, async (req, res) => {
  const newEmail = String(req.body?.newEmail || '').trim().toLowerCase();
  const newName = String(req.body?.newName || '').trim();
  const currentPassword = String(req.body?.currentPassword || '');

  if (!newEmail || !newEmail.includes('@') || !currentPassword) {
    return res.status(400).json({ error: 'Valid new email and current password are required.' });
  }

  try {
    if (dbConnected) {
      const user = await AdminUser.findOne({ email: req.admin.email });
      if (!user || !verifyPasswordHash(currentPassword, user.passwordHash)) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }
      if (newEmail !== user.email) {
        const taken = await AdminUser.findOne({ email: newEmail }).lean();
        if (taken) return res.status(409).json({ error: 'This email is already in use.' });
      }
      user.email = newEmail;
      if (newName) user.name = newName;
      await user.save();
      invalidateServerCache('users:');
      const updatedProfile = {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
      };
      const token = signToken({ ...updatedProfile, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
      return res.json({ success: true, token, admin: updatedProfile });
    }

    const users = ensurePrimaryAdminLocal();
    const idx = users.findIndex((u) => u.email === req.admin.email);
    if (idx === -1 || !verifyPasswordHash(currentPassword, users[idx].passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    if (newEmail !== users[idx].email && users.some((u) => u.email === newEmail)) {
      return res.status(409).json({ error: 'This email is already in use.' });
    }
    users[idx].email = newEmail;
    if (newName) users[idx].name = newName;
    writeLocalUsers(users);
    invalidateServerCache('users:');
    const updatedProfile = {
      id: String(users[idx]._id),
      email: users[idx].email,
      name: users[idx].name,
      role: users[idx].role,
    };
    const token = signToken({ ...updatedProfile, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
    return res.json({ success: true, token, admin: updatedProfile });
  } catch {
    return res.status(500).json({ error: 'Failed to update email.' });
  }
});

app.get('/api/admin/users', requireAdmin, requireSuperAdmin, async (req, res) => {
  const forceFresh = req.query.fresh === '1';
  if (!forceFresh) {
    const cached = getServerCache('users:all');
    if (cached) return res.json(cached);
  }
  try {
    if (dbConnected) {
      await ensurePrimaryAdminMongo();
      const users = await AdminUser.find({}, '-passwordHash').sort({ createdAt: 1 }).lean();
      const payload = { users };
      setServerCache('users:all', payload, 30 * 1000);
      return res.json(payload);
    }
    const users = ensurePrimaryAdminLocal().map(({ passwordHash: _pw, ...rest }) => rest);
    const payload = { users };
    setServerCache('users:all', payload, 30 * 1000);
    return res.json(payload);
  } catch {
    return res.status(500).json({ error: 'Failed to load users.' });
  }
});

app.post('/api/admin/users', requireAdmin, requireSuperAdmin, async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const role = req.body?.role === 'admin' ? 'admin' : 'editor';

  if (!name || !email || password.length < 6) {
    return res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
  }

  try {
    if (dbConnected) {
      const exists = await AdminUser.findOne({ email }).lean();
      if (exists) return res.status(409).json({ error: 'A user with this email already exists.' });
      const created = await AdminUser.create({
        name,
        email,
        passwordHash: hashPassword(password),
        role,
        isPrimary: false,
      });
      invalidateServerCache('users:');
      return res.status(201).json({
        user: { _id: created._id, name: created.name, email: created.email, role: created.role, createdAt: created.createdAt },
      });
    }

    const users = ensurePrimaryAdminLocal();
    if (users.some((u) => u.email === email)) {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    const created = {
      _id: crypto.randomUUID(),
      name,
      email,
      passwordHash: hashPassword(password),
      role,
      isPrimary: false,
      createdAt: new Date().toISOString(),
    };
    users.push(created);
    writeLocalUsers(users);
    invalidateServerCache('users:');
    const { passwordHash: _pw, ...safeUser } = created;
    return res.status(201).json({ user: safeUser });
  } catch {
    return res.status(500).json({ error: 'Failed to create user.' });
  }
});

app.delete('/api/admin/users/:id', requireAdmin, requireSuperAdmin, async (req, res) => {
  const id = req.params.id;
  try {
    if (dbConnected) {
      const target = await AdminUser.findById(id);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      if (target.isPrimary || target.email === ADMIN_EMAIL) {
        return res.status(400).json({ error: 'Primary Admin account cannot be deleted.' });
      }
      await AdminUser.findByIdAndDelete(id);
      invalidateServerCache('users:');
      return res.json({ success: true, id });
    }

    const users = ensurePrimaryAdminLocal();
    const target = users.find((u) => u._id === id);
    if (!target) return res.status(404).json({ error: 'User not found.' });
    if (target.isPrimary || target.email === ADMIN_EMAIL) {
      return res.status(400).json({ error: 'Primary Admin account cannot be deleted.' });
    }
    writeLocalUsers(users.filter((u) => u._id !== id));
    invalidateServerCache('users:');
    return res.json({ success: true, id });
  } catch {
    return res.status(500).json({ error: 'Failed to delete user.' });
  }
});

// ---------- BLOG CMS ROUTES ----------
const sanitizeBlogPayload = (body = {}) => {
  const sections = Array.isArray(body.sections)
    ? body.sections
        .map((s) => {
          const subSections = Array.isArray(s?.subSections)
            ? s.subSections
                .map((sub) => ({
                  heading: String(sub?.heading || '').trim(),
                  body: String(sub?.body || '').trim(),
                }))
                .filter((sub) => sub.heading || sub.body)
            : [];
          const rawTable = s?.table || {};
          const headers = Array.isArray(rawTable.headers)
            ? rawTable.headers.map((h) => String(h || '').trim()).filter(Boolean)
            : [];
          const rows = Array.isArray(rawTable.rows)
            ? rawTable.rows
                .map((r) => (Array.isArray(r) ? r.map((c) => String(c || '').trim()) : []))
                .filter((r) => r.some(Boolean))
            : [];

          const extraImages = Array.isArray(s?.extraImages)
            ? s.extraImages
                .map((img) => ({
                  url: String(img?.url || '').trim(),
                  alt: String(img?.alt || '').trim(),
                  caption: String(img?.caption || '').trim(),
                }))
                .filter((img) => img.url)
            : [];
          const relatedLink = {
            label: String(s?.relatedLink?.label || '').trim(),
            url: String(s?.relatedLink?.url || '').trim(),
          };

          return {
            heading: String(s?.heading || '').trim(),
            body: String(s?.body || '').trim(),
            subSections,
            table: {
              title: String(rawTable.title || '').trim(),
              headers,
              rows,
            },
            quote: String(s?.quote || '').trim(),
            bulletPoints: Array.isArray(s?.bulletPoints)
              ? s.bulletPoints.map((b) => String(b || '').trim()).filter(Boolean)
              : [],
            image: String(s?.image || '').trim(),
            imageAlt: String(s?.imageAlt || '').trim(),
            imageCaption: String(s?.imageCaption || '').trim(),
            extraImages,
            relatedLink,
            callout: String(s?.callout || '').trim(),
            code: String(s?.code || '').trim(),
            metrics: Array.isArray(s?.metrics)
              ? s.metrics
                  .map((m) => ({
                    label: String(m?.label || '').trim(),
                    value: String(m?.value || '').trim(),
                  }))
                  .filter((m) => m.label || m.value)
              : [],
          };
        })
        .filter(
          (s) =>
            s.heading ||
            s.body ||
            s.subSections.length > 0 ||
            s.table.headers.length > 0 ||
            s.table.rows.length > 0 ||
            s.quote ||
            s.bulletPoints.length > 0 ||
            s.image ||
            s.extraImages.length > 0 ||
            (s.relatedLink && s.relatedLink.url) ||
            s.callout ||
            s.code ||
            s.metrics.length > 0
        )
    : [];

  const faqs = Array.isArray(body.faqs)
    ? body.faqs
        .map((f) => ({
          q: String(f?.q || '').trim(),
          a: String(f?.a || '').trim(),
        }))
        .filter((f) => f.q && f.a)
    : [];

  const internalLinks = Array.isArray(body.internalLinks)
    ? body.internalLinks
        .map((l) => ({
          label: String(l?.label || '').trim(),
          url: String(l?.url || '').trim(),
        }))
        .filter((l) => l.label && l.url)
    : [];

  const tags = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t || '').trim()).filter(Boolean)
    : String(body.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  const keyTakeaways = Array.isArray(body.keyTakeaways)
    ? body.keyTakeaways.map((k) => String(k || '').trim()).filter(Boolean)
    : [];

  const metaKeywords = Array.isArray(body.metaKeywords)
    ? body.metaKeywords.map((k) => String(k || '').trim()).filter(Boolean)
    : String(body.metaKeywords || '')
        .split('\n')
        .map((k) => k.trim())
        .filter(Boolean);

  return {
    title: String(body.title || '').trim(),
    slug: makeSlug(body.slug || body.title),
    category: String(body.category || 'AI & Automation').trim(),
    excerpt: String(body.excerpt || '').trim(),
    quickAnswer: String(body.quickAnswer || '').trim(),
    introduction: String(body.introduction || '').trim(),
    bodyHtml: String(body.bodyHtml || '').trim(),
    autoKeywords: body.autoKeywords !== undefined ? Boolean(body.autoKeywords) : true,
    metaKeywords,
    canonicalUrl: String(body.canonicalUrl || '').trim(),
    updatedAtLabel: String(body.updatedAtLabel || '').trim(),
    customSchemaJson: String(body.customSchemaJson || '').trim(),
    coverImage: String(body.coverImage || '').trim(),
    coverAlt: String(body.coverAlt || '').trim(),
    author: String(body.author || 'Avinash Gour').trim(),
    authorRole: String(body.authorRole || 'Founder & CEO, Infotive Solutions').trim(),
    authorBio: String(body.authorBio || '').trim(),
    readTime: String(body.readTime || '5 min read').trim(),
    tags,
    keyTakeaways,
    sections,
    faqs,
    internalLinks,
    conclusion: String(body.conclusion || '').trim(),
    sources: Array.isArray(body.sources)
      ? body.sources.map((src) => String(src || '').trim()).filter(Boolean)
      : String(body.sources || '')
          .split('\n')
          .map((src) => src.trim())
          .filter(Boolean),
    seoTitle: String(body.seoTitle || '').trim(),
    seoDescription: String(body.seoDescription || '').trim(),
    ctaHeading: String(body.ctaHeading || '').trim(),
    ctaText: String(body.ctaText || '').trim(),
    ctaButtonLabel: String(body.ctaButtonLabel || '').trim(),
    ctaButtonUrl: String(body.ctaButtonUrl || '').trim(),
    status:
      body.status === 'draft'
        ? 'draft'
        : body.status === 'scheduled'
        ? 'scheduled'
        : 'published',
    scheduledFor:
      body.status === 'scheduled' && body.scheduledFor ? new Date(body.scheduledFor) : null,
    featured: Boolean(body.featured),
    publishedAt: String(body.publishedAt || formatDisplayDate()).trim(),
  };
};

// GET all blogs (public gets published; admin with ?all=true gets full history)
app.get('/api/blogs', async (req, res) => {
  const wantsAll = req.query.all === 'true';
  if (!wantsAll) recordCrawlerHit(req, '/blog');
  if (wantsAll && !verifyToken(extractBearer(req))) {
    return res.status(401).json({ error: 'Unauthorized to view drafts.' });
  }

  const cacheKey = wantsAll ? 'blogs:all' : 'blogs:published';
  const forceFresh = req.query.fresh === '1';
  if (!forceFresh) {
    const cached = getServerCache(cacheKey);
    if (cached) {
      if (!wantsAll) res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      return res.json(cached);
    }
  }

  try {
    await publishDueScheduledBlogs();
    if (dbConnected) {
      const filter = wantsAll ? {} : { status: 'published' };
      const blogs = await Blog.find(filter).sort({ createdAt: -1 }).lean();
      const payload = { blogs, storageMode: 'mongodb' };
      setServerCache(cacheKey, payload, wantsAll ? 30 * 1000 : 60 * 1000);
      if (!wantsAll) res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      return res.json(payload);
    }
    const local = readLocalBlogs();
    const filtered = wantsAll ? local : local.filter((b) => b.status === 'published');
    filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const payload = { blogs: filtered, storageMode: 'local-json' };
    setServerCache(cacheKey, payload, wantsAll ? 30 * 1000 : 60 * 1000);
    if (!wantsAll) res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    return res.json(payload);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load blogs.' });
  }
});

// GET single blog by slug (or _id)
app.get('/api/blogs/:slug', async (req, res) => {
  const key = req.params.slug;
  const isAdmin = Boolean(verifyToken(extractBearer(req)));
  try {
    await publishDueScheduledBlogs();
    if (dbConnected) {
      let blog = await Blog.findOne({ slug: key });
      if (!blog && mongoose.isValidObjectId(key)) {
        blog = await Blog.findById(key);
      }
      if (!blog || (blog.status !== 'published' && !isAdmin)) {
        return res.status(404).json({ error: 'Blog not found.' });
      }
      if (!isAdmin && blog.status === 'published') {
        blog.views = (blog.views || 0) + 1;
        await blog.save();
      }
      return res.json({ blog, storageMode: 'mongodb' });
    }
    const local = readLocalBlogs();
    const idx = local.findIndex((b) => b.slug === key || b._id === key);
    if (idx === -1 || (local[idx].status === 'draft' && !isAdmin)) {
      return res.status(404).json({ error: 'Blog not found.' });
    }
    if (!isAdmin && local[idx].status === 'published') {
      local[idx].views = (local[idx].views || 0) + 1;
      writeLocalBlogs(local);
    }
    return res.json({ blog: local[idx], storageMode: 'local-json' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch blog.' });
  }
});

// CREATE blog (Admin or Editor)
app.post('/api/blogs', requireAdmin, async (req, res) => {
  const payload = sanitizeBlogPayload(req.body);
  if (!payload.title || !payload.excerpt) {
    return res.status(400).json({ error: 'Title and Excerpt are required.' });
  }

  const uploaderMeta = {
    uploadedBy: req.admin.name || 'Avinash Gour',
    uploadedByEmail: req.admin.email || '',
    uploadedByRole: req.admin.role || 'admin',
  };

  try {
    if (dbConnected) {
      let uniqueSlug = payload.slug;
      const existing = await Blog.findOne({ slug: uniqueSlug }).lean();
      if (existing) uniqueSlug = `${uniqueSlug}-${Date.now().toString().slice(-4)}`;
      if (payload.featured) {
        await Blog.updateMany({ featured: true }, { $set: { featured: false } });
      }
      const created = await Blog.create({ ...payload, ...uploaderMeta, slug: uniqueSlug });
      invalidateServerCache('blogs:');
      return res.status(201).json({ blog: created, storageMode: 'mongodb' });
    }

    const local = readLocalBlogs();
    if (payload.featured) {
      local.forEach((b) => {
        b.featured = false;
      });
    }
    let uniqueSlug = payload.slug;
    if (local.some((b) => b.slug === uniqueSlug)) {
      uniqueSlug = `${uniqueSlug}-${Date.now().toString().slice(-4)}`;
    }
    const now = new Date().toISOString();
    const created = {
      _id: crypto.randomUUID(),
      ...payload,
      ...uploaderMeta,
      slug: uniqueSlug,
      views: 0,
      createdAt: now,
      updatedAt: now,
    };
    local.unshift(created);
    writeLocalBlogs(local);
    invalidateServerCache('blogs:');
    return res.status(201).json({ blog: created, storageMode: 'local-json' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create blog.' });
  }
});

// UPDATE blog (Admin or Editor)
app.put('/api/blogs/:id', requireAdmin, async (req, res) => {
  const id = req.params.id;
  const payload = sanitizeBlogPayload(req.body);
  if (!payload.title || !payload.excerpt) {
    return res.status(400).json({ error: 'Title and Excerpt are required.' });
  }

  try {
    if (dbConnected) {
      const updated = await Blog.findByIdAndUpdate(
        id,
        { $set: payload },
        { new: true, runValidators: true }
      );
      if (!updated) return res.status(404).json({ error: 'Blog not found.' });
      if (payload.featured) {
        await Blog.updateMany(
          { _id: { $ne: updated._id }, featured: true },
          { $set: { featured: false } }
        );
      }
      invalidateServerCache('blogs:');
      return res.json({ blog: updated, storageMode: 'mongodb' });
    }

    const local = readLocalBlogs();
    const idx = local.findIndex((b) => b._id === id || b.slug === id);
    if (idx === -1) return res.status(404).json({ error: 'Blog not found.' });
    if (payload.featured) {
      local.forEach((b, i) => {
        if (i !== idx) b.featured = false;
      });
    }
    local[idx] = { ...local[idx], ...payload, updatedAt: new Date().toISOString() };
    writeLocalBlogs(local);
    invalidateServerCache('blogs:');
    return res.json({ blog: local[idx], storageMode: 'local-json' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update blog.' });
  }
});

// DELETE blog (Admin only)
app.delete('/api/blogs/:id', requireAdmin, async (req, res) => {
  const id = req.params.id;
  try {
    if (dbConnected) {
      const deleted = await Blog.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: 'Blog not found.' });
      invalidateServerCache('blogs:');
      return res.json({ success: true, id });
    }

    const local = readLocalBlogs();
    const next = local.filter((b) => b._id !== id && b.slug !== id);
    if (next.length === local.length) return res.status(404).json({ error: 'Blog not found.' });
    writeLocalBlogs(next);
    invalidateServerCache('blogs:');
    return res.json({ success: true, id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete blog.' });
  }
});

// ---------- DYNAMIC SEO SITEMAP.XML & ROBOTS.TXT ----------
const resolveSiteOrigin = (req) => {
  const configured = String(process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  const fwdHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
  const rawHost = fwdHost || String(req.get('host') || 'infotivesolutions.com').trim();
  const proto = /^(localhost|127\.0\.0\.1)/i.test(rawHost)
    ? 'http'
    : String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  return `${proto}://${rawHost}`;
};

const xmlEscape = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const serveSitemapXml = async (req, res) => {
  recordCrawlerHit(req, '/sitemap.xml');
  try {
    await publishDueScheduledBlogs();
    const base = resolveSiteOrigin(req);
    const siteData = await readSiteContentStore().catch(() => ({}));
    const hiddenPages = Array.isArray(siteData?.settings?.hiddenPages)
      ? siteData.settings.hiddenPages
      : [];
    const seoMap = siteData?.seo && typeof siteData.seo === 'object' ? siteData.seo : {};
    const customPages = Array.isArray(siteData?.customPages) ? siteData.customPages : [];

    const staticEntries = [
      { path: '/', changefreq: 'weekly', priority: '1.0' },
      { path: '/about', changefreq: 'monthly', priority: '0.8' },
      { path: '/expertise', changefreq: 'monthly', priority: '0.9' },
      { path: '/portfolio', changefreq: 'weekly', priority: '0.9' },
      { path: '/ai-lab', changefreq: 'weekly', priority: '0.8' },
      { path: '/use-cases', changefreq: 'weekly', priority: '0.8' },
      { path: '/business-ai', changefreq: 'weekly', priority: '0.8' },
      { path: '/ai-map', changefreq: 'monthly', priority: '0.8' },
      { path: '/blog', changefreq: 'daily', priority: '0.9' },
      { path: '/tools/seo-checker', changefreq: 'monthly', priority: '0.7' },
      { path: '/tools/accessibility-checker', changefreq: 'monthly', priority: '0.7' },
      { path: '/tools/who-hosts-my-website', changefreq: 'monthly', priority: '0.7' },
      { path: '/contact', changefreq: 'monthly', priority: '0.8' },
    ];

    const urls = [];
    const todayIso = new Date().toISOString().split('T')[0];

    for (const item of staticEntries) {
      if (hiddenPages.includes(item.path)) continue;
      if (String(seoMap[item.path]?.robots || '').includes('noindex')) continue;
      urls.push({
        loc: `${base}${item.path === '/' ? '' : item.path}`,
        lastmod: todayIso,
        changefreq: item.changefreq,
        priority: item.priority,
      });
    }

    for (const cp of customPages) {
      if (!cp?.slug || cp.visible === false) continue;
      const cpPath = `/p/${cp.slug}`;
      if (hiddenPages.includes(cpPath)) continue;
      urls.push({
        loc: `${base}${cpPath}`,
        lastmod: todayIso,
        changefreq: 'monthly',
        priority: '0.7',
      });
    }

    const publishedBlogs = dbConnected
      ? await Blog.find({ status: 'published' })
          .select('slug updatedAt createdAt')
          .sort({ createdAt: -1 })
          .lean()
      : readLocalBlogs().filter((b) => b.status === 'published');

    for (const b of publishedBlogs) {
      if (!b?.slug) continue;
      const dt = b.updatedAt || b.createdAt;
      const lastmod = dt && !Number.isNaN(Date.parse(dt)) ? new Date(dt).toISOString().split('T')[0] : todayIso;
      urls.push({
        loc: `${base}/blog/${b.slug}`,
        lastmod,
        changefreq: 'weekly',
        priority: '0.8',
      });
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) =>
          `  <url><loc>${xmlEscape(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
      ),
      '</urlset>',
    ].join('\n');

    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=300');
    return res.send(xml);
  } catch (err) {
    console.error('Sitemap generation failed:', err?.message || err);
    return res.status(500).type('text/plain').send('Failed to generate sitemap');
  }
};

const serveRobotsTxt = (req, res) => {
  recordCrawlerHit(req, '/robots.txt');
  const base = resolveSiteOrigin(req);
  const body = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${base}/sitemap.xml\n`;
  res.set('Content-Type', 'text/plain; charset=utf-8');
  return res.send(body);
};

app.get('/api/sitemap.xml', serveSitemapXml);
app.get('/sitemap.xml', serveSitemapXml);
app.get('/api/robots.txt', serveRobotsTxt);
app.get('/robots.txt', serveRobotsTxt);

const httpServer = app.listen(PORT, () => {
  console.log(`MERN Express server running on http://localhost:${PORT}`);
});

httpServer.on('error', (err) => {
  if (err?.code === 'EADDRINUSE') {
    console.error(
      `Port ${PORT} is already in use. Stop the existing process or reuse the running server on http://localhost:${PORT}`
    );
    process.exit(1);
  }
  console.error('Server listen error:', err?.message || err);
  process.exit(1);
});
