import React, { useState } from 'react';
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
} from 'lucide-react';
import { AI_LAB_ITEMS, CASE_STUDIES, INSIGHTS } from '../data/portfolioData';

export const AboutSection = () => (
  <section id="about" className="py-20 border-t border-white/5">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            About The Founder &amp; Team
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Building the AI-First Operating System for Modern Teams.
          </h2>
          <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
            I&apos;m <strong>Avinash Gour</strong>, Founder of <strong>Infotive Solutions</strong> &amp;{' '}
            <strong>Code of School</strong>. Alongside my dedicated engineering, marketing, and creative
            production team, we help founders and enterprises scale through AI Automation, Website
            Development, Digital Marketing, and Video Production.
          </p>
        </div>

        <div className="lg:col-span-5 grid sm:grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-5">
            <Users className="w-5 h-5 text-cyan-400 mb-2" />
            <div className="font-display font-bold text-white text-lg">Infotive Team</div>
            <p className="text-xs text-slate-400 mt-1">
              AI Engineers, Automation Architects, Web Developers, Marketers &amp; Video Creators
            </p>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <Cpu className="w-5 h-5 text-indigo-400 mb-2" />
            <div className="font-display font-bold text-white text-lg">Systems Mindset</div>
            <p className="text-xs text-slate-400 mt-1">
              Every project is built for reliability, speed &amp; measurable ROI
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export const ExpertiseSection = () => (
  <section id="expertise" className="py-20 border-t border-white/5">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
          What We Do Best
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
          Core Expertise
        </h2>
        <p className="text-slate-400 mt-2 max-w-2xl text-sm sm:text-base">
          Four integrated capabilities under one roof at Infotive Solutions.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            icon: Bot,
            title: 'AI & Automation',
            desc: 'Custom AI agents, RAG chatbots, and n8n/Make workflows that eliminate manual ops.',
          },
          {
            icon: Globe,
            title: 'Website Development',
            desc: 'High-converting Webflow, React & MERN web experiences built for speed and scale.',
          },
          {
            icon: Megaphone,
            title: 'Digital Marketing',
            desc: 'Performance ads, SEO, and automated lead-nurture funnels that maximize ROAS.',
          },
          {
            icon: Video,
            title: 'Video Production',
            desc: 'Brand films, short-form reels, and motion graphics crafted for high engagement.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-card glass-card-hover rounded-2xl p-6">
              <Icon className="w-6 h-6 text-cyan-400 mb-3" />
              <h3 className="font-display font-bold text-white text-lg">{item.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export const PortfolioSection = () => (
  <section id="portfolio" className="py-20 border-t border-white/5">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
          Selected Work
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
          Portfolio &amp; Case Studies
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {CASE_STUDIES.map((cs) => (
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
              <h3 className="font-display text-xl font-bold text-white">{cs.title}</h3>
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
  </section>
);

export const AILabAndInsightsSection = () => (
  <>
    <section id="ai-lab" className="py-20 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
          <FlaskConical className="w-4 h-4" />
          Experimental R&amp;D
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2 mb-8">
          AI Lab
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {AI_LAB_ITEMS.map((item) => (
            <div key={item.name} className="glass-card glass-card-hover rounded-2xl p-6">
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                {item.status}
              </span>
              <h3 className="font-display text-lg font-bold text-white mt-4">{item.name}</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section id="insights" className="py-20 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
          <BookOpen className="w-4 h-4" />
          Insights &amp; Resources
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2 mb-8">
          Insights / Res
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {INSIGHTS.map((post) => (
            <div key={post.title} className="glass-card glass-card-hover rounded-2xl p-6">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3">
                <span className="text-cyan-400">{post.tag}</span>
                <span>{post.readTime}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-white leading-snug">
                {post.title}
              </h3>
              <div className="mt-4 text-xs font-mono text-slate-500">{post.date}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  </>
);

export const ContactSection = () => {
  const { siteContent } = useSiteContent();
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
      formType: 'Home Call',
      sourcePage: '/',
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
    <section id="contact" className="py-20 border-t border-white/5">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 sm:p-10 border border-cyan-500/20">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Let&apos;s Build Together
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
              Book a Strategy Call
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Tell Avinash &amp; the Infotive Solutions team what you want to automate.
            </p>
          </div>

          {submitted ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h3 className="font-display text-xl font-bold text-white">
                Request Received!
              </h3>
              <p className="text-sm text-slate-400">
                Avinash&apos;s team will get back to you within 24 hours.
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
            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >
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
                placeholder="Describe your workflow bottleneck, AI agent idea, or Webflow project..."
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
    </section>
  );
};
