import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

const QUICK_PROMPTS = [
  'What does Avinash Gour specialize in?',
  'How does your team use AI & Automation?',
  'How do you connect Webflow with AI?',
  'How can we work together?',
];

function getBotReply(query) {
  const q = query.toLowerCase();
  if (q.includes('webflow')) {
    return 'Avinash and the Infotive Solutions team build high-converting Webflow frontends wired directly to n8n/Make webhooks and custom LLM APIs—turning static sites into interactive AI qualification & booking engines.';
  }
  if (q.includes('team') || q.includes('Infotive') || q.includes('automation')) {
    return 'At Infotive Solutions, Avinash leads a specialized AI & Automation engineering team. We design autonomous AI agents (RAG, voice, CRM bots), n8n/Make orchestrations, and custom Python microservices that save 100+ hours/month.';
  }
  if (q.includes('work') || q.includes('hire') || q.includes('call') || q.includes('together')) {
    return 'We follow a 4-step system: Understand → Plan → Build → Launch. You can book a strategy call in the Contact section below, or pick your business problem in "Choose Your Challenge" to see a tailored architecture.';
  }
  return 'Avinash Gour is the Founder of Infotive Solutions, specializing in AI Agents, End-to-End Business Automation (n8n, Make, APIs), and Webflow Engineering. Ask me about his tech stack, case studies, or how we automate operations!';
}

export const FounderChatbot = () => {
  const { t } = useLang();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hi! I'm Avinash's AI Twin. Ask me anything about his work in AI Agents, Automation, Webflow, or how Infotive Solutions can scale your business.",
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const chatBoxRef = useRef(null);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTo({
        top: chatBoxRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, typing]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setTyping(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply || getBotReply(trimmed) },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: getBotReply(trimmed) }]);
    } finally {
      setTyping(false);
    }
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

            <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-300 bg-cyan-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20 w-fit">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Demo
            </div>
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
          <div className="flex flex-wrap gap-2 mt-4">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => sendMessage(prompt)}
                className="text-xs text-left break-words max-w-full px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-500/30 text-slate-300 hover:text-cyan-200 transition-all cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="mt-4 flex items-center gap-2 min-w-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.homeSections.chatPlaceholder}
              className="flex-1 min-w-0 w-full bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 sm:px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
            />
            <button
              type="submit"
              className="shrink-0 px-4 sm:px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
            >
              {t.homeSections.chatSend}
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
