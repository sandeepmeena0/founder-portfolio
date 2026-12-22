import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { submitLeadSubmission, buildWhatsAppUrl } from '../utils/tracker';
import { useSiteContent } from '../context/SiteContentContext';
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
import { AI_LAB_ITEMS, CASE_STUDIES, FOUNDER_INFO, INSIGHTS } from '../data/portfolioData';
import { useLang } from '../context/LanguageContext';

export const HomePage = () => {
  const { t } = useLang();
  return (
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
                  {t.homeSections.trustEyebrow}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
                  {t.homeSections.trustTitle}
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
};

export const AboutPage = () => {
  const { siteContent } = useSiteContent();
  const founder = siteContent.founder || FOUNDER_INFO;
  const about = siteContent.about || {};

  return (
  <div className="pt-32 pb-24">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Editorial Hero */}
      <div className="grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
            {about.eyebrow || 'About The Founder & Team'}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold text-white leading-[1.06]">
            {about.headline || 'Building the AI-First Operating System for Modern Businesses.'}
          </h1>
          <p className="text-slate-300 leading-relaxed text-base sm:text-lg max-w-2xl">
            {about.bio ? (
              about.bio
            ) : (
              <>
                I&apos;m <strong className="text-white">{founder.name}</strong>, Founder &amp; CEO of{' '}
                <strong className="text-white">Infotive Solutions</strong> and Founder &amp; Managing Director of{' '}
                <strong className="text-white">Code of School</strong>. Alongside my specialized team of AI
                Engineers, Automation Architects, Web Developers, Digital Marketers, and Video Creators,
                we help ambitious brands turn messy manual work into calm, autonomous systems.
              </>
            )}
          </p>

          {/* Clean inline stats (no card boxes) */}
          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-lg">
            <div>
              <div className="font-display text-3xl font-bold text-white">40+</div>
              <div className="text-xs font-mono text-slate-400 mt-1">Systems Shipped</div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-cyan-400">1,500+</div>
              <div className="text-xs font-mono text-slate-400 mt-1">Code of School Learners</div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-white">11</div>
              <div className="text-xs font-mono text-slate-400 mt-1">Countries Served</div>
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

      {/* 01 • The Mind Behind the Mission */}
      <div className="grid lg:grid-cols-12 gap-10 items-start pt-12 border-t border-white/10">
        <div className="lg:col-span-5">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
            01 • Founder Thinking &amp; Vision
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            The Mind Behind the Mission
          </h2>
        </div>
        <div className="lg:col-span-7 space-y-4 text-slate-300 text-base leading-relaxed">
          <p>
            I believe modern businesses rarely suffer from a lack of effort—they suffer from fragmented
            tools, slow manual handoffs, and disconnected execution. My mission is to bring{' '}
            <strong className="text-white">clarity, automation, and creative momentum</strong> under
            one roof so founders can focus on strategy and customers instead of repetitive ops.
          </p>
          <p className="text-slate-400 text-sm">
            Whether it is an autonomous AI agent qualifying leads at midnight, a sub-second website,
            a performance ad funnel, or a brand film that builds instant credibility, I think in{' '}
            <strong className="text-slate-200">connected systems</strong>—not isolated deliverables.
          </p>
        </div>
      </div>

      {/* 02 • My Journey → Business and Career */}
      <div className="space-y-8 pt-12 border-t border-white/10">
        <div className="max-w-2xl">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
            02 • Business &amp; Career Lessons
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            My Journey
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Key milestones and the lessons learned building products, agencies, and education platforms.
          </p>
        </div>
        <div className="divide-y divide-white/10 border-t border-white/10">
          {[
            {
              year: '2017',
              title: 'First Steps in Code & Curiosity',
              desc: 'Started exploring programming, web fundamentals, and how software solves everyday problems.',
              lesson: 'Lesson: Strong fundamentals compound faster than chasing shortcuts.',
            },
            {
              year: '2018',
              title: 'Early Freelance & Client Projects',
              desc: 'Delivered first websites and digital setups for local businesses and growing creators.',
              lesson: 'Lesson: Listening to the customer matters more than showing off code.',
            },
            {
              year: '2020',
              title: 'Digital Marketing & Growth Foundations',
              desc: 'Expanded into performance ads, SEO, and online funnels during the digital-first shift.',
              lesson: 'Lesson: Great products stay invisible without distribution and storytelling.',
            },
            {
              year: '2021',
              title: 'Web, Product & Media Systems',
              desc: 'Built custom websites, landing pages, and video-led digital campaigns for early-stage startups.',
              lesson: 'Lesson: Fast, clean execution earns more trust than slide decks.',
            },
            {
              year: '2022',
              title: 'First Automation & AI Workflows',
              desc: 'Connected forms, CRMs, and marketing tools with no-code automation to save teams hours weekly.',
              lesson: 'Lesson: Removing repetitive work unlocks leverage no extra hire can match.',
            },
            {
              year: '2023',
              title: 'Founded Infotive Solutions',
              desc: 'Brought AI Automation, Website Development, Digital Marketing, and Video Production under one unified roof.',
              lesson: 'Lesson: Clients want one accountable partner, not four disconnected vendors.',
            },
            {
              year: '2024',
              title: 'Launched Code of School',
              desc: 'Created an EdTech ecosystem empowering 1,500+ learners with practical AI, Automation, and coding skills.',
              lesson: 'Lesson: Teaching sharpens your own systems thinking faster than anything else.',
            },
            {
              year: '2026',
              title: 'Autonomous AI Systems Globally',
              desc: '40+ enterprise AI agents, n8n/Make pipelines, and growth ecosystems deployed across 11 countries.',
              lesson: 'Lesson: Reliability and human guardrails beat flashy AI demos every time.',
            },
          ].map((item) => (
            <div key={item.year} className="py-7 grid sm:grid-cols-12 gap-4 items-baseline">
              <div className="sm:col-span-2 font-mono text-sm font-bold text-cyan-400">{item.year}</div>
              <div className="sm:col-span-4">
                <h3 className="font-display text-xl font-bold text-white">{item.title}</h3>
              </div>
              <div className="sm:col-span-6 space-y-1.5">
                <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
                <p className="text-xs font-mono text-cyan-300/90">{item.lesson}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 03 • My Decision DNA (Exact 5 principles from notebook!) */}
      <div className="space-y-8 pt-12 border-t border-white/10">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
            03 • How I Make Business Decisions
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            My Decision DNA
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {[
            { num: '01', title: 'Think Long Term', desc: 'Choose scalable architecture and lasting partnerships over short-term shortcuts.' },
            { num: '02', title: 'Build with Purpose', desc: 'Every workflow, website, or video must solve a real, measurable business problem.' },
            { num: '03', title: 'Trust Before Growth', desc: 'Honest communication and transparency always come before chasing bigger deals.' },
            { num: '04', title: 'Innovate Continuously', desc: 'Keep testing new AI models, automation tools, and creative formats every week.' },
            { num: '05', title: 'Focus on Real Impact', desc: 'Measure success by hours saved, leads converted, and revenue generated—never hype.' },
          ].map((p) => (
            <div key={p.num} className="pt-5 border-t border-cyan-400/35">
              <span className="text-xs font-mono text-cyan-400 font-bold">{p.num}</span>
              <h3 className="font-display font-bold text-white text-lg mt-2 leading-snug">{p.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 04 • My Digital Philosophy */}
      <div className="border-l-2 border-cyan-400 pl-6 sm:pl-10 py-3 max-w-4xl space-y-3">
        <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
          04 • My Digital Philosophy
        </span>
        <p className="font-display text-2xl sm:text-3xl font-medium text-slate-100 leading-snug">
          {about.philosophy ||
            'Technology builds speed. Trust builds longevity. When AI and automation are designed with human judgment and transparency, businesses scale without losing their soul.'}
        </p>
        <div className="text-xs font-mono text-slate-400 uppercase tracking-widest pt-1">
          — {founder.name || 'Avinash Gour'}, Technology &amp; Trust Philosophy
        </div>
      </div>

      {/* 05 • The People Behind My Journey */}
      <div className="grid lg:grid-cols-12 gap-14 items-start pt-12 border-t border-white/10">
        <div className="lg:col-span-5 space-y-4">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
            05 • Mentors, Team &amp; Collaborators
          </span>
          <h2 className="font-display text-3xl font-bold text-white leading-tight">
            The People Behind My Journey
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            No meaningful system is built alone. Every milestone is shaped by the mentors who
            challenged my thinking, the core team that executes relentlessly, and the clients and
            collaborators who trust us with their vision.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-white/10 border-t border-white/10">
          {[
            { role: 'Mentors & Advisors', focus: 'Industry leaders guiding long-term strategy, product discipline, and ethical AI adoption.' },
            { role: 'AI & Automation Team', focus: 'Engineers crafting RAG agents, n8n/Make pipelines, and fault-tolerant APIs.' },
            { role: 'Web, Growth & Video Crew', focus: 'Webflow/MERN developers, performance marketers, and creative filmmakers working as one.' },
            { role: 'Clients & Collaborators', focus: 'Founders across 11 countries co-creating systems that deliver real operational leverage.' },
          ].map((member) => (
            <div key={member.role} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-display font-bold text-white text-base">{member.role}</h3>
              <p className="text-xs text-slate-400 sm:text-right max-w-sm">{member.focus}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 06 • Beyond Business */}
      <div className="pt-12 border-t border-white/10 space-y-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
            06 • Outside The Workday
          </span>
          <h2 className="font-display text-3xl font-bold text-white mt-2">
            Beyond Business
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { title: 'Teaching & Community', desc: 'Through Code of School, mentoring students and aspiring builders keeps me grounded and constantly learning.' },
            { title: 'Exploring Emerging AI', desc: 'Late-night experiments with new open-source models, voice interfaces, and creative video workflows.' },
            { title: 'Storytelling & Mindset', desc: 'Reading on founder psychology, clear writing, and traveling to connect with builders across cultures.' },
          ].map((b) => (
            <div key={b.title} className="pt-4 border-t border-white/15">
              <h3 className="font-display font-bold text-white text-lg">{b.title}</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
  );
};

export const ExpertisePage = () => {
  const [searchParams] = useSearchParams();
  const serviceMap = { ai: 0, web: 1, marketing: 2, video: 3 };
  const [activeIdx, setActiveIdx] = useState(() => serviceMap[searchParams.get('service')] ?? 0);

  useEffect(() => {
    const svc = searchParams.get('service');
    if (svc && svc in serviceMap) {
      setActiveIdx(serviceMap[svc]);
    }
  }, [searchParams]);
  const pillars = [
    {
      num: '01',
      icon: Bot,
      title: 'AI & Automation',
      metric: '140+ hrs/mo saved',
      img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fm=webp&fit=crop&w=1400&q=82',
      desc: 'We build production-grade AI agents (RAG chatbots, Voice-to-CRM, WhatsApp bots) and fault-tolerant n8n/Make pipelines with error-retry, logging, and human-in-the-loop approvals.',
      deliverables: [
        'Custom RAG Chatbots trained on your docs',
        'n8n & Make CRM / Slack orchestration',
        'WhatsApp & Web 24/7 lead qualification',
        'Voice-to-CRM & automated reporting',
      ],
      tools: ['OpenAI / Gemini', 'n8n & Make', 'Vector DB (RAG)', 'Python & Node APIs', 'WhatsApp Cloud'],
    },
    {
      num: '02',
      icon: Globe,
      title: 'Website Development',
      metric: '3.4x conversion lift',
      img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fm=webp&fit=crop&w=1400&q=82',
      desc: 'Sub-second Webflow, React, and MERN stack websites engineered for conversion—complete with Schema.org JSON-LD, Lenis smooth scroll, and live API/AI integrations.',
      deliverables: [
        'Custom Webflow CMS & animated UI',
        'Full-stack React / MERN web apps',
        'Admin dashboards & client portals',
        'Technical SEO & Core Web Vitals (<1s)',
      ],
      tools: ['Webflow + CMS', 'React / Vite', 'MongoDB & Express', 'Tailwind CSS', 'JSON-LD Schema'],
    },
    {
      num: '03',
      icon: Megaphone,
      title: 'Digital Marketing',
      metric: '3.5x–4.1x ad ROAS',
      img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fm=webp&fit=crop&w=1400&q=82',
      desc: 'Full-funnel performance marketing combining Meta Conversions API (CAPI), Google Search/YouTube Ads, technical SEO, and automated WhatsApp/email nurture sequences.',
      deliverables: [
        'Meta & Google performance ad campaigns',
        'Server-side CAPI & GA4 attribution',
        'Automated email & WhatsApp retargeting',
        'Conversion rate optimization & weekly KPIs',
      ],
      tools: ['Meta CAPI & Pixel', 'Google Ads', 'Technical SEO', 'Looker Studio', 'CRM Funnels'],
    },
    {
      num: '04',
      icon: Video,
      title: 'Video Production',
      metric: '1.2M+ organic views',
      img: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fm=webp&fit=crop&w=1400&q=82',
      desc: 'End-to-end video production from 3-second hook scripting and studio shoots to high-retention Reels, brand films, and motion graphics built to convert cold traffic.',
      deliverables: [
        'Flagship brand films & founder stories',
        'Monthly Reels, Shorts & LinkedIn clips',
        'Motion graphics & UI product explainers',
        '3-second hook variations for paid ads',
      ],
      tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Hook Scripting', 'Sound Design'],
    },
  ];
  const activePillar = pillars[activeIdx];

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Editorial Header */}
        <div className="max-w-3xl space-y-5">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
            What We Do Best
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold text-white leading-[1.06]">
            Four integrated capabilities under one roof.
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Most agencies split technology, marketing, and creative into disconnected silos.
            Infotive Solutions unites <strong className="text-white">AI Automation</strong>,{' '}
            <strong className="text-white">Website Development</strong>,{' '}
            <strong className="text-white">Digital Marketing</strong>, and{' '}
            <strong className="text-white">Video Production</strong> into one cohesive growth engine.
          </p>
          <div className="flex flex-wrap gap-8 pt-4 border-t border-white/10 text-xs font-mono text-slate-400">
            <div><span className="text-white font-bold text-lg font-display block">4</span>Core Pillars</div>
            <div><span className="text-cyan-400 font-bold text-lg font-display block">14 Days</span>Avg. Sprint Delivery</div>
            <div><span className="text-white font-bold text-lg font-display block">100%</span>Client Ownership</div>
          </div>
        </div>

        {/* Interactive Visual Pillar Spotlight */}
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {pillars.map((p, idx) => (
              <button
                key={p.num}
                onClick={() => setActiveIdx(idx)}
                className={`px-4 py-2 rounded-full text-xs font-mono border transition-all cursor-pointer ${activeIdx === idx
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
              >
                {p.num} • {p.title}
              </button>
            ))}
          </div>

          <div className="glass-card rounded-3xl overflow-hidden grid lg:grid-cols-12 border border-cyan-500/20">
            <div className="lg:col-span-6 h-64 lg:h-auto min-h-[280px] overflow-hidden bg-slate-900">
              <img
                src={activePillar.img}
                alt={activePillar.title}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                    Spotlight • {activePillar.num}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-semibold">
                    {activePillar.metric}
                  </span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  {activePillar.title}
                </h2>
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                  {activePillar.desc}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
                <Link
                  to="/contact"
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold"
                >
                  Start {activePillar.title} →
                </Link>
                <Link
                  to="/use-cases"
                  className="px-5 py-2.5 rounded-full bg-white/[0.05] border border-white/15 text-slate-200 text-xs font-semibold"
                >
                  View Use Cases
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Ruled Service Breakdown (no boxy clutter) */}
        <div className="divide-y divide-white/10 border-t border-white/10">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="py-12 grid lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-cyan-400 font-bold">{item.num}</span>
                    <Icon className="w-5 h-5 text-cyan-400" />
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {item.tools.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-cyan-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 lg:pl-8 space-y-4">
                  <div className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
                    Key Deliverables
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {item.deliverables.map((d) => (
                      <div key={d} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 flex flex-wrap gap-4">
                    <Link to="/use-cases" className="text-xs font-semibold text-cyan-300 hover:underline">
                      Explore {item.title} use cases →
                    </Link>
                    <Link to="/contact" className="text-xs font-semibold text-slate-300 hover:text-white">
                      Request scope →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Comparison: Traditional Agency vs Infotive AI-First */}
        <div className="space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Why Founders Choose Infotive Solutions
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="pt-5 border-t border-white/15">
              <div className="text-xs font-mono uppercase text-slate-400 mb-3">Traditional Agencies</div>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>• Separate vendors for Website, Ads, Video &amp; Automation</li>
                <li>• Static websites with slow manual email follow-ups</li>
                <li>• 8–12 week timelines with vague deliverables</li>
              </ul>
            </div>
            <div className="pt-5 border-t border-cyan-400/50">
              <div className="text-xs font-mono uppercase text-cyan-400 mb-3">Infotive Solutions (AI-First)</div>
              <ul className="space-y-2.5 text-sm text-slate-200">
                <li>• Unified team: AI Automation + Web + Marketing + Video</li>
                <li>• Every website wired to live AI agents &amp; CRM pipelines</li>
                <li>• 14-day rapid sprints with measurable ROI &amp; full ownership</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="glass-card rounded-3xl p-8 sm:p-10 border border-cyan-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl font-bold text-white">
              Ready to build your AI-first growth engine?
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Share your goals with Avinash Gour &amp; our team for a custom 14-day roadmap.
            </p>
          </div>
          <Link
            to="/contact"
            className="shrink-0 px-7 py-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-sm font-semibold transition-all"
          >
            Book Strategy Call →
          </Link>
        </div>
      </div>
    </div>
  );
};

export const PortfolioPage = () => {
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'AI Agents + n8n', 'Webflow + RAG', 'Automation', 'Website Development', 'Digital Marketing', 'Video Production'];
  const PROJECT_IMAGES = {
    'Autonomous Inbound & CRM Engine': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fm=webp&fit=crop&w=1400&q=82',
    'Webflow + AI Knowledge Assistant': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fm=webp&fit=crop&w=1400&q=82',
    'End-to-End Operations Autopilot': 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fm=webp&fit=crop&w=1400&q=82',
    'MERN Client Portal & Lead CRM': 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fm=webp&fit=crop&w=1400&q=82',
    'Performance Ads + Video Funnel': 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fm=webp&fit=crop&w=1400&q=82',
    'Executive Brand Film & Reels Engine': 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fm=webp&fit=crop&w=1400&q=82',
  };
  const { siteContent } = useSiteContent();
  const caseStudies = siteContent.caseStudies;
  const dynamicCategories = ['All', ...Array.from(new Set(caseStudies.map((c) => c.category).filter(Boolean)))];
  const filtered =
    filter === 'All' ? caseStudies : caseStudies.filter((c) => c.category === filter);
  const featured = filter === 'All' ? filtered[0] : null;
  const rest = filter === 'All' ? filtered.slice(1) : filtered;
  const fallbackImg = 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fm=webp&fit=crop&w=1400&q=82';

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Editorial Header + Filter */}
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
                Selected Work • 2023–2026
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold text-white mt-2 leading-[1.06]">
                Systems built to perform in the real world.
              </h1>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Every project combines engineering rigor, measurable ROI, and sleek execution across AI, Web, Marketing, and Video.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
            {dynamicCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-mono border transition-all cursor-pointer ${filter === cat
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Flagship Case Study (Split Visual Hero) */}
        {featured && (
          <div className="glass-card glass-card-hover rounded-3xl overflow-hidden grid lg:grid-cols-12 border border-cyan-500/25">
            <div className="lg:col-span-7 h-72 lg:h-auto min-h-[340px] overflow-hidden bg-slate-900">
              <img
                src={featured.image || PROJECT_IMAGES[featured.title] || fallbackImg}
                alt={featured.title}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    Featured • {featured.category}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-cyan-400" />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                  {featured.title}
                </h2>
                <p className="text-xs font-mono text-slate-400 mt-1.5">{featured.client}</p>
                <p className="text-sm text-slate-300 mt-4 leading-relaxed">
                  {featured.description || featured.summary}
                </p>
              </div>
              <div className="pt-5 border-t border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase text-slate-400">Impact</div>
                  <div className="font-display text-xl font-bold text-emerald-400">
                    {featured.metric || featured.impact}
                  </div>
                </div>
                <Link
                  to="/contact"
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold"
                >
                  Build Similar →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Asymmetric Bento Grid (varied widths for premium visual rhythm) */}
        <div className="grid lg:grid-cols-12 gap-6">
          {rest.map((cs, idx) => {
            const isWide = idx === 0 || idx === 3;
            return (
              <div
                key={`${cs.title}-${idx}`}
                className={`glass-card glass-card-hover rounded-3xl overflow-hidden flex flex-col justify-between ${isWide ? 'lg:col-span-7' : 'lg:col-span-5'
                  }`}
              >
                <div className={`${isWide ? 'h-56' : 'h-48'} overflow-hidden bg-slate-900`}>
                  <img
                    src={cs.image || PROJECT_IMAGES[cs.title] || fallbackImg}
                    alt={cs.title}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/[0.05] text-cyan-300 border border-white/10">
                        {cs.category}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-slate-500" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">{cs.title}</h3>
                    <p className="text-xs font-mono text-slate-400 mt-1">{cs.client}</p>
                    <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                      {cs.description || cs.summary}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-sm font-display font-bold text-emerald-400">
                      {cs.metric || cs.impact}
                    </span>
                    <Link to="/use-cases" className="text-xs font-semibold text-cyan-300 hover:underline">
                      Related blueprint →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Open-Typography Impact Strip (no boxes) */}
        <div className="py-12 border-t border-b border-white/10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { val: '40+', label: 'Production Systems' },
            { val: '12,000+', label: 'Hours Automated' },
            { val: '3.5x', label: 'Avg. Campaign ROAS' },
            { val: '11', label: 'Countries Served' },
          ].map((s) => (
            <div key={s.label}>
              <div className="font-display text-4xl font-bold text-white">{s.val}</div>
              <div className="text-xs font-mono text-cyan-400 mt-1 uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Have a project that deserves this level of execution?
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Talk directly with Avinash Gour &amp; the Infotive Solutions engineering team.
            </p>
          </div>
          <Link
            to="/contact"
            className="shrink-0 px-7 py-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold"
          >
            Start Your Project →
          </Link>
        </div>
      </div>
    </div>
  );
};

export const AILabPage = () => {
  const { siteContent } = useSiteContent();
  const aiLabItems = siteContent.aiLabItems;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [statusFilter, setStatusFilter] = useState('All');
  const statuses = ['All', 'Live Prototype', 'Internal Tool', 'R&D', 'Production Ready', 'EdTech Lab'];
  const filtered =
    statusFilter === 'All' ? aiLabItems : aiLabItems.filter((i) => i.status === statusFilter);
  const spotlight = filtered[selectedIdx] || filtered[0] || aiLabItems[0];

  const LOGS = {
    'Voice-to-CRM Agent': [
      '[09:14:02] WhatsApp voice note received (0:24s)',
      '[09:14:04] Transcribed via Whisper API (98.7% conf)',
      '[09:14:05] Extracted deal: "Acme Corp • Webflow + n8n"',
      '[09:14:06] Updated Notion + HubSpot CRM → Done',
    ],
    'Webflow CMS Auto-Publisher': [
      '[11:02:11] Loom transcript ingested (1,420 words)',
      '[11:02:14] Structured H1/H2, FAQ schema & meta tags',
      '[11:02:17] Generated hero thumbnail & alt text',
      '[11:02:19] Pushed draft to Webflow CMS → Ready',
    ],
    'Multi-Agent QA Swarm': [
      '[14:30:01] Spawning 3 parallel webhook test agents',
      '[14:30:04] Validating HubSpot payload retry logic',
      '[14:30:07] Edge case caught: missing email fallback',
      '[14:30:08] Alert dispatched to #engineering-qa',
    ],
    'AI Ad Creative Analyzer': [
      '[16:45:10] Scanning first 3 seconds of Reel #14',
      '[16:45:13] Hook clarity score: 8.9/10 (strong contrast)',
      '[16:45:15] Suggesting kinetic caption at 0:01.2s',
      '[16:45:16] Exported A/B creative brief → Ready',
    ],
    'WhatsApp Invoice & Receipt OCR': [
      '[18:10:03] Receipt photo received from field team',
      '[18:10:05] Parsed vendor, GSTIN, subtotal & tax',
      '[18:10:06] Verified duplicate hash → Unique',
      '[18:10:07] Appended row to Google Sheets ledger',
    ],
    'Code of School AI Tutor': [
      '[20:05:22] Student asked about async/await bug',
      '[20:05:24] Analyzed snippet with sandboxed linter',
      '[20:05:25] Returned step-by-step hint (no spoilers)',
      '[20:05:26] Logged progress to learner dashboard',
    ],
  };

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">
              <FlaskConical className="w-4 h-4" />
              Experimental R&amp;D Lab
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold text-white mt-2 leading-[1.06]">
              Where tomorrow&apos;s autonomous tools are prototyped.
            </h1>
          </div>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
            Internal agents, automation experiments, and AI utilities built by Avinash Gour &amp; the Infotive Solutions lab before rolling out to clients.
          </p>
        </div>

        {/* Interactive Status Filter */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setSelectedIdx(0);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-mono border transition-all cursor-pointer ${statusFilter === st
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Interactive Live Console Spotlight */}
        {spotlight && (
          <div className="glass-card rounded-3xl p-7 sm:p-9 border border-cyan-500/25 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-2 text-[11px] font-mono px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {spotlight.status}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {spotlight.name}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">{spotlight.desc}</p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold"
              >
                Deploy This Prototype →
              </Link>
            </div>
            <div className="lg:col-span-6 bg-[#05070B] border border-white/10 rounded-2xl p-5 font-mono text-xs space-y-2.5">
              <div className="flex items-center justify-between text-slate-500 pb-2 border-b border-white/10">
                <span>agent-trace.log</span>
                <span className="text-emerald-400">● live sim</span>
              </div>
              {(LOGS[spotlight.name] || LOGS['Voice-to-CRM Agent']).map((line) => (
                <div key={line} className="text-cyan-200/90 leading-relaxed">
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Experiments Grid (click any card to inspect live log!) */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => {
            const isSelected = spotlight?.name === item.name;
            return (
              <div
                key={item.name}
                onClick={() => setSelectedIdx(idx)}
                className={`glass-card glass-card-hover rounded-2xl p-6 cursor-pointer transition-all ${isSelected ? 'border-cyan-400/50 ring-1 ring-cyan-400/25' : ''
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {item.status}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400">
                    {isSelected ? 'Inspecting' : 'Inspect →'}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-white mt-4">{item.name}</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* R&D Guardrails & Safety Architecture (open hairlines, no boxy clutter) */}
        <div className="pt-12 border-t border-white/10 space-y-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan-400">Production Standards</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
              How We Make AI Reliable in Production
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { num: '01', title: 'Strict RAG Grounding', desc: 'Agents only answer from your verified company knowledge base and decline off-topic prompts cleanly.' },
              { num: '02', title: 'Human-in-the-Loop Controls', desc: 'Pricing approvals, refunds, and sensitive customer escalations always route to your team.' },
              { num: '03', title: 'Observability & Error Retries', desc: 'Every webhook and LLM call is logged with automatic retries and instant Slack failure alerts.' },
            ].map((g) => (
              <div key={g.title} className="pt-5 border-t border-white/15">
                <span className="text-xs font-mono text-cyan-400">{g.num}</span>
                <h3 className="font-display font-bold text-white text-lg mt-2">{g.title}</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{g.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming R&D Roadmap */}
        <div className="pt-12 border-t border-white/10">
          <h2 className="font-display text-2xl font-bold text-white mb-6">Upcoming Lab Roadmap</h2>
          <div className="divide-y divide-white/10 border-t border-white/10">
            {[
              { q: 'Q1 2027', name: 'Autonomous Video Script-to-Edit Pipeline', desc: 'Turns raw founder Looms into cut Reels with kinetic captions and B-roll cues.' },
              { q: 'Q2 2027', name: 'Real-Time Multilingual Voice Receptionist', desc: 'Answers Hindi + English inbound calls, qualifies leads, and updates CRM live.' },
              { q: 'Q3 2027', name: 'Full-Funnel Ad Budget Autopilot', desc: 'Monitors Meta/Google ROAS hourly and alerts or pauses underperforming ad sets.' },
            ].map((r) => (
              <div key={r.q} className="py-5 grid sm:grid-cols-12 gap-3 items-baseline">
                <div className="sm:col-span-2 font-mono text-xs text-cyan-400 font-bold">{r.q}</div>
                <div className="sm:col-span-4 font-display font-bold text-white text-base">{r.name}</div>
                <div className="sm:col-span-6 text-sm text-slate-400">{r.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <div className="glass-card rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-4 border border-cyan-500/20">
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
            Request Prototype →
          </Link>
        </div>
      </div>
    </div>
  );
};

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
  const { siteContent } = useSiteContent();
  const contact = siteContent.contact || {};
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    siteContent.settings,
    `Name: ${name}\nEmail: ${email}\nInquiry: ${message}`
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitLeadSubmission({
      formType: 'Contact Call',
      sourcePage: '/contact',
      name,
      email,
      payload: { message },
    });
    setSubmitted(true);
    if (siteContent.settings?.whatsappAutoOpen && whatsappUrl) {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="pt-32 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            {contact.eyebrow || "Let's Build Together"}
          </span>
          <h1 className="font-display text-4xl font-bold text-white">
            {contact.heading || 'Book a Strategy Call'}
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            {contact.subheading ||
              "Tell Avinash Gour & the Infotive Solutions team what you want to automate, build, or scale."}
          </p>
          <div className="space-y-3 pt-2 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-cyan-400" />
              {contact.location || 'India • Serving Global Enterprises'}
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-cyan-400" />
              {contact.responseNote || 'Response within 24 hours'}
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
              {whatsappUrl && (
                <div className="pt-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold transition-colors"
                  >
                    Chat Directly on WhatsApp →
                  </a>
                </div>
              )}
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
      {/* Frequently Asked Questions */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-white/10">
        <h2 className="font-display text-2xl font-bold text-white mb-6">Frequently Asked Questions</h2>
        <div className="grid md:grid-cols-2 gap-5">
          {[
            { q: 'How fast can you launch an AI Automation system?', a: 'Most custom AI agents and n8n/Make pipelines go live within 2–3 weeks.' },
            { q: 'Do you handle both Website Development and Marketing?', a: 'Yes! Infotive Solutions provides end-to-end Webflow/MERN sites, Digital Marketing, and Video Production.' },
            { q: 'Do you work with international clients?', a: 'Yes, we serve clients across USA, UK, UAE, Singapore, Australia, Canada, Germany, Switzerland, Japan & Saudi Arabia.' },
            { q: 'Can we start with a small pilot project?', a: 'Absolutely. We begin with a focused Understand → Plan sprint before scaling.' },
          ].map((faq) => (
            <div key={faq.q} className="glass-card rounded-2xl p-5">
              <h3 className="font-display font-semibold text-white text-base">{faq.q}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
