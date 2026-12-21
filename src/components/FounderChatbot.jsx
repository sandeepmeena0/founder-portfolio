import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bot, User, PhoneCall, ArrowUpRight } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const FAQ_ITEMS = [
  {
    q: 'What does Avinash Gour specialize in?',
    a: 'Avinash Gour is the Founder of Infotive Solutions, specializing in AI Agents, End-to-End Business Automation (n8n, Make, APIs), and high-converting Webflow & custom web engineering.',
  },
  {
    q: 'How does your team use AI and automation?',
    a: 'We use AI and automation to simplify workflows, improve productivity, and reduce manual tasks.',
  },
  {
    q: 'How do you connect Webflow with AI?',
    a: 'We integrate Webflow with AI tools, APIs, and automated workflows to create smarter websites.',
  },
  {
    q: 'What are AI agents, and how can businesses use them?',
    a: 'AI agents perform intelligent tasks, handle queries, automate processes, and support business operations.',
  },
  {
    q: 'Do you provide custom AI automation solutions?',
    a: 'Yes, we develop customized automation solutions based on specific business needs and goals.',
  },
  {
    q: 'How can AI automation help generate more leads?',
    a: 'AI can capture leads, qualify prospects, automate follow-ups, and improve conversion opportunities.',
  },
  {
    q: 'Can AI chatbots handle customer queries automatically?',
    a: 'Yes, AI chatbots can provide instant responses, answer common questions, and support customers 24/7.',
  },
  {
    q: 'What is n8n automation?',
    a: 'n8n connects different applications and automates workflows with minimal manual intervention.',
  },
  {
    q: 'Can you automate business sales processes?',
    a: 'Yes, we can automate lead tracking, follow-ups, customer communication, and sales workflows.',
  },
  {
    q: 'How can small businesses benefit from AI?',
    a: 'AI helps small businesses save time, reduce operational costs, and improve overall efficiency.',
  },
  {
    q: 'Do you build AI-powered websites?',
    a: 'Yes, we combine modern website development with AI integrations to create intelligent digital experiences.',
  },
  {
    q: 'Why should businesses choose Infotive Solutions?',
    a: 'We focus on innovative technology, customized solutions, and practical strategies that support business growth.',
  },
  {
    q: 'How can we work together?',
    a: "Let's discuss your business goals and project requirements. Connect with us to explore the right solution.",
  },
];

function getBotReply(query) {
  const exact = FAQ_ITEMS.find((item) => item.q.toLowerCase() === query.toLowerCase());
  if (exact) return exact.a;
  return FAQ_ITEMS[0].a;
}

export const FounderChatbot = () => {
  const { t } = useLang();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hi! I'm Avinash's AI Twin. Select any question below to learn about our AI Agents, Automation, Webflow, or how Infotive Solutions can scale your business.",
    },
  ]);
  const [typing, setTyping] = useState(false);
  const chatBoxRef = useRef(null);
  const replyTimerRef = useRef(null);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTo({
        top: chatBoxRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setTyping(true);
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    replyTimerRef.current = setTimeout(() => {
      setMessages((prev) => [...prev, { role: 'assistant', text: getBotReply(trimmed) }]);
      setTyping(false);
    }, 700);
  };

  return (
    <section id="ai-chatbot" className="py-16 relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-cyan-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 rounded-full blur-[90px] pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  {t.homeSections.chatTitle}
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    Online
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  {t.homeSections.chatSub}
                </p>
              </div>
            </div>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all w-fit shrink-0"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Book Strategy Call
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Chat Window */}
          <div
            ref={chatBoxRef}
            className="bg-[#05070B]/80 border border-white/10 rounded-2xl p-4 h-72 overflow-y-auto space-y-4"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex items-start gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 text-cyan-300" />
                  </div>
                )}
                <div
                  className={`min-w-0 max-w-[85%] sm:max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed break-words ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-br-sm'
                      : 'bg-white/[0.05] border border-white/10 text-slate-200 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
                {m.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4 text-slate-300" />
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="flex items-center gap-2 text-xs text-cyan-400 font-mono pl-10">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.3s]" />
                Thinking...
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="mt-4 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Select a question to ask
            </div>
            <div className="flex flex-wrap gap-2">
              {FAQ_ITEMS.map((item) => (
                <button
                  key={item.q}
                  type="button"
                  disabled={typing}
                  onClick={() => sendMessage(item.q)}
                  className="text-xs text-left break-words max-w-full px-3.5 py-2 rounded-full bg-white/[0.04] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-500/30 text-slate-300 hover:text-cyan-200 transition-all cursor-pointer disabled:opacity-50"
                >
                  {item.q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
