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

const safeEqualStr = (a, b) => {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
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
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    ctaHeading: { type: String, default: '' },
    ctaText: { type: String, default: '' },
    status: { type: String, enum: ['published', 'draft'], default: 'published' },
    featured: { type: Boolean, default: false },
    publishedAt: { type: String, default: () => formatDisplayDate() },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Blog = mongoose.models.Blog || mongoose.model('Blog', blogSchema);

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
mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 })
  .then(() => {
    dbConnected = true;
    console.log('MongoDB connected:', MONGO_URI);
  })
  .catch(() => {
    console.log('MongoDB not running locally — using in-memory fallback for demo.');
  });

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
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  try {
    if (dbConnected) {
      const saved = await Contact.create({ name, email, message });
      return res.status(201).json({ success: true, data: saved });
    }
    return res.status(201).json({ success: true, data: { name, email, message, mode: 'demo' } });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save inquiry.' });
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

app.get('/api/admin/users', requireAdmin, requireSuperAdmin, async (_req, res) => {
  try {
    if (dbConnected) {
      await ensurePrimaryAdminMongo();
      const users = await AdminUser.find({}, '-passwordHash').sort({ createdAt: 1 }).lean();
      return res.json({ users });
    }
    const users = ensurePrimaryAdminLocal().map(({ passwordHash, ...rest }) => rest);
    return res.json({ users });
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
    const { passwordHash, ...safeUser } = created;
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
      return res.json({ success: true, id });
    }

    const users = ensurePrimaryAdminLocal();
    const target = users.find((u) => u._id === id);
    if (!target) return res.status(404).json({ error: 'User not found.' });
    if (target.isPrimary || target.email === ADMIN_EMAIL) {
      return res.status(400).json({ error: 'Primary Admin account cannot be deleted.' });
    }
    writeLocalUsers(users.filter((u) => u._id !== id));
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

  return {
    title: String(body.title || '').trim(),
    slug: makeSlug(body.slug || body.title),
    category: String(body.category || 'AI & Automation').trim(),
    excerpt: String(body.excerpt || '').trim(),
    introduction: String(body.introduction || '').trim(),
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
    seoTitle: String(body.seoTitle || '').trim(),
    seoDescription: String(body.seoDescription || '').trim(),
    ctaHeading: String(body.ctaHeading || '').trim(),
    ctaText: String(body.ctaText || '').trim(),
    status: body.status === 'draft' ? 'draft' : 'published',
    featured: Boolean(body.featured),
    publishedAt: String(body.publishedAt || formatDisplayDate()).trim(),
  };
};

// GET all blogs (public gets published; admin with ?all=true gets full history)
app.get('/api/blogs', async (req, res) => {
  const wantsAll = req.query.all === 'true';
  if (wantsAll && !verifyToken(extractBearer(req))) {
    return res.status(401).json({ error: 'Unauthorized to view drafts.' });
  }

  try {
    if (dbConnected) {
      const filter = wantsAll ? {} : { status: 'published' };
      const blogs = await Blog.find(filter).sort({ createdAt: -1 }).lean();
      return res.json({ blogs, storageMode: 'mongodb' });
    }
    const local = readLocalBlogs();
    const filtered = wantsAll ? local : local.filter((b) => b.status === 'published');
    filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return res.json({ blogs: filtered, storageMode: 'local-json' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load blogs.' });
  }
});

// GET single blog by slug (or _id)
app.get('/api/blogs/:slug', async (req, res) => {
  const key = req.params.slug;
  const isAdmin = Boolean(verifyToken(extractBearer(req)));
  try {
    if (dbConnected) {
      let blog = await Blog.findOne({ slug: key });
      if (!blog && mongoose.isValidObjectId(key)) {
        blog = await Blog.findById(key);
      }
      if (!blog || (blog.status === 'draft' && !isAdmin)) {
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
      return res.json({ success: true, id });
    }

    const local = readLocalBlogs();
    const next = local.filter((b) => b._id !== id && b.slug !== id);
    if (next.length === local.length) return res.status(404).json({ error: 'Blog not found.' });
    writeLocalBlogs(next);
    return res.json({ success: true, id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete blog.' });
  }
});

app.listen(PORT, () => {
  console.log(`MERN Express server running on http://localhost:${PORT}`);
});
