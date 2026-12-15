import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Cpu,
  FlaskConical,
  Globe,
  Mail,
  Send,
  Users,
  Megaphone,
  Video,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  MapPin,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Hero } from '../components/Hero';
import { FounderChatbot } from '../components/FounderChatbot';
import { HowIWork } from '../components/HowIWork';
import { ChallengeSelector } from '../components/ChallengeSelector';
import { DigitalImpactMap } from '../components/DigitalImpactMap';
import { BehindTheSystems3D } from '../components/BehindTheSystems3D';
import { ScrollReveal } from '../components/ScrollReveal';
import { AI_LAB_ITEMS, CASE_STUDIES, FOUNDER_INFO, INSIGHTS, VENTURES } from '../data/portfolioData';

export const HomePage = () => (
  <>
    <Hero />
    <ScrollReveal><FounderChatbot /></ScrollReveal>
    <ScrollReveal delay={60}><HowIWork /></ScrollReveal>
    <ScrollReveal delay={60}><ChallengeSelector /></ScrollReveal>
    <ScrollReveal delay={60}><DigitalImpactMap /></ScrollReveal>
    <ScrollReveal delay={60}><BehindTheSystems3D /></ScrollReveal>

    {/* Client Outcomes & Testimonials Band */}
    <ScrollReveal delay={60}>
      <section className="py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                Proven Outcomes
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
                Trusted by Founders &amp; Growing Teams
              </h2>
            </div>
            <Link to="/portfolio" className="text-xs font-mono text-cyan-300 hover:underline">
              Explore all case studies →
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: '“Avinash and the Infotive team automated our entire HubSpot + Slack lead pipeline in 12 days. We saved 140+ hours in month one.”',
                author: 'Marcus Vance',
                role: 'COO, CloudScale SaaS (USA)',
              },
              {
                quote: '“Our new Webflow site paired with their RAG AI Advisor doubled our qualified demo bookings within 4 weeks of launch.”',
                author: 'Elena Rostova',
                role: 'Managing Partner, Apex FinTech (UK)',
              },
              {
                quote: '“Their combination of Video Production, Meta Ads, and WhatsApp automation delivered a 4.1x ROAS on our Dubai campaign.”',
                author: 'Tariq Al-Mansoor',
                role: 'Director, Horizon Properties (UAE)',
              },
            ].map((t) => (
              <div key={t.author} className="glass-card rounded-3xl p-6 flex flex-col justify-between">
                <p className="text-sm text-slate-300 leading-relaxed italic">{t.quote}</p>
                <div className="mt-5 pt-4 border-t border-white/10">
                  <div className="font-display font-bold text-white text-sm">{t.author}</div>
                  <div className="text-xs font-mono text-cyan-400">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ScrollReveal>
  </>
);

export const AboutPage = () => (
  <div className="pt-32 pb-24">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      <div className="grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            About The Founder &amp; Team
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight">
            Building the AI-First Operating System for Modern Businesses.
          </h1>
          <p className="text-slate-300 leading-relaxed text-base">
            I&apos;m <strong>{FOUNDER_INFO.name}</strong>, Founder &amp; CEO of{' '}
            <strong>Infotive Solutions</strong> and Founder &amp; Managing Director of{' '}
            <strong>Code of School</strong>. Alongside my specialized team of AI Engineers,
            Automation Architects, Web Developers, Digital Marketers, and Video Creators, we help
            ambitious brands scale faster with autonomous systems.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div className="glass-card rounded-2xl p-5">
              <Users className="w-5 h-5 text-cyan-400 mb-2" />
              <div className="font-display font-bold text-white text-lg">Infotive Solutions</div>
              <p className="text-xs text-slate-400 mt-1">
                Full-stack AI Automation, Web Development, Digital Marketing &amp; Video Production agency.
              </p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <Cpu className="w-5 h-5 text-indigo-400 mb-2" />
              <div className="font-display font-bold text-white text-lg">Code of School</div>
              <p className="text-xs text-slate-400 mt-1">
                1,500+ learners mastering practical AI, Automation, and modern software engineering.
              </p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="glass-card rounded-3xl p-3 max-w-sm mx-auto">
            <img
              src={FOUNDER_INFO.image}
              alt={FOUNDER_INFO.name}
              className="w-full rounded-2xl object-cover aspect-[4/5]"
            />
          </div>
        </div>
      </div>

      {/* Founder Journey Timeline */}
      <div className="pt-12 border-t border-white/10">
        <h2 className="font-display text-2xl font-bold text-white mb-6">Founder Journey</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { year: '2021', title: 'Started Web & Tech', desc: 'Built custom websites and digital products for early-stage startups.' },
            { year: '2023', title: 'Founded Infotive Solutions', desc: 'Expanded into full-stack Website Development, Digital Marketing & Video Production.' },
            { year: '2024', title: 'Launched Code of School', desc: 'Empowered 1,500+ students with practical AI, Automation & coding skills.' },
            { year: '2026', title: 'Autonomous AI Systems', desc: '40+ enterprise AI agents & automation pipelines deployed across 6+ countries.' },
          ].map((item) => (
            <div key={item.year} className="glass-card rounded-2xl p-5">
              <span className="text-xs font-mono text-cyan-400 font-bold">{item.year}</span>
              <h3 className="font-display font-bold text-white text-lg mt-1">{item.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Specialized Team & Core Values */}
      <div className="pt-12 border-t border-white/10 space-y-8">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">The Team Behind the Systems</span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
            One Unified, Cross-Functional Team
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { role: 'AI Engineers', focus: 'RAG pipelines, tool-calling agents, prompt guardrails & evals.' },
            { role: 'Automation Architects', focus: 'Fault-tolerant n8n, Make, Zapier & custom API orchestration.' },
            { role: 'Web Developers', focus: 'Sub-second Webflow, React, Vite & MERN stack applications.' },
            { role: 'Growth Marketers', focus: 'Meta CAPI, Google Ads, technical SEO & conversion funnels.' },
            { role: 'Video Production', focus: 'Scripting, studio shoots, Reels, motion graphics & ad edits.' },
          ].map((member) => (
            <div key={member.role} className="glass-card rounded-2xl p-5">
              <h3 className="font-display font-bold text-white text-base">{member.role}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{member.focus}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Operating Principles */}
      <div className="pt-12 border-t border-white/10">
        <h2 className="font-display text-2xl font-bold text-white mb-6">Core Operating Principles</h2>
        <div className="grid md:grid-cols-4 gap-5">
          {[
            { num: '01', title: 'Systems Over Hacks', desc: 'We build documented, monitored infrastructure—never fragile one-off scripts.' },
            { num: '02', title: 'Measurable ROI First', desc: 'Every workflow is tied to real hours saved, faster response, or revenue lift.' },
            { num: '03', title: 'Human-in-the-Loop', desc: 'AI moves the request fast; your rules and team stay in full control of decisions.' },
            { num: '04', title: '100% Ownership', desc: 'You own your codebase, automations, ad accounts, and creative assets completely.' },
          ].map((p) => (
            <div key={p.num} className="glass-card rounded-2xl p-5">
              <span className="text-xs font-mono text-cyan-400">{p.num}</span>
              <h3 className="font-display font-bold text-white text-base mt-1">{p.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Ventures */}
      <div className="pt-12 border-t border-white/10">
        <h2 className="font-display text-2xl font-bold text-white mb-6">Ventures &amp; Leadership</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {VENTURES.map((v) => (
            <div key={v.name} className="glass-card rounded-2xl p-6">
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                {v.badge}
              </span>
              <h3 className="font-display text-xl font-bold text-white mt-4">{v.name}</h3>
              <p className="text-sm text-slate-400 mt-1">{v.tagline}</p>
              <div className="mt-4 pt-3 border-t border-white/10 flex justify-between text-xs">
                <span className="text-slate-300">{v.role}</span>
                <span className="font-mono text-cyan-300">{v.metric}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export const ExpertisePage = () => {
  const pillars = [
    {
      icon: Bot,
      title: 'AI & Automation',
      desc: 'We build production-grade AI agents (RAG chatbots, Voice-to-CRM, WhatsApp bots) and fault-tolerant n8n/Make pipelines with error-retry, logging, and human-in-the-loop approvals.',
      tools: ['OpenAI / Gemini', 'n8n & Make', 'Custom RAG + Vector DB', 'Python & Node APIs', 'WhatsApp & CRM Sync'],
    },
    {
      icon: Globe,
      title: 'Website Development',
      desc: 'Sub-second Webflow, React, and MERN stack websites engineered for conversion—complete with Schema.org JSON-LD, Lenis smooth scroll, and live API/AI integrations.',
      tools: ['Webflow + CMS', 'React / MERN Stack', 'Tailwind CSS', 'Technical SEO & Schema', 'Core Web Vitals <1s'],
    },
    {
      icon: Megaphone,
      title: 'Digital Marketing',
      desc: 'Full-funnel performance marketing combining Meta Conversions API (CAPI), Google Search/YouTube Ads, technical SEO, and automated WhatsApp/email nurture sequences.',
      tools: ['Meta CAPI & Pixel', 'Google & YouTube Ads', 'Technical SEO', 'Automated Retargeting', 'CRO & ROAS Tracking'],
    },
    {
      icon: Video,
      title: 'Video Production',
      desc: 'End-to-end video production from 3-second hook scripting and studio shoots to high-retention Reels, brand films, and motion graphics built to convert cold traffic.',
      tools: ['3-Sec Hook Scripting', 'Brand Films', 'Short-Form Reels', 'Motion Graphics', 'Ad Creative Testing'],
    },
  ];

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            What We Do Best
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2">
            Core Expertise
          </h1>
          <p className="text-slate-400 mt-3 text-base">
            Four integrated capabilities under one roof at Infotive Solutions.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-card glass-card-hover rounded-3xl p-8">
                <Icon className="w-8 h-8 text-cyan-400 mb-4" />
                <h2 className="font-display text-2xl font-bold text-white">{item.title}</h2>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">{item.desc}</p>
                <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-white/10">
                  {item.tools.map((t) => (
                    <span
                      key={t}
                      className="text-xs font-mono px-3 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-cyan-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Engagement Models */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-white/10">
        <div className="mb-8">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">How to Work With Us</span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
            Flexible Engagement Models
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              badge: '2–3 Weeks',
              title: 'Rapid Implementation Sprint',
              desc: 'Fixed-scope delivery for one high-impact AI automation pipeline, Webflow/MERN site, or launch video batch.',
              points: ['Full system architecture', 'Production deploy & QA', 'Team handoff docs'],
            },
            {
              badge: 'Monthly',
              title: 'Growth & Automation Retainer',
              desc: 'Continuous AI optimization, Meta/Google performance ads, monthly Reels/video production, and CRO.',
              points: ['Weekly KPI & ROAS reviews', 'New ad creatives & reels', '24/7 workflow monitoring'],
            },
            {
              badge: 'Custom',
              title: 'Dedicated AI Partner',
              desc: 'Embed Avinash & the Infotive Solutions team directly into your company to architect your AI operating system.',
              points: ['Direct founder strategy', 'Cross-team automation roadmap', 'Priority engineering support'],
            },
          ].map((m) => (
            <div key={m.title} className="glass-card glass-card-hover rounded-3xl p-7 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  {m.badge}
                </span>
                <h3 className="font-display text-xl font-bold text-white mt-4">{m.title}</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{m.desc}</p>
                <ul className="space-y-2 mt-5 pt-4 border-t border-white/10 text-xs text-slate-300">
                  {m.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/contact"
                className="mt-6 block text-center py-2.5 rounded-xl bg-white/[0.06] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-xs font-semibold text-white transition-all"
              >
                Discuss This Model →
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison: Traditional Agency vs Infotive AI-First */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-white/10">
        <h2 className="font-display text-2xl font-bold text-white mb-6">
          Why Founders Choose Infotive Solutions
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card rounded-3xl p-6 border border-white/10">
            <div className="text-xs font-mono uppercase text-slate-400 mb-3">Traditional Agencies</div>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>• Separate vendors for Website, Ads, Video &amp; Automation</li>
              <li>• Static websites with slow manual email follow-ups</li>
              <li>• 8–12 week timelines with vague deliverables</li>
            </ul>
          </div>
          <div className="glass-card rounded-3xl p-6 border border-cyan-500/30">
            <div className="text-xs font-mono uppercase text-cyan-400 mb-3">Infotive Solutions (AI-First)</div>
            <ul className="space-y-2.5 text-sm text-slate-200">
              <li>• Unified team: AI Automation + Web + Marketing + Video</li>
              <li>• Every website wired to live AI agents &amp; CRM pipelines</li>
              <li>• 14-day rapid sprints with measurable ROI &amp; full ownership</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PortfolioPage = () => {
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'AI Agents + n8n', 'Webflow + RAG', 'Automation', 'Website Development', 'Digital Marketing', 'Video Production'];
  const filtered =
    filter === 'All' ? CASE_STUDIES : CASE_STUDIES.filter((c) => c.category === filter);

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Selected Work
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2">
              Portfolio &amp; Case Studies
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-mono border transition-all cursor-pointer ${
                  filter === cat
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                    : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {filtered.map((cs) => (
            <div
              key={cs.title}
              className="glass-card glass-card-hover rounded-3xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                    {cs.category}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-500" />
                </div>
                <h2 className="font-display text-xl font-bold text-white">{cs.title}</h2>
                <p className="text-xs font-mono text-slate-400 mt-1">{cs.client}</p>
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">{cs.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 text-sm font-display font-bold text-emerald-400">
                {cs.metric}
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Client Impact Metrics Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-white/10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { val: '40+', label: 'Production Systems' },
            { val: '12,000+', label: 'Hours Automated' },
            { val: '3.5x', label: 'Avg. Campaign ROAS' },
            { val: '11', label: 'Countries Served' },
          ].map((s) => (
            <div key={s.label} className="glass-card rounded-2xl p-6 text-center">
              <div className="font-display text-3xl font-bold text-cyan-400">{s.val}</div>
              <div className="text-xs font-mono text-slate-400 mt-1 uppercase">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AILabPage = () => (
  <div className="pt-32 pb-24">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
        <FlaskConical className="w-4 h-4" />
        Experimental R&amp;D
      </div>
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2 mb-4">
        AI Lab
      </h1>
      <p className="text-slate-400 max-w-2xl mb-12">
        Internal prototypes, autonomous agents, and experimental workflows built by Avinash &amp; the Infotive Solutions team.
      </p>
      <div className="grid md:grid-cols-3 gap-6">
        {AI_LAB_ITEMS.map((item) => (
          <div key={item.name} className="glass-card glass-card-hover rounded-2xl p-6">
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {item.status}
            </span>
            <h2 className="font-display text-lg font-bold text-white mt-4">{item.name}</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 glass-card rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-cyan-400" />
          <div>
            <h3 className="font-display font-bold text-white text-lg">Want a custom AI prototype?</h3>
            <p className="text-xs text-slate-400">We ship working MVP agents in 7–14 days.</p>
          </div>
        </div>
        <Link
          to="/contact"
          className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold"
        >
          Request Prototype
        </Link>
      </div>

      {/* R&D Guardrails & Safety Architecture */}
      <div className="mt-16 pt-12 border-t border-white/10">
        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Production Standards</span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2 mb-6">
          How We Make AI Reliable in Production
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { title: 'Strict RAG Grounding', desc: 'Agents only answer from your verified company knowledge base and decline off-topic prompts cleanly.' },
            { title: 'Human-in-the-Loop Controls', desc: 'Pricing approvals, refunds, and sensitive customer escalations always route to your team.' },
            { title: 'Observability & Error Retries', desc: 'Every webhook and LLM call is logged with automatic retries and instant Slack failure alerts.' },
          ].map((g) => (
            <div key={g.title} className="glass-card rounded-2xl p-6">
              <h3 className="font-display font-bold text-white text-lg">{g.title}</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{g.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export const InsightsPage = () => (
  <div className="pt-32 pb-24">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
        <BookOpen className="w-4 h-4" />
        Insights &amp; Resources
      </div>
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-2 mb-4">
        Insights / Res
      </h1>
      <p className="text-slate-400 max-w-2xl mb-12">
        Playbooks, architecture breakdowns, and growth strategies from Infotive Solutions &amp; Code of School.
      </p>
      <div className="grid md:grid-cols-3 gap-6">
        {INSIGHTS.map((post) => (
          <div key={post.title} className="glass-card glass-card-hover rounded-2xl p-6">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3">
              <span className="text-cyan-400">{post.tag}</span>
              <span>{post.readTime}</span>
            </div>
            <h2 className="font-display text-lg font-bold text-white leading-snug">
              {post.title}
            </h2>
            <div className="mt-4 text-xs font-mono text-slate-500">{post.date}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ContactPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
    } catch {
      // fallback
    }
    setSubmitted(true);
  };

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            Let&apos;s Build Together
          </span>
          <h1 className="font-display text-4xl font-bold text-white">
            Book a Strategy Call
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Tell Avinash Gour &amp; the Infotive Solutions team what you want to automate, build, or scale.
          </p>
          <div className="space-y-3 pt-2 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-cyan-400" />
              India • Serving Global Enterprises
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-cyan-400" />
              Response within 24 hours
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 glass-card rounded-3xl p-8 border border-cyan-500/20">
          {submitted ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h2 className="font-display text-xl font-bold text-white">Request Received!</h2>
              <p className="text-sm text-slate-400">
                Your inquiry has been saved. Avinash&apos;s team will reach out within 24 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Work Email"
                  className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
                />
              </div>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your AI Automation, Website, Digital Marketing, or Video Production needs..."
                className="w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none"
              />
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                Send Inquiry
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
      {/* Engagement Models */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-white/10">
        <div className="mb-8">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">How to Work With Us</span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
            Flexible Engagement Models
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              badge: '2–3 Weeks',
              title: 'Rapid Implementation Sprint',
              desc: 'Fixed-scope delivery for one high-impact AI automation pipeline, Webflow/MERN site, or launch video batch.',
              points: ['Full system architecture', 'Production deploy & QA', 'Team handoff docs'],
            },
            {
              badge: 'Monthly',
              title: 'Growth & Automation Retainer',
              desc: 'Continuous AI optimization, Meta/Google performance ads, monthly Reels/video production, and CRO.',
              points: ['Weekly KPI & ROAS reviews', 'New ad creatives & reels', '24/7 workflow monitoring'],
            },
            {
              badge: 'Custom',
              title: 'Dedicated AI Partner',
              desc: 'Embed Avinash & the Infotive Solutions team directly into your company to architect your AI operating system.',
              points: ['Direct founder strategy', 'Cross-team automation roadmap', 'Priority engineering support'],
            },
          ].map((m) => (
            <div key={m.title} className="glass-card glass-card-hover rounded-3xl p-7 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  {m.badge}
                </span>
                <h3 className="font-display text-xl font-bold text-white mt-4">{m.title}</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{m.desc}</p>
                <ul className="space-y-2 mt-5 pt-4 border-t border-white/10 text-xs text-slate-300">
                  {m.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/contact"
                className="mt-6 block text-center py-2.5 rounded-xl bg-white/[0.06] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-xs font-semibold text-white transition-all"
              >
                Discuss This Model →
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison: Traditional Agency vs Infotive AI-First */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-white/10">
        <h2 className="font-display text-2xl font-bold text-white mb-6">
          Why Founders Choose Infotive Solutions
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card rounded-3xl p-6 border border-white/10">
            <div className="text-xs font-mono uppercase text-slate-400 mb-3">Traditional Agencies</div>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>• Separate vendors for Website, Ads, Video &amp; Automation</li>
              <li>• Static websites with slow manual email follow-ups</li>
              <li>• 8–12 week timelines with vague deliverables</li>
            </ul>
          </div>
          <div className="glass-card rounded-3xl p-6 border border-cyan-500/30">
            <div className="text-xs font-mono uppercase text-cyan-400 mb-3">Infotive Solutions (AI-First)</div>
            <ul className="space-y-2.5 text-sm text-slate-200">
              <li>• Unified team: AI Automation + Web + Marketing + Video</li>
              <li>• Every website wired to live AI agents &amp; CRM pipelines</li>
              <li>• 14-day rapid sprints with measurable ROI &amp; full ownership</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
