import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useLang } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer = () => {
  const { t } = useLang();
  const { siteContent } = useSiteContent();
  const founder = siteContent.founder;
  const settings = siteContent.settings;
  return (
    <footer className="border-t border-white/10 bg-[#05070B]/90 backdrop-blur-xl mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandLogo className="w-11 h-8" />
              <span className="font-display font-bold text-white text-lg">
                {founder.name || 'Avinash Gour'}
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              {founder.tagline || t.footer.desc}
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              {t.footer.hq}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-widest text-slate-300">
              {t.footer.nav}
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/" className="hover:text-cyan-300 transition-colors">{t.nav.home}</Link></li>
              <li><Link to="/about" className="hover:text-cyan-300 transition-colors">{t.nav.about}</Link></li>
              <li><Link to="/expertise" className="hover:text-cyan-300 transition-colors">{t.nav.expertise}</Link></li>
              <li><Link to="/portfolio" className="hover:text-cyan-300 transition-colors">{t.nav.portfolio}</Link></li>
              <li><Link to="/ai-lab" className="hover:text-cyan-300 transition-colors">{t.nav.aiLab}</Link></li>
              <li><Link to="/use-cases" className="hover:text-cyan-300 transition-colors">{t.nav.useCases}</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-widest text-slate-300">
              {t.footer.services}
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/expertise?service=ai" className="hover:text-cyan-300 transition-colors">{t.footer.s1}</Link></li>
              <li><Link to="/expertise?service=web" className="hover:text-cyan-300 transition-colors">{t.footer.s2}</Link></li>
              <li><Link to="/expertise?service=marketing" className="hover:text-cyan-300 transition-colors">{t.footer.s3}</Link></li>
              <li><Link to="/expertise?service=video" className="hover:text-cyan-300 transition-colors">{t.footer.s4}</Link></li>
            </ul>
          </div>

          {/* CTA */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-mono text-xs uppercase tracking-widest text-slate-300">
              {settings?.footerCtaHeading || t.footer.start}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {settings?.footerCtaSub || t.footer.startDesc}
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold hover:from-cyan-400 hover:to-blue-500 transition-all"
            >
              <Mail className="w-3.5 h-3.5" />
              {t.nav.cta}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 text-center text-xs text-slate-500 font-mono">
          <span>
            {settings?.footerCopyright ||
              `© ${CURRENT_YEAR} ${founder.name || 'Avinash Gour'} • Infotive Solutions. All rights reserved.`}
          </span>
        </div>
      </div>
    </footer>
  );
};
