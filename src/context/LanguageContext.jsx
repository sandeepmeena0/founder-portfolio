import React, { createContext, useContext, useState, useEffect, useLayoutEffect } from 'react';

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
    homeSections: {
      chatTitle: 'Avinash AI Advisor',
      chatSub: 'Instant answers on AI, Automation, Webflow & Infotive Solutions',
      chatPlaceholder: "Ask about AI agents, n8n automation, Webflow, or Avinash's team...",
      chatSend: 'Send',
      workEyebrow: 'Execution Blueprint',
      workTitle: 'How I Work',
      workSub: 'A battle-tested 4-stage system from raw business bottleneck to autonomous production.',
      chalEyebrow: 'Interactive Solution Finder',
      chalTitle: 'Choose Your Challenge',
      chalSub: 'Select your current business bottleneck to see how Avinash & the Infotive team architect the solution.',
      mapEyebrow: 'Global Footprint',
      mapTitle: 'Digital Impact Map',
      mapSub: 'Engineered in India, deployed globally. Click any node to inspect active AI & automation connections.',
      sysEyebrow: 'System Architecture',
      sysTitle: 'Behind the Systems',
      sysSub: 'An interactive 3D view of how Webflow, Automation, and AI Agents connect into one autonomous engine.',
      trustEyebrow: 'Proven Outcomes',
      trustTitle: 'Trusted by Founders & Growing Teams',
    },
    pages: {
      aboutTag: 'About The Founder & Team',
      aboutH1: 'Building the AI-First Operating System for Modern Businesses.',
      expTag: 'What We Do Best',
      expH1: 'Four integrated capabilities under one roof.',
      portTag: 'Selected Work • 2023–2026',
      portH1: 'Systems built to perform in the real world.',
      labTag: 'Experimental R&D Lab',
      labH1: "Where tomorrow's autonomous tools are prototyped.",
      contactTag: "Let's Build Together",
      contactH1: 'Book a Strategy Call',
    },
    footer: {
      desc: 'Architecting autonomous AI systems, high-converting websites, digital marketing funnels, and high-impact video production for global brands.',
      hq: 'India HQ • Serving USA, UK, UAE, Singapore & Australia',
      nav: 'Navigation',
      services: 'Core Services',
      s1: 'AI Agents & Automation',
      s2: 'Website Development',
      s3: 'Digital Marketing & Ads',
      s4: 'Video Production & Reels',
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
    homeSections: {
      chatTitle: 'Asesor IA de Avinash',
      chatSub: 'Respuestas al instante sobre IA, Automatización, Webflow e Infotive Solutions',
      chatPlaceholder: 'Pregunta sobre agentes IA, automatización n8n, Webflow o nuestro equipo...',
      chatSend: 'Enviar',
      workEyebrow: 'Plan de Ejecución',
      workTitle: 'Cómo Trabajo',
      workSub: 'Un sistema probado de 4 etapas desde el cuello de botella hasta la producción autónoma.',
      chalEyebrow: 'Buscador Interactivo de Soluciones',
      chalTitle: 'Elige Tu Desafío',
      chalSub: 'Selecciona tu cuello de botella actual para ver cómo el equipo de Infotive diseña la solución.',
      mapEyebrow: 'Huella Global',
      mapTitle: 'Mapa de Impacto Digital',
      mapSub: 'Diseñado en India, desplegado globalmente. Haz clic en cualquier nodo para ver conexiones activas.',
      sysEyebrow: 'Arquitectura del Sistema',
      sysTitle: 'Detrás de los Sistemas',
      sysSub: 'Vista 3D interactiva de cómo se conectan Webflow, Automatización y Agentes IA.',
      trustEyebrow: 'Resultados Comprobados',
      trustTitle: 'Confiado por Fundadores y Equipos en Crecimiento',
    },
    pages: {
      aboutTag: 'Sobre el Fundador y Equipo',
      aboutH1: 'Construyendo el Sistema Operativo IA para Negocios Modernos.',
      expTag: 'Lo Que Hacemos Mejor',
      expH1: 'Cuatro capacidades integradas bajo un mismo techo.',
      portTag: 'Trabajo Seleccionado • 2023–2026',
      portH1: 'Sistemas construidos para rendir en el mundo real.',
      labTag: 'Laboratorio Experimental I+D',
      labH1: 'Donde se crean las herramientas autónomas del mañana.',
      contactTag: 'Construyamos Juntos',
      contactH1: 'Agenda una Llamada Estratégica',
    },
    footer: {
      desc: 'Diseñando sistemas autónomos de IA, sitios web de alta conversión, embudos de marketing digital y producción de video para marcas globales.',
      hq: 'Sede India • Sirviendo EE.UU., Reino Unido, EAU, Singapur y Australia',
      nav: 'Navegación',
      services: 'Servicios Clave',
      s1: 'Agentes IA y Automatización',
      s2: 'Desarrollo Web',
      s3: 'Marketing Digital y Anuncios',
      s4: 'Producción de Video y Reels',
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
    homeSections: {
      chatTitle: 'Avinash AI 顾问',
      chatSub: '即时解答关于 AI、自动化、Webflow 与 Infotive Solutions 的问题',
      chatPlaceholder: '询问关于 AI 智能体、n8n 自动化、Webflow 或团队的信息...',
      chatSend: '发送',
      workEyebrow: '执行蓝图',
      workTitle: '我的工作流程',
      workSub: '经过实战检验的四阶段系统：从业务瓶颈到自主运行生产。',
      chalEyebrow: '交互式方案匹配',
      chalTitle: '选择您的业务挑战',
      chalSub: '选择您当前的业务瓶颈，查看 Avinash 与 Infotive 团队如何构建解决方案。',
      mapEyebrow: '全球业务版图',
      mapTitle: '数字影响力地图',
      mapSub: '印度研发，全球部署。点击任意节点查看活跃的 AI 与自动化连接。',
      sysEyebrow: '系统架构',
      sysTitle: '系统背后的架构',
      sysSub: '3D 交互视图：展示 Webflow、自动化与 AI 智能体如何无缝连接。',
      trustEyebrow: '真实成果',
      trustTitle: '深受创始人与成长型团队信赖',
    },
    pages: {
      aboutTag: '关于创始人与团队',
      aboutH1: '为现代企业构建 AI 优先的操作系统。',
      expTag: '我们的核心专长',
      expH1: '四大核心能力集于一体。',
      portTag: '精选案例 • 2023–2026',
      portH1: '为真实商业表现而生的系统。',
      labTag: '前沿研发实验室',
      labH1: '孕育未来自主 AI 工具的实验基地。',
      contactTag: '携手共创',
      contactH1: '预约策略通话',
    },
    footer: {
      desc: '为全球品牌打造自主 AI 系统、高转化网站、数字营销漏斗及高质量视频制作。',
      hq: '印度总部 • 服务美国、英国、阿联酋、新加坡及澳大利亚',
      nav: '导航',
      services: '核心服务',
      s1: 'AI 智能体与自动化',
      s2: '网站开发',
      s3: '数字营销与广告',
      s4: '视频制作与短视频',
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

export const AutoPageTranslator = ({ routeKey }) => {
  const { lang } = useLang();

  useLayoutEffect(() => {
    const root = document.querySelector('main');
    if (!root) return;

    if (lang === 'en') {
      root.style.opacity = '1';
      return;
    }

    let cancelled = false;
    const activeLang = lang;
    const tl = lang === 'zh' ? 'zh-CN' : lang;
    const cacheKey = `tr_cache_v3_${tl}`;
    if (!window.__TR_MEM__) window.__TR_MEM__ = {};
    if (!window.__TR_MEM__[tl]) {
      try {
        window.__TR_MEM__[tl] = JSON.parse(localStorage.getItem(cacheKey) || '{}');
      } catch {
        window.__TR_MEM__[tl] = {};
      }
    }
    const cache = window.__TR_MEM__[tl];

    const SKIP_BRANDS = new Set([
      'Avinash Gour',
      'Infotive Solutions',
      'Code of School',
      'n8n',
      'Webflow',
      'MERN',
      'AI',
      'SEO',
    ]);

    const collectAndApply = async (isInitial) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE' || tag === 'PRE') {
            return NodeFilter.FILTER_REJECT;
          }
          const val = node.nodeValue?.trim();
          if (!val || val.length < 2 || !/[a-zA-Z]/.test(val) || SKIP_BRANDS.has(val)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      });

      const toFetch = [];
      let curr;
      while ((curr = walker.nextNode())) {
        const orig = curr.nodeValue;
        const trimmed = orig.trim();
        if (cache[trimmed]) {
          curr.nodeValue = orig.replace(trimmed, cache[trimmed]);
        } else {
          toFetch.push({ type: 'text', node: curr, orig, trimmed });
        }
      }

      // Also translate input/textarea placeholders
      root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
        const ph = el.getAttribute('placeholder')?.trim();
        if (!ph || !/[a-zA-Z]/.test(ph)) return;
        if (cache[ph]) {
          el.setAttribute('placeholder', cache[ph]);
        } else {
          toFetch.push({ type: 'attr', el, trimmed: ph });
        }
      });

      if (toFetch.length === 0) {
        root.style.opacity = '1';
        return;
      }

      if (isInitial) root.style.opacity = '0';

      const unique = [...new Set(toFetch.map((x) => x.trimmed))];
      const SEP = '\n@@@\n';
      const chunks = [];
      for (let i = 0; i < unique.length; i += 60) {
        chunks.push(unique.slice(i, i + 60));
      }

      await Promise.all(
        chunks.map(async (slice) => {
          try {
            const res = await fetch(
              `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${tl}&dt=t`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `q=${encodeURIComponent(slice.join(SEP))}`,
              }
            );
            const data = await res.json();
            const fullText = data?.[0]?.map((p) => p?.[0] || '').join('') || '';
            const parts = fullText.split(/\s*@@@\s*/);
            if (parts.length === slice.length) {
              slice.forEach((origStr, idx) => {
                if (parts[idx]) cache[origStr] = parts[idx].trim();
              });
            } else {
              // Bulletproof fallback if delimiter count mismatched
              await Promise.all(
                slice.map(async (origStr) => {
                  try {
                    const r = await fetch(
                      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${tl}&dt=t&q=${encodeURIComponent(origStr)}`
                    );
                    const d = await r.json();
                    const tr = d?.[0]?.map((p) => p?.[0] || '').join('').trim();
                    if (tr) cache[origStr] = tr;
                  } catch {
                    // ignore
                  }
                })
              );
            }
          } catch {
            // ignore chunk error
          }
        })
      );

      if (cancelled || document.documentElement.lang !== activeLang) return;
      try {
        localStorage.setItem(cacheKey, JSON.stringify(cache));
      } catch {
        // ignore quota
      }

      toFetch.forEach((item) => {
        const tr = cache[item.trimmed];
        if (!tr) return;
        if (item.type === 'text') {
          item.node.nodeValue = item.orig.replace(item.trimmed, tr);
        } else if (item.type === 'attr') {
          item.el.setAttribute('placeholder', tr);
        }
      });
      root.style.opacity = '1';
    };

    collectAndApply(true);

    // Watch dynamic interactive changes (tabs, accordions, filters, map clicks)
    let timer;
    const observer = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!cancelled) collectAndApply(false);
      }, 40);
    });
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      observer.disconnect();
      root.style.opacity = '1';
    };
  }, [lang, routeKey]);

  return null;
};

export const useLang = () => useContext(LanguageContext);
