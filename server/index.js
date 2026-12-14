import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config({ path: './server/.env' });

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/founder_portfolio';

app.use(cors());
app.use(express.json());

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

app.listen(PORT, () => {
  console.log(`MERN Express server running on http://localhost:${PORT}`);
});
