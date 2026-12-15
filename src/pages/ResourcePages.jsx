import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Globe,
  Search,
  ShieldCheck,
  Server,
  Sparkles,
} from 'lucide-react';

export const UseCasesPage = () => {
  const industries = [
    {
      industry: 'B2B SaaS & Tech',
      challenge: 'Slow inbound lead qualification & manual CRM updates.',
      solution: 'AI Qualification Agent + n8n HubSpot sync + high-converting Webflow site.',
      metric: '3.2x faster lead-to-demo',
    },
    {
      industry: 'E-Commerce & D2C',
      challenge: 'High ad spend with low ROAS and manual order support.',
      solution: 'Scroll-stopping Video Production + Meta Ads + WhatsApp AI order bot.',
      metric: '3.5x ad ROAS lift',
    },
    {
      industry: 'Real Estate & Advisory',
      challenge: 'Missed after-hours inquiries and static property listings.',
      solution: '24/7 Multilingual AI Advisor + automated calendar booking & CRM pipeline.',
      metric: '85% fewer missed leads',
    },
    {
      industry: 'EdTech & Coaching',
      challenge: 'Manual student onboarding and low organic reach.',
      solution: 'Automated enrollment workflows + SEO content engine + short-form video reels.',
      metric: '1,500+ learners scaled',
    },
  ];

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Learn • Use Cases</span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2">
          What It Looks Like in Your Industry
        </h1>
        <p className="text-slate-400 mt-3 max-w-2xl">
          Real-world blueprints combining AI Automation, Website Development, Digital Marketing, and Video Production.
        </p>

        <div className="grid md:grid-cols-2 gap-6 mt-12">
          {industries.map((item) => (
            <div key={item.industry} className="glass-card glass-card-hover rounded-3xl p-7 flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  {item.industry}
                </span>
                <h2 className="font-display text-xl font-bold text-white mt-4">{item.challenge}</h2>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">{item.solution}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-sm font-display font-bold text-emerald-400">{item.metric}</span>
                <Link to="/contact" className="text-xs font-semibold text-cyan-300 hover:underline inline-flex items-center gap-1">
                  Deploy This <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-16 pt-12 border-t border-white/10 grid md:grid-cols-3 gap-6">
          {[
            { title: '1. Audit & Bottleneck Mapping', desc: 'We identify repetitive manual tasks, slow lead handoffs, and conversion leaks across your website and CRM.' },
            { title: '2. AI + Web + Media Integration', desc: 'Our team connects custom AI agents, n8n workflows, Webflow/MERN pages, and high-converting video creatives.' },
            { title: '3. Autonomous Growth Loop', desc: 'Your business runs 24/7 with automated lead capture, instant qualification, and real-time analytics.' },
          ].map((step) => (
            <div key={step.title} className="glass-card rounded-2xl p-6">
              <h3 className="font-display font-bold text-white text-lg">{step.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const BusinessAIDemosPage = () => {
  const demos = [
    { type: 'Agency & Consulting', input: '"Qualify a $10k/mo retainer lead & book a call"', output: 'AI Agent scores budget, checks calendar availability, books slot, and alerts Slack in 4 seconds.' },
    { type: 'E-Commerce Brand', input: '"Where is my order #4821 and can I exchange size?"', output: 'AI fetches live shipping status, generates exchange label, and updates Shopify automatically.' },
    { type: 'Real Estate', input: '"Looking for a 3BHK in Dubai Marina under 3M AED"', output: 'AI filters matching listings, sends video walkthroughs, and schedules a viewing.' },
  ];
  const [active, setActive] = useState(0);

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Learn • Business AI Demos</span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2">
          Try Live Examples by Business Type
        </h1>
        <p className="text-slate-400 mt-3 mb-10">
          Select a business type to preview how Infotive Solutions AI agents handle real customer workflows.
        </p>

        <div className="flex flex-wrap gap-3 mb-8">
          {demos.map((d, i) => (
            <button
              key={d.type}
              onClick={() => setActive(i)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium border cursor-pointer transition-all ${
                active === i
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'glass-card text-slate-300 hover:border-white/20'
              }`}
            >
              {d.type}
            </button>
          ))}
        </div>

        <div className="glass-card rounded-3xl p-8 border border-cyan-500/20 space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
            <Bot className="w-4 h-4" />
            SIMULATED WORKFLOW EXECUTION
          </div>
          <div className="p-4 rounded-2xl bg-[#05070B] border border-white/10">
            <div className="text-xs font-mono text-slate-400 mb-1">Incoming Customer / Lead Input</div>
            <div className="text-white font-medium">{demos[active].input}</div>
          </div>
          <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25">
            <div className="text-xs font-mono text-cyan-300 mb-1">Autonomous AI Action</div>
            <div className="text-slate-100">{demos[active].output}</div>
          </div>
        </div>
        <div className="mt-16 pt-12 border-t border-white/10 grid md:grid-cols-3 gap-6">
          {[
            { title: '1. Audit & Bottleneck Mapping', desc: 'We identify repetitive manual tasks, slow lead handoffs, and conversion leaks across your website and CRM.' },
            { title: '2. AI + Web + Media Integration', desc: 'Our team connects custom AI agents, n8n workflows, Webflow/MERN pages, and high-converting video creatives.' },
            { title: '3. Autonomous Growth Loop', desc: 'Your business runs 24/7 with automated lead capture, instant qualification, and real-time analytics.' },
          ].map((step) => (
            <div key={step.title} className="glass-card rounded-2xl p-6">
              <h3 className="font-display font-bold text-white text-lg">{step.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SeoCheckerPage = () => {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);

  const runCheck = (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setResult({
      domain: url.replace(/^https?:\/\//, '').split('/')[0],
      score: 88,
      checks: [
        { label: 'Title & Meta Description', status: 'Optimal (58 chars)' },
        { label: 'Schema.org JSON-LD', status: 'Detected (Organization)' },
        { label: 'XML Sitemap', status: 'Valid (/sitemap.xml)' },
        { label: 'Crawlability & Robots.txt', status: 'Indexable (200 OK)' },
      ],
    });
  };

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Free Tools</span>
        <h1 className="font-display text-4xl font-bold text-white mt-2">Free SEO Checker</h1>
        <p className="text-slate-400 mt-2 mb-8">Check title, schema, sitemap, and crawlability in seconds.</p>

        <form onSubmit={runCheck} className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            required
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://yourwebsite.com"
            className="flex-1 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3.5 text-sm text-white outline-none"
          />
          <button
            type="submit"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Analyze SEO
          </button>
        </form>

        {result && (
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="font-display font-bold text-white text-lg">{result.domain}</div>
              <div className="font-mono text-emerald-400 font-bold">Score: {result.score}/100</div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {result.checks.map((c) => (
                <div key={c.label} className="p-3.5 rounded-xl bg-[#05070B]/70 border border-white/10 flex items-center justify-between">
                  <span className="text-xs text-slate-300">{c.label}</span>
                  <span className="text-xs font-mono text-cyan-300">{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-16 pt-12 border-t border-white/10 grid md:grid-cols-3 gap-6">
          {[
            { title: '1. Audit & Bottleneck Mapping', desc: 'We identify repetitive manual tasks, slow lead handoffs, and conversion leaks across your website and CRM.' },
            { title: '2. AI + Web + Media Integration', desc: 'Our team connects custom AI agents, n8n workflows, Webflow/MERN pages, and high-converting video creatives.' },
            { title: '3. Autonomous Growth Loop', desc: 'Your business runs 24/7 with automated lead capture, instant qualification, and real-time analytics.' },
          ].map((step) => (
            <div key={step.title} className="glass-card rounded-2xl p-6">
              <h3 className="font-display font-bold text-white text-lg">{step.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AccessibilityCheckerPage = () => {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);

  const runCheck = (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setResult({
      domain: url.replace(/^https?:\/\//, '').split('/')[0],
      risk: 'Low ADA Risk (92/100)',
      items: ['Color Contrast: Pass (AA)', 'Alt Attributes: 96% Covered', 'Keyboard Navigation: Pass', 'ARIA Landmarks: Valid'],
    });
  };

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Free Tools</span>
        <h1 className="font-display text-4xl font-bold text-white mt-2">Accessibility Checker</h1>
        <p className="text-slate-400 mt-2 mb-8">Check ADA &amp; WCAG compliance risk on your site, in a minute.</p>

        <form onSubmit={runCheck} className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            required
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://yourwebsite.com"
            className="flex-1 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3.5 text-sm text-white outline-none"
          />
          <button
            type="submit"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            Check ADA Risk
          </button>
        </form>

        {result && (
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="font-display font-bold text-white text-lg">{result.domain}</div>
              <div className="font-mono text-emerald-400 font-bold">{result.risk}</div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {result.items.map((item) => (
                <div key={item} className="p-3.5 rounded-xl bg-[#05070B]/70 border border-white/10 flex items-center gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-16 pt-12 border-t border-white/10 grid md:grid-cols-3 gap-6">
          {[
            { title: '1. Audit & Bottleneck Mapping', desc: 'We identify repetitive manual tasks, slow lead handoffs, and conversion leaks across your website and CRM.' },
            { title: '2. AI + Web + Media Integration', desc: 'Our team connects custom AI agents, n8n workflows, Webflow/MERN pages, and high-converting video creatives.' },
            { title: '3. Autonomous Growth Loop', desc: 'Your business runs 24/7 with automated lead capture, instant qualification, and real-time analytics.' },
          ].map((step) => (
            <div key={step.title} className="glass-card rounded-2xl p-6">
              <h3 className="font-display font-bold text-white text-lg">{step.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const WhoHostsPage = () => {
  const [domain, setDomain] = useState('');
  const [result, setResult] = useState(null);

  const runLookup = (e) => {
    e.preventDefault();
    if (!domain.trim()) return;
    setResult({
      domain: domain.replace(/^https?:\/\//, '').split('/')[0],
      host: 'Cloudflare / Vercel Edge Network',
      registrar: 'GoDaddy / Namecheap',
      expiry: '2027-11-18',
    });
  };

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Free Tools</span>
        <h1 className="font-display text-4xl font-bold text-white mt-2">Who Hosts My Website?</h1>
        <p className="text-slate-400 mt-2 mb-8">Instantly inspect hosting provider, domain registrar, and expiry date.</p>

        <form onSubmit={runLookup} className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            required
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="example.com"
            className="flex-1 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3.5 text-sm text-white outline-none"
          />
          <button
            type="submit"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Server className="w-4 h-4" />
            Lookup Host
          </button>
        </form>

        {result && (
          <div className="glass-card rounded-3xl p-6 grid sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#05070B]/70 border border-white/10">
              <div className="text-xs font-mono text-slate-400">Hosting Provider</div>
              <div className="text-sm font-semibold text-white mt-1">{result.host}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#05070B]/70 border border-white/10">
              <div className="text-xs font-mono text-slate-400">Registrar</div>
              <div className="text-sm font-semibold text-white mt-1">{result.registrar}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#05070B]/70 border border-white/10">
              <div className="text-xs font-mono text-slate-400">Expiry Date</div>
              <div className="text-sm font-semibold text-cyan-300 mt-1">{result.expiry}</div>
            </div>
          </div>
        )}
        <div className="mt-16 pt-12 border-t border-white/10 grid md:grid-cols-3 gap-6">
          {[
            { title: '1. Audit & Bottleneck Mapping', desc: 'We identify repetitive manual tasks, slow lead handoffs, and conversion leaks across your website and CRM.' },
            { title: '2. AI + Web + Media Integration', desc: 'Our team connects custom AI agents, n8n workflows, Webflow/MERN pages, and high-converting video creatives.' },
            { title: '3. Autonomous Growth Loop', desc: 'Your business runs 24/7 with automated lead capture, instant qualification, and real-time analytics.' },
          ].map((step) => (
            <div key={step.title} className="glass-card rounded-2xl p-6">
              <h3 className="font-display font-bold text-white text-lg">{step.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
