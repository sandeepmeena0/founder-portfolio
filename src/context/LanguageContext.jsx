import React, { createContext, useContext, useState, useEffect } from 'react';

const DICT = {
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      expertise: 'Expertise',
      portfolio: 'Portfolio',
      aiLab: 'AI Lab',
      resources: 'Insights/Res',
      contact: 'Contact',
      cta: 'Book Strategy Call',
      learn: 'Learn',
      decide: 'Decide',
      tools: 'Free tools',
      useCases: 'Use cases',
      useCasesDesc: 'What it looks like in your industry',
      businessAi: 'Business AI demos',
      businessAiDesc: 'Try live examples by business type',
      blog: 'Blog',
      blogDesc: 'Notes on AI, automation & growth',
      caseStudies: 'Case studies',
      caseStudiesDesc: 'Proven systems & ROI',
      growthPlan: 'Free Growth Plan',
      growthPlanDesc: 'What to automate & scale first • 24h reply',
      seo: 'Free SEO checker',
      seoDesc: 'Title, schema, sitemap, crawlability',
      acc: 'Accessibility checker',
      accDesc: 'ADA risk on your site, in a minute',
      hosts: 'Who hosts my website?',
      hostsDesc: 'Host, registrar and expiry date',
    },
    hero: {
      badge: 'INFOTIVE SOLUTIONS • AI & AUTOMATION ARCHITECT',
      h1a: 'Architecting',
      h1b: 'Autonomous AI',
      h1c: 'Systems That Scale Businesses.',
      sub: "I'm Avinash Gour. I lead a specialized team at Infotive Solutions delivering AI Automation, Website Development, Digital Marketing, and Video Production for modern, high-growth brands.",
      btn1: 'Explore Live Systems',
      btn2: 'Ask My AI Twin',
      m1: 'AI Systems',
      m2: 'Hrs Automated',
      m3: 'Countries',
      ventures: 'Ventures & Ecosystem',
    },
    footer: {
      desc: 'Architecting autonomous AI systems, high-converting websites, digital marketing funnels, and high-impact video production for global brands.',
      hq: 'India HQ • Serving USA, UK, UAE, Singapore & Australia',
      nav: 'Navigation',
      services: 'Core Services',
      start: 'Start a Project',
      startDesc: 'Ready to automate your operations or scale your brand? Book a 1-on-1 strategy call.',
    },
  },
  es: {
    nav: {
      home: 'Inicio',
      about: 'Nosotros',
      expertise: 'Servicios',
      portfolio: 'Portafolio',
      aiLab: 'Lab IA',
      resources: 'Recursos',
      contact: 'Contacto',
      cta: 'Agendar Llamada',
      learn: 'Aprender',
      decide: 'Decidir',
      tools: 'Herramientas gratis',
      useCases: 'Casos de uso',
      useCasesDesc: 'Cómo luce en tu industria',
      businessAi: 'Demos de IA',
      businessAiDesc: 'Prueba ejemplos por tipo de negocio',
      blog: 'Blog',
      blogDesc: 'Notas sobre IA, automatización y crecimiento',
      caseStudies: 'Casos de éxito',
      caseStudiesDesc: 'Sistemas probados y ROI',
      growthPlan: 'Plan de Crecimiento Gratis',
      growthPlanDesc: 'Qué automatizar primero • respuesta 24h',
      seo: 'Auditor SEO Gratis',
      seoDesc: 'Título, schema, sitemap e indexación',
      acc: 'Auditor de Accesibilidad',
      accDesc: 'Riesgo ADA en tu sitio en un minuto',
      hosts: '¿Quién aloja mi web?',
      hostsDesc: 'Hosting, registrador y vencimiento',
    },
    hero: {
      badge: 'INFOTIVE SOLUTIONS • ARQUITECTO DE IA Y AUTOMATIZACIÓN',
      h1a: 'Arquitectando',
      h1b: 'IA Autónoma',
      h1c: 'que Escala Negocios.',
      sub: 'Soy Avinash Gour. Lidero un equipo especializado en Infotive Solutions creando Automatización con IA, Desarrollo Web, Marketing Digital y Producción de Video para marcas modernas.',
      btn1: 'Explorar Sistemas',
      btn2: 'Hablar con mi IA',
      m1: 'Sistemas IA',
      m2: 'Horas Ahorradas',
      m3: 'Países',
      ventures: 'Empresas y Ecosistema',
    },
    footer: {
      desc: 'Diseñando sistemas autónomos de IA, sitios web de alta conversión, embudos de marketing digital y producción de video para marcas globales.',
      hq: 'Sede India • Sirviendo EE.UU., Reino Unido, EAU, Singapur y Australia',
      nav: 'Navegación',
      services: 'Servicios Clave',
      start: 'Iniciar Proyecto',
      startDesc: '¿Listo para automatizar tus operaciones o escalar tu marca? Agenda una llamada 1 a 1.',
    },
  },
  zh: {
    nav: {
      home: '首页',
      about: '关于我们',
      expertise: '核心服务',
      portfolio: '案例作品',
      aiLab: 'AI 实验室',
      resources: '资源中心',
      contact: '联系我们',
      cta: '预约策略通话',
      learn: '学习',
      decide: '决策',
      tools: '免费工具',
      useCases: '行业应用',
      useCasesDesc: '了解在您行业中的实际应用',
      businessAi: '商业 AI 演示',
      businessAiDesc: '按业务类型体验实时案例',
      blog: '博客',
      blogDesc: '关于 AI、自动化与增长的深度笔记',
      caseStudies: '成功案例',
      caseStudiesDesc: '经过验证的系统与投资回报',
      growthPlan: '免费增长方案',
      growthPlanDesc: '优先自动化规划 • 24小时回复',
      seo: '免费 SEO 检测',
      seoDesc: '标题、Schema、站点地图与抓取检查',
      acc: '无障碍检测',
      accDesc: '一分钟评估网站 ADA 合规风险',
      hosts: '网站托管查询',
      hostsDesc: '查询主机商、注册商与到期日',
    },
    hero: {
      badge: 'INFOTIVE SOLUTIONS • AI 与自动化架构师',
      h1a: '构建',
      h1b: '自主 AI',
      h1c: '系统，助力企业规模化增长。',
      sub: '我是 Avinash Gour。我在 Infotive Solutions 带领专业团队，为高成长品牌提供 AI 自动化、网站开发、数字营销及视频制作服务。',
      btn1: '探索实时系统',
      btn2: '咨询我的 AI 助手',
      m1: '已部署 AI 系统',
      m2: '节省工时',
      m3: '服务国家',
      ventures: '旗下品牌与生态',
    },
    footer: {
      desc: '为全球品牌打造自主 AI 系统、高转化网站、数字营销漏斗及高质量视频制作。',
      hq: '印度总部 • 服务美国、英国、阿联酋、新加坡及澳大利亚',
      nav: '导航',
      services: '核心服务',
      start: '开启项目',
      startDesc: '准备好自动化业务流程或扩大品牌影响力了吗？预约一对一策略通话。',
    },
  },
};

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: DICT.en,
});

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = DICT[lang] || DICT.en;
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => useContext(LanguageContext);
