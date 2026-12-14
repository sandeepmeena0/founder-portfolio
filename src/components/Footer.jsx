import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowUpRight, Globe2, Mail, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-white/10 bg-[#05070B]/90 backdrop-blur-xl mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center shadow-md shadow-cyan-500/20">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="font-display font-bold text-white text-base block">
                  Avinash Gour
                </span>
                <span className="text-[11px] font-mono text-cyan-400 tracking-wider uppercase block">
                  Infotive Solutions
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Architecting autonomous AI systems, high-converting websites, digital marketing
              funnels, and high-impact video production for global brands.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              India HQ • Serving USA, UK, UAE, Singapore &amp; Australia
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-widest text-slate-300">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/" className="hover:text-cyan-300 transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-cyan-300 transition-colors">About</Link></li>
              <li><Link to="/expertise" className="hover:text-cyan-300 transition-colors">Expertise</Link></li>
              <li><Link to="/portfolio" className="hover:text-cyan-300 transition-colors">Portfolio</Link></li>
              <li><Link to="/ai-lab" className="hover:text-cyan-300 transition-colors">AI Lab</Link></li>
              <li><Link to="/insights" className="hover:text-cyan-300 transition-colors">Insights/Res</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-widest text-slate-300">
              Core Services
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/expertise" className="hover:text-cyan-300 transition-colors">AI Agents &amp; Automation</Link></li>
              <li><Link to="/expertise" className="hover:text-cyan-300 transition-colors">Website Development</Link></li>
              <li><Link to="/expertise" className="hover:text-cyan-300 transition-colors">Digital Marketing &amp; Ads</Link></li>
              <li><Link to="/expertise" className="hover:text-cyan-300 transition-colors">Video Production &amp; Reels</Link></li>
              <li><Link to="/about" className="hover:text-cyan-300 transition-colors">Code of School (EdTech)</Link></li>
            </ul>
          </div>

          {/* CTA */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-mono text-xs uppercase tracking-widest text-slate-300">
              Start a Project
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ready to automate your operations or scale your brand? Book a 1-on-1 strategy call.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold hover:from-cyan-400 hover:to-blue-500 transition-all"
            >
              <Mail className="w-3.5 h-3.5" />
              Book Strategy Call
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-mono">
          <span>© {new Date().getFullYear()} Avinash Gour • Infotive Solutions. All rights reserved.</span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <Globe2 className="w-3.5 h-3.5 text-cyan-400" />
            Powered by MERN + AI Architecture
          </span>
        </div>
      </div>
    </footer>
  );
};
