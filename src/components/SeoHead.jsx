import { useEffect } from 'react';

const SITE_NAME = 'Avinash Gour — Infotive Solutions';
const DEFAULT_IMAGE = '/avinash-gour.jpg';
const DEFAULT_KEYWORDS =
  'Avinash Gour, Infotive Solutions, AI Automation Architect, AI Agents, n8n Automation, Make Workflows, Webflow Development, MERN Stack, Digital Marketing, Code of School';

const normalizePath = (pathname = '/') => {
  const clean = String(pathname || '/').split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return '/';
  return clean.endsWith('/') ? clean.slice(0, -1) : clean;
};

export const resolveAbsoluteUrl = (pathOrUrl = '/') => {
  const raw = String(pathOrUrl || '').trim();
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://infotivesolutions.com';
  if (!raw) return `${origin}/`;
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('data:')) return `${origin}${DEFAULT_IMAGE}`;
  const path = raw.startsWith('/') ? raw : `/${raw}`;
  return `${origin}${path}`;
};

const upsertMeta = (attrName, attrVal, content) => {
  if (typeof document === 'undefined') return;
  const selector = `meta[${attrName}="${attrVal}"]`;
  let el = document.head.querySelector(selector);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', String(content));
};

const upsertCanonical = (url) => {
  if (typeof document === 'undefined' || !url) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
};

const upsertJsonLd = (id, payload) => {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(id);
  if (!payload) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(payload);
  if (!existing) document.head.appendChild(script);
};

export const buildBaseIdentityNodes = (origin) => [
  {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: 'Avinash Gour',
    jobTitle: 'Founder & AI Automation Architect',
    url: `${origin}/`,
    image: `${origin}/avinash-gour.jpg`,
    worksFor: { '@id': `${origin}/#organization` },
    sameAs: [
      'https://infotivesolutions.com/',
      'https://www.codeofschool.com/',
      'https://portfolio.infotivesolutions.com/',
    ],
    knowsAbout: [
      'AI Agents',
      'Business Process Automation',
      'n8n & Make Workflows',
      'Webflow Development',
      'MERN Stack Engineering',
      'Digital Marketing & SEO',
    ],
  },
  {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${origin}/#organization`,
    name: 'Infotive Solutions',
    url: `${origin}/`,
    logo: `${origin}/favicon.svg`,
    image: `${origin}/avinash-gour.jpg`,
    founder: { '@id': `${origin}/#person` },
    description:
      'AI Automation, Custom AI Agents, Webflow & MERN Web Engineering, Digital Marketing, and Video Production agency led by Avinash Gour.',
    areaServed: ['India', 'United States', 'United Kingdom', 'UAE', 'Singapore', 'Australia'],
  },
  {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: SITE_NAME,
    url: `${origin}/`,
    publisher: { '@id': `${origin}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/blog?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  },
];

export const buildBreadcrumbNode = (origin, items = []) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: item.name,
    item: item.path ? `${origin}${normalizePath(item.path)}` : origin,
  })),
});

export const applyPageSeo = ({
  title,
  description,
  keywords,
  ogImage,
  ogType = 'website',
  path = '/',
  noindex = false,
  articleMeta = null,
  jsonLd = null,
} = {}) => {
  if (typeof document === 'undefined') return;
  const cleanPath = normalizePath(path);
  const canonicalUrl = resolveAbsoluteUrl(cleanPath);
  const finalTitle = title || SITE_NAME;
  const finalDesc =
    description ||
    'Architecting autonomous AI agents, n8n/Make workflows, high-converting Webflow & MERN websites, and performance growth systems.';
  const finalImage = resolveAbsoluteUrl(ogImage || DEFAULT_IMAGE);
  const robotsValue = noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  document.title = finalTitle;
  upsertCanonical(noindex ? '' : canonicalUrl);
  if (noindex) {
    const existingCanon = document.head.querySelector('link[rel="canonical"]');
    if (existingCanon) existingCanon.remove();
  }

  upsertMeta('name', 'description', finalDesc);
  upsertMeta('name', 'keywords', keywords || DEFAULT_KEYWORDS);
  upsertMeta('name', 'robots', robotsValue);
  upsertMeta('name', 'author', 'Avinash Gour');

  // Open Graph
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:type', ogType);
  upsertMeta('property', 'og:title', finalTitle);
  upsertMeta('property', 'og:description', finalDesc);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', finalImage);
  upsertMeta('property', 'og:locale', 'en_US');

  // Article Open Graph metadata
  upsertMeta('property', 'article:published_time', articleMeta?.publishedTime || '');
  upsertMeta('property', 'article:modified_time', articleMeta?.modifiedTime || '');
  upsertMeta('property', 'article:author', articleMeta?.author || '');
  upsertMeta('property', 'article:section', articleMeta?.section || '');

  // Twitter Card
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', finalTitle);
  upsertMeta('name', 'twitter:description', finalDesc);
  upsertMeta('name', 'twitter:image', finalImage);

  upsertJsonLd('ag-jsonld-dynamic', jsonLd);
};

export const buildBlogJsonLd = (blog) => {
  if (!blog) return null;
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://infotivesolutions.com';
  const cleanUrl = `${origin}/blog/${blog.slug}`;
  const coverUrl = resolveAbsoluteUrl(blog.coverImage || DEFAULT_IMAGE);
  const isoPublished = blog.createdAt
    ? new Date(blog.createdAt).toISOString()
    : blog.publishedAt
    ? new Date(blog.publishedAt).toISOString()
    : new Date().toISOString();
  const isoModified = blog.updatedAt ? new Date(blog.updatedAt).toISOString() : isoPublished;
  const tags = Array.isArray(blog.tags) ? blog.tags : [];

  const textWords = [
    blog.title,
    blog.excerpt,
    blog.introduction,
    ...(blog.sections || []).map((s) => `${s.heading || ''} ${s.body || ''}`),
    blog.conclusion,
  ]
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const graph = [
    ...buildBaseIdentityNodes(origin),
    buildBreadcrumbNode(origin, [
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: blog.title, path: `/blog/${blog.slug}` },
    ]),
    {
      '@type': 'BlogPosting',
      '@id': `${cleanUrl}#article`,
      mainEntityOfPage: { '@type': 'WebPage', '@id': cleanUrl },
      headline: blog.seoTitle || blog.title,
      description: blog.seoDescription || blog.excerpt,
      image: [coverUrl],
      datePublished: Number.isNaN(Date.parse(isoPublished)) ? new Date().toISOString() : isoPublished,
      dateModified: Number.isNaN(Date.parse(isoModified)) ? new Date().toISOString() : isoModified,
      author: {
        '@type': 'Person',
        name: blog.author || 'Avinash Gour',
        url: `${origin}/about`,
      },
      publisher: { '@id': `${origin}/#organization` },
      articleSection: blog.category || 'AI & Automation',
      keywords: tags.join(', '),
      wordCount: textWords,
      inLanguage: 'en',
    },
  ];

  const validFaqs = Array.isArray(blog.faqs)
    ? blog.faqs.filter((f) => (f?.q || '').trim() && (f?.a || '').trim())
    : [];
  if (validFaqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${cleanUrl}#faq`,
      mainEntity: validFaqs.map((f) => ({
        '@type': 'Question',
        name: f.q.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a.trim(),
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
};

export const useBlogSeo = (blog) => {
  useEffect(() => {
    if (!blog) return;
    const tags = Array.isArray(blog.tags) ? blog.tags.filter(Boolean) : [];
    const metaKws = Array.isArray(blog.metaKeywords) ? blog.metaKeywords.filter(Boolean) : [];
    const combinedKws = Array.from(new Set([...metaKws, ...tags]));
    const createdIso = blog.createdAt ? new Date(blog.createdAt).toISOString() : '';
    const updatedIso = blog.updatedAt ? new Date(blog.updatedAt).toISOString() : createdIso;
    const fullTitle = blog.seoTitle?.trim()
      ? blog.seoTitle.trim()
      : `${blog.title} — Avinash Gour | Infotive Solutions`;
    const metaDesc = (blog.seoDescription || blog.excerpt || '').trim();
    const canonicalPath =
      blog.canonicalUrl && String(blog.canonicalUrl).trim().startsWith('/')
        ? String(blog.canonicalUrl).trim()
        : `/blog/${blog.slug}`;

    let jsonLd = buildBlogJsonLd(blog);
    if (blog.customSchemaJson && String(blog.customSchemaJson).trim()) {
      try {
        const extra = JSON.parse(blog.customSchemaJson);
        const extraNodes = Array.isArray(extra) ? extra : [extra];
        if (jsonLd && Array.isArray(jsonLd['@graph'])) {
          jsonLd = { ...jsonLd, '@graph': [...jsonLd['@graph'], ...extraNodes] };
        }
      } catch {
        // ignore invalid JSON
      }
    }

    applyPageSeo({
      title: fullTitle,
      description: metaDesc,
      keywords:
        combinedKws.length > 0
          ? `${combinedKws.join(', ')}, Avinash Gour, Infotive Solutions`
          : undefined,
      ogImage: blog.coverImage || DEFAULT_IMAGE,
      ogType: 'article',
      path: canonicalPath,
      noindex: blog.status && blog.status !== 'published',
      articleMeta: {
        publishedTime: createdIso,
        modifiedTime: updatedIso,
        author: blog.author || 'Avinash Gour',
        section: blog.category || 'AI & Automation',
      },
      jsonLd,
    });
  }, [blog]);
};
