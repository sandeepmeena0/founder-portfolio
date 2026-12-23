export const BLOG_CATEGORIES = [
  'AI & Automation',
  'Web Development',
  'Digital Marketing',
  'Video Production',
  'Case Notes',
  'Growth Strategy',
];

export const INTERNAL_SITE_PAGES = [
  { label: 'AI & Automation Services', url: '/expertise' },
  { label: 'Free Growth Plan', url: '/ai-map' },
  { label: 'Book a Strategy Call', url: '/contact' },
  { label: 'AI Lab & Demos', url: '/ai-lab' },
  { label: 'Business AI Demos', url: '/business-ai' },
  { label: 'Use Cases', url: '/use-cases' },
  { label: 'Portfolio & Case Studies', url: '/portfolio' },
  { label: 'About Avinash Gour', url: '/about' },
  { label: 'Free SEO Checker', url: '/tools/seo-checker' },
  { label: 'Who Hosts My Website?', url: '/tools/who-hosts-my-website' },
];

export const detectBlogCategory = (text = '') => {
  const q = String(text || '').toLowerCase();
  if (!q.trim()) return 'AI & Automation';

  const rules = [
    {
      cat: 'Web Development',
      words: ['webflow', 'mern', 'react', 'website', 'web app', 'frontend', 'backend', 'mongodb', 'next.js', 'landing page', 'domain', 'hosting', 'html', 'css'],
    },
    {
      cat: 'Digital Marketing',
      words: ['meta ads', 'google ads', 'roas', 'seo', 'digital marketing', 'marketing', 'funnel', 'ad spend', 'whatsapp', 'lead generation', 'leads', 'campaign', 'conversion'],
    },
    {
      cat: 'Video Production',
      words: ['video', 'reel', 'reels', 'brand film', 'shoot', 'editing', 'motion graphics', 'youtube', 'hook', 'creative studio'],
    },
    {
      cat: 'Case Notes',
      words: ['case study', 'case note', 'client result', 'blueprint', 'audit', 'portfolio'],
    },
    {
      cat: 'Growth Strategy',
      words: ['growth', 'scale', 'strategy', 'revenue', 'founder', 'roadmap', 'operations'],
    },
    {
      cat: 'AI & Automation',
      words: ['ai', 'agent', 'n8n', 'make', 'zapier', 'automation', 'rag', 'chatbot', 'llm', 'workflow', 'gpt', 'claude', 'gemini'],
    },
  ];

  let bestCat = 'AI & Automation';
  let bestScore = 0;
  for (const r of rules) {
    const score = r.words.reduce((acc, w) => (q.includes(w) ? acc + 1 : acc), 0);
    if (score > bestScore) {
      bestScore = score;
      bestCat = r.cat;
    }
  }
  return bestCat;
};

export const isLikelyImageUrl = (raw = '') => {
  const s = String(raw || '').trim();
  if (!/^https?:\/\/[^\s]+$/i.test(s) && !s.startsWith('data:image/')) return false;
  if (s.startsWith('data:image/')) return true;
  if (/\.(?:jpg|jpeg|png|webp|avif|gif|svg)(?:[?#][^\s]*)?$/i.test(s)) return true;
  if (/images\.pexels\.com|pexels\.com\/photo\//i.test(s)) return true;
  if (/images\.unsplash\.com/i.test(s)) return true;
  if (/res\.cloudinary\.com\/[^/]+\/image\//i.test(s)) return true;
  if (/lh\d*\.googleusercontent\.com|drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?)/i.test(s)) return true;
  if (/cdn\.pixabay\.com|images\.ctfassets\.net|uploads-ssl\.webflow\.com|cdn\.prod\.website-files\.com/i.test(s)) {
    return true;
  }
  return false;
};

export const extractImageFromLine = (line = '') => {
  const trimmed = String(line || '').trim();
  if (!trimmed) return null;

  const mdImg = trimmed.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|data:image\/[^\s)]+)\)$/i);
  if (mdImg) return { url: mdImg[2].trim(), alt: mdImg[1].trim() };

  const htmlImg = trimmed.match(/^<img\b[^>]*src=["']([^"']+)["'][^>]*>$/i);
  if (htmlImg) {
    const altAttr = trimmed.match(/alt=["']([^"']*)["']/i);
    return { url: htmlImg[1].trim(), alt: altAttr ? altAttr[1].trim() : '' };
  }

  const labelImg = trimmed.match(
    /^(?:\*\*)?(?:image|photo|visual|screenshot|image\s*url|photo\s*url)(?:\*\*)?\s*:\s*(https?:\/\/[^\s]+)$/i
  );
  if (labelImg) return { url: labelImg[1].trim(), alt: '' };

  if (isLikelyImageUrl(trimmed)) {
    return { url: trimmed, alt: '' };
  }
  return null;
};

export const optimizeImageUrl = (url, width = 960, quality = 82) => {
  let raw = String(url || '').trim();
  if (!raw) return '';

  // Clean accidental markdown or <img> wrappers pasted straight into a URL box
  const wrappedMd = raw.match(/^!\[[^\]]*\]\(([^)\s]+)\)$/i);
  if (wrappedMd) raw = wrappedMd[1].trim();
  const wrappedHtml = raw.match(/src=["']([^"']+)["']/i);
  if (wrappedHtml && !raw.startsWith('http') && !raw.startsWith('/') && !raw.startsWith('data:')) {
    raw = wrappedHtml[1].trim();
  }

  // Auto-convert Pexels photo webpage URL -> direct Pexels CDN image
  const pexelsPageMatch = raw.match(/pexels\.com\/photo\/[^/]*-(\d+)\/?/i);
  if (pexelsPageMatch && !raw.includes('images.pexels.com')) {
    const id = pexelsPageMatch[1];
    return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
  }

  // Auto-convert Google Drive share links (/file/d/ID, ?id=ID) -> direct lh3 image
  const driveMatch =
    raw.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i) ||
    raw.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i);
  if (driveMatch) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}=w${width}`;
  }

  // Auto-convert Dropbox shared links -> raw image
  if (raw.includes('dropbox.com/')) {
    try {
      const parsed = new URL(raw);
      parsed.searchParams.set('raw', '1');
      parsed.searchParams.delete('dl');
      return parsed.toString();
    } catch {
      return raw;
    }
  }

  if (raw.includes('images.pexels.com')) {
    try {
      const parsed = new URL(raw);
      parsed.searchParams.set('auto', 'compress');
      parsed.searchParams.set('cs', 'tinysrgb');
      parsed.searchParams.set('w', String(width));
      return parsed.toString();
    } catch {
      return raw;
    }
  }
  if (raw.includes('images.unsplash.com')) {
    try {
      const parsed = new URL(raw);
      parsed.searchParams.set('auto', 'format,compress');
      parsed.searchParams.set('fm', 'webp');
      parsed.searchParams.set('fit', 'crop');
      parsed.searchParams.set('w', String(width));
      parsed.searchParams.set('q', String(quality));
      return parsed.toString();
    } catch {
      return raw;
    }
  }
  if (raw.includes('res.cloudinary.com') && raw.includes('/image/upload/') && !raw.includes('f_auto')) {
    return raw.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`);
  }
  return raw;
};

export const buildImageSrcSet = (url) => {
  const raw = String(url || '').trim();
  if (raw.includes('images.pexels.com')) {
    return `${optimizeImageUrl(raw, 600)} 600w, ${optimizeImageUrl(raw, 900)} 900w, ${optimizeImageUrl(raw, 1280)} 1280w`;
  }
  if (raw.includes('images.unsplash.com')) {
    return `${optimizeImageUrl(raw, 640, 80)} 640w, ${optimizeImageUrl(raw, 960, 82)} 960w, ${optimizeImageUrl(raw, 1400, 82)} 1400w`;
  }
  return undefined;
};

export const COVER_PRESETS = [
  {
    label: 'AI Systems',
    url: 'https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    label: 'Automation Flow',
    url: 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    label: 'Web Engineering',
    url: 'https://images.pexels.com/photos/546819/pexels-photo-546819.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    label: 'Marketing Growth',
    url: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    label: 'Video Studio',
    url: 'https://images.pexels.com/photos/257904/pexels-photo-257904.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
];

export const compressImageFile = (file, maxWidth = 1280, quality = 0.85) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL('image/webp', quality);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Could not read image file.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Failed to load file.'));
    reader.readAsDataURL(file);
  });

export const normalizeInternalUrl = (rawUrl = '') => {
  const url = String(rawUrl || '').trim();
  if (!url) return '';
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    const currentHost =
      typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
    if (
      (currentHost && host === currentHost) ||
      host === 'localhost' ||
      host === '127.0.0.1'
    ) {
      return `${parsed.pathname || '/'}${parsed.search || ''}${parsed.hash || ''}`;
    }
  } catch {
    // not an absolute URL
  }
  return url;
};

export const stripTagsPreserveLinks = (input = '') => {
  let text = String(input || '');
  // Convert HTML links <a href="url">label</a> -> [label](url)
  text = text.replace(
    /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_m, href, label) =>
      `[${label.replace(/<[^>]+>/g, '').trim()}](${normalizeInternalUrl(href)})`
  );
  // Normalize markdown links pointing to our own site domain into relative /paths
  text = text.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/gi,
    (_m, label, href) => `[${label}](${normalizeInternalUrl(href)})`
  );
  // Decode common HTML entities
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
  // Strip remaining HTML tags
  text = text.replace(/<[^>]+>/g, '');
  // Strip Markdown bold/italic/inline-code wrappers while keeping [label](url) intact
  text = text
    .replace(/\*\*\*([\s\S]+?)\*\*\*/g, '$1')
    .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
    .replace(/__([\s\S]+?)__/g, '$1')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1$2')
    .replace(/`([^`\n]+)`/g, '$1');
  return text.replace(/[ \t]+/g, ' ').trim();
};

const htmlToNormalizedMarkdown = (raw = '') => {
  let text = String(raw || '').replace(/\r\n/g, '\n');
  // Preserve code blocks before stripping tags
  text = text.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, (_m, code) => `\n\`\`\`\n${code.trim()}\n\`\`\`\n`);
  text = text.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_m, code) => `\n\`\`\`\n${code.trim()}\n\`\`\`\n`);
  // Convert HTML tables -> pipe-separated lines
  text = text.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, (_m, tbl) => {
    const rows = [];
    const trMatches = tbl.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trMatches) {
      const cells = (tr.match(/<(?:th|td)[^>]*>[\s\S]*?<\/(?:th|td)>/gi) || []).map((c) =>
        stripTagsPreserveLinks(c)
      );
      if (cells.length > 0) rows.push(`| ${cells.join(' | ')} |`);
    }
    return `\n${rows.join('\n')}\n`;
  });
  // Convert headings, blockquotes, lists, paragraphs, breaks
  text = text
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_m, c) => `\n# ${stripTagsPreserveLinks(c)}\n`)
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_m, c) => `\n## ${stripTagsPreserveLinks(c)}\n`)
    .replace(/<h[3-6][^>]*>([\s\S]*?)<\/h[3-6]>/gi, (_m, c) => `\n### ${stripTagsPreserveLinks(c)}\n`)
    .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_m, c) => `\n> ${stripTagsPreserveLinks(c)}\n`)
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, c) => `\n- ${stripTagsPreserveLinks(c)}`)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|section|article|ul|ol)>/gi, '\n\n')
    .replace(/<(?:p|div|section|article|ul|ol)[^>]*>/gi, '\n');

  // Convert HTML images <img src="..." alt="..."> -> Markdown ![alt](src) before stripping tags
  text = text.replace(/<img\b[^>]*>/gi, (tag) => {
    const srcMatch = tag.match(/src=["']([^"']+)["']/i);
    if (!srcMatch) return '';
    const altMatch = tag.match(/alt=["']([^"']*)["']/i);
    return `\n![${altMatch ? altMatch[1].trim() : ''}](${srcMatch[1].trim()})\n`;
  });
  // Convert <a href="...">text</a> anywhere else
  text = text.replace(
    /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_m, href, label) => `[${label.replace(/<[^>]+>/g, '').trim()}](${href.trim()})`
  );
  // Strip any leftover HTML tags
  text = text.replace(/<[^>]+>/g, '');
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
  return text;
};

/**
 * Universal smart parser for raw HTML or Markdown pasted from ChatGPT, Gemini, Claude,
 * or Notion — handles BOTH standard blog posts AND label-style structured outputs
 * (e.g. "# Blog Title", "## Short Summary", "## SECTION 01" + "### Real Heading",
 * "# Frequently Asked Questions", "# Conclusion Summary", "# Tags", "# Custom URL & CTA Box").
 */
export const parseRawBlogContent = (rawInput = '') => {
  const normalized = htmlToNormalizedMarkdown(rawInput);
  const lines = normalized.split('\n');

  let title = '';
  let excerpt = '';
  let category = '';
  let featured = null;
  let coverImage = '';
  let coverAlt = '';
  let slug = '';
  let readTime = '';
  let ctaHeading = '';
  let ctaText = '';
  let tags = '';

  const introParas = [];
  const excerptLines = [];
  const keyTakeaways = [];
  const sections = [];
  const faqs = [];
  const conclusionParas = [];
  const tagLines = [];
  const internalLinks = [];

  const addInternalLink = (label, rawUrl) => {
    const url = normalizeInternalUrl(rawUrl);
    const cleanLabel = String(label || '').trim();
    if (!url || !cleanLabel) return;
    if (!internalLinks.some((l) => l.url === url)) {
      internalLinks.push({ label: cleanLabel, url });
    }
  };

  // mode: 'title' | 'excerpt' | 'intro' | 'category' | 'featured' | 'cover'
  //       'takeaways' | 'toc' | 'skip' | 'section' | 'faq' | 'conclusion' | 'tags' | 'meta' | 'links'
  let mode = 'intro';
  let currentSection = null;
  let currentSub = null;
  let currentFaq = null;
  let inCodeBlock = false;
  let inCallout = false;
  let codeLines = [];
  let tableLines = [];

  const isSectionMarkerOnly = (text) =>
    /^(?:section|part|chapter)\s*\d*$/i.test(text.trim());

  const classifySpecialHeading = (rawHeading) => {
    const lower = rawHeading.toLowerCase().trim();
    if (/^(?:blog\s+)?title$/.test(lower) || lower === 'h1 title' || lower === 'headline') {
      return 'title';
    }
    if (
      lower.includes('short summary') ||
      lower.includes('card excerpt') ||
      lower === 'excerpt' ||
      lower === 'meta description' ||
      lower === 'summary'
    ) {
      return 'excerpt';
    }
    if (lower === 'introduction' || lower === 'intro' || lower.startsWith('introduction ')) {
      return 'intro';
    }
    if (lower === 'category' || lower === 'categories' || lower === 'blog category') {
      return 'category';
    }
    if (lower.includes('featured on blog') || lower === 'featured' || lower === 'featured post') {
      return 'featured';
    }
    if (lower === 'cover image' || lower === 'featured image' || lower === 'banner image') {
      return 'cover';
    }
    if (lower.includes('key takeaway') || lower === 'takeaways') {
      return 'takeaways';
    }
    if (lower.includes('table of contents') || lower === 'contents' || lower === 'toc') {
      return 'toc';
    }
    if (lower === 'article sections' || lower === 'blog sections' || lower === 'main content') {
      return 'skip';
    }
    if (lower.includes('frequently asked') || lower === 'faq' || lower === 'faqs' || lower.includes('faq ')) {
      return 'faq';
    }
    if (
      lower.includes('conclusion') ||
      lower.includes('final thoughts') ||
      lower.includes('wrap up') ||
      lower.includes('wrap-up')
    ) {
      return 'conclusion';
    }
    if (lower === 'tags' || lower === 'blog tags' || lower === 'keywords') {
      return 'tags';
    }
    if (
      lower.includes('internal link') ||
      lower.includes('related reading') ||
      lower.includes('related page') ||
      lower.includes('related article') ||
      lower.includes('recommended link') ||
      lower === 'useful links'
    ) {
      return 'links';
    }
    if (
      lower.includes('custom url') ||
      lower.includes('cta box') ||
      lower.includes('seo & cta') ||
      lower.includes('url & cta') ||
      lower === 'cta'
    ) {
      return 'meta';
    }
    return null;
  };

  const makeEmptySection = (heading, isPlaceholder = false) => ({
    heading,
    isPlaceholder,
    bodyLines: [],
    subSections: [],
    bullets: [],
    quote: '',
    callout: '',
    code: '',
    tableTitle: '',
    tableText: '',
    image: '',
    imageAlt: '',
    imageCaption: '',
    extraImages: [],
  });

  const flushTable = () => {
    if (tableLines.length >= 2 && currentSection) {
      const cleaned = tableLines
        .filter((l) => !/^\|?\s*[-:]+\s*(\|\s*[-:]+\s*)+\|?$/.test(l))
        .map((l) =>
          l
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => stripTagsPreserveLinks(c))
            .join(' | ')
        )
        .filter(Boolean);
      if (cleaned.length >= 2) {
        currentSection.tableText = currentSection.tableText
          ? `${currentSection.tableText}\n${cleaned.join('\n')}`
          : cleaned.join('\n');
      }
    }
    tableLines = [];
  };

  const flushSub = () => {
    if (currentSub && currentSection) {
      currentSection.subSections.push({
        heading: currentSub.heading,
        body: currentSub.bodyLines.join('\n\n').trim(),
      });
    }
    currentSub = null;
  };

  const flushSection = () => {
    flushTable();
    flushSub();
    inCallout = false;
    if (currentSection) {
      const hasContent =
        (currentSection.heading && !currentSection.isPlaceholder) ||
        currentSection.bodyLines.length > 0 ||
        currentSection.subSections.length > 0 ||
        currentSection.bullets.length > 0 ||
        currentSection.quote ||
        currentSection.callout ||
        currentSection.code ||
        currentSection.tableText ||
        currentSection.image ||
        (currentSection.extraImages && currentSection.extraImages.length > 0);
      if (hasContent) {
        sections.push({
          heading: currentSection.isPlaceholder ? '' : currentSection.heading,
          body: currentSection.bodyLines.join('\n\n').trim(),
          subSections: currentSection.subSections,
          tableTitle: currentSection.tableTitle || '',
          tableText: currentSection.tableText || '',
          bulletText: currentSection.bullets.join('\n'),
          quote: currentSection.quote || '',
          image: currentSection.image || '',
          imageAlt: currentSection.imageAlt || '',
          imageCaption: currentSection.imageCaption || '',
          extraImages: currentSection.extraImages || [],
          callout: currentSection.callout || '',
          code: currentSection.code || '',
          metricsText: '',
        });
      }
    }
    currentSection = null;
  };

  const flushFaq = () => {
    if (currentFaq && currentFaq.q) {
      faqs.push({ q: currentFaq.q, a: currentFaq.aLines.join(' ').trim() });
    }
    currentFaq = null;
  };

  const handleHeadingSwitch = (level, text) => {
    const special = classifySpecialHeading(text);
    if (special) {
      flushFaq();
      flushSection();
      mode = special;
      return true;
    }

    if (level === 1) {
      flushFaq();
      flushSection();
      if (!title) {
        title = text;
        mode = 'intro';
      } else {
        mode = 'section';
        currentSection = makeEmptySection(text, false);
      }
      return true;
    }

    if (level === 2) {
      flushFaq();
      flushSection();
      if (isSectionMarkerOnly(text)) {
        mode = 'section';
        currentSection = makeEmptySection('', true);
      } else {
        mode = 'section';
        currentSection = makeEmptySection(text, false);
      }
      return true;
    }

    // Level 3+ (###)
    if (mode === 'faq') {
      flushFaq();
      currentFaq = { q: text.replace(/^\d+[.)]\s*/, '').trim(), aLines: [] };
      return true;
    }
    if (mode === 'section' && currentSection) {
      const lower = text.toLowerCase().trim();
      if (/^(?:pro tip|tip|note|important tip)$/.test(lower)) {
        flushSub();
        inCallout = true;
        return true;
      }
      inCallout = false;
      // If parent was just "## SECTION 01", promote this H3 to the real H2 heading!
      if (currentSection.isPlaceholder && !currentSection.heading) {
        currentSection.heading = text;
        currentSection.isPlaceholder = false;
        return true;
      }
      flushSub();
      currentSub = { heading: text, bodyLines: [] };
      return true;
    }
    // Standalone H3 outside section
    mode = 'section';
    currentSection = makeEmptySection(text, false);
    return true;
  };

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Code fences
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        inCodeBlock = false;
        if (currentSection) {
          currentSection.code = codeLines.join('\n').trim();
        }
        codeLines = [];
      } else {
        flushTable();
        inCodeBlock = true;
      }
      continue;
    }
    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushTable();
      continue;
    }

    // Table rows
    if (trimmed.startsWith('|') && trimmed.includes('|', 1)) {
      tableLines.push(trimmed);
      continue;
    } else if (tableLines.length > 0) {
      flushTable();
    }

    // Markdown headings (#, ##, ###)
    const hMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const headingText = stripTagsPreserveLinks(hMatch[2]);
      handleHeadingSwitch(level, headingText);
      continue;
    }

    if (!trimmed || mode === 'toc' || mode === 'skip') continue;

    // Handle Cover Image section metadata
    if (mode === 'cover') {
      const altMatch = trimmed.match(/^(?:\*\*)?(?:image\s+)?alt(?:\s+text)?(?:\*\*)?\s*:\s*(.+)$/i);
      if (altMatch) {
        coverAlt = stripTagsPreserveLinks(altMatch[1]);
        continue;
      }
      const extractedCover = extractImageFromLine(trimmed);
      if (extractedCover && !trimmed.toLowerCase().includes('image prompt')) {
        coverImage = extractedCover.url;
        if (!coverAlt && extractedCover.alt) coverAlt = extractedCover.alt;
        continue;
      }
      const urlMatch = trimmed.match(/https?:\/\/[^\s)>"']+/i);
      if (urlMatch && !trimmed.toLowerCase().includes('image prompt')) {
        coverImage = urlMatch[0];
        continue;
      }
      // Skip "Image Prompt:" lines cleanly
      continue;
    }

    // Handle inline images inside an article section
    if (mode === 'section' && currentSection) {
      const secAltMatch = trimmed.match(/^(?:\*\*)?(?:image\s+)?alt(?:\s+text)?(?:\*\*)?\s*:\s*(.+)$/i);
      if (secAltMatch) {
        const val = stripTagsPreserveLinks(secAltMatch[1]);
        if (currentSection.extraImages.length > 0) {
          currentSection.extraImages[currentSection.extraImages.length - 1].alt = val;
        } else {
          currentSection.imageAlt = val;
        }
        continue;
      }
      const secCapMatch = trimmed.match(/^(?:\*\*)?(?:image\s+)?caption(?:\*\*)?\s*:\s*(.+)$/i);
      if (secCapMatch) {
        const val = stripTagsPreserveLinks(secCapMatch[1]);
        if (currentSection.extraImages.length > 0) {
          currentSection.extraImages[currentSection.extraImages.length - 1].caption = val;
        } else {
          currentSection.imageCaption = val;
        }
        continue;
      }
      const extractedImg = extractImageFromLine(trimmed);
      if (extractedImg) {
        if (!currentSection.image) {
          currentSection.image = extractedImg.url;
          currentSection.imageAlt = extractedImg.alt || '';
        } else {
          currentSection.extraImages.push({
            url: extractedImg.url,
            alt: extractedImg.alt || '',
            caption: '',
          });
        }
        continue;
      }
    }

    // Handle Featured toggle section
    if (mode === 'featured') {
      const val = stripTagsPreserveLinks(trimmed).toLowerCase();
      if (/^(on|yes|true|enabled|1)$/.test(val)) featured = true;
      else if (/^(off|no|false|disabled|0)$/.test(val)) featured = false;
      continue;
    }

    // Handle Category section
    if (mode === 'category') {
      if (!category) category = stripTagsPreserveLinks(trimmed);
      continue;
    }

    // Handle Tags section
    if (mode === 'tags') {
      tagLines.push(stripTagsPreserveLinks(trimmed));
      continue;
    }

    // Handle Internal Links / Related Reading section
    if (mode === 'links') {
      const cleanedLine = stripTagsPreserveLinks(trimmed.replace(/^(?:[-*•]|\d+[.)])\s+/, ''));
      const mdLink = cleanedLine.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (mdLink) {
        addInternalLink(mdLink[1], mdLink[2]);
        continue;
      }
      const sepMatch = cleanedLine.match(/^(.+?)\s*(?::|—|–|->|\|)\s*((?:https?:\/\/|\/)[^\s]+)$/i);
      if (sepMatch) {
        addInternalLink(sepMatch[1], sepMatch[2]);
        continue;
      }
      // Match known site page by name (e.g., "- Free Growth Plan")
      const siteMatch = INTERNAL_SITE_PAGES.find(
        (p) => p.label.toLowerCase() === cleanedLine.toLowerCase()
      );
      if (siteMatch) {
        addInternalLink(siteMatch.label, siteMatch.url);
      }
      continue;
    }

    // Handle Custom URL & CTA Box metadata
    if (mode === 'meta') {
      const kv = trimmed.match(/^(?:\*\*)?([^:*]+?)(?:\*\*)?\s*:\s*(?:\*\*)?\s*(.+)$/);
      if (kv) {
        const key = kv[1].toLowerCase().trim();
        const val = stripTagsPreserveLinks(kv[2]);
        if (key.includes('slug') || key === 'url slug') slug = slugify(val);
        else if (key.includes('read time')) readTime = val;
        else if (key.includes('cta heading')) ctaHeading = val;
        else if (key.includes('cta description') || key.includes('cta text')) ctaText = val;
      }
      continue;
    }

    // Inline key-value lines anywhere (Tags:, Keywords:, URL Slug:, Read Time:)
    const inlineTag = trimmed.match(/^(?:\*\*)?(?:tags|keywords)(?:\*\*)?\s*:\s*(.+)$/i);
    if (inlineTag) {
      tags = stripTagsPreserveLinks(inlineTag[1]);
      continue;
    }

    // Title mode (after "# Blog Title")
    if (mode === 'title') {
      title = stripTagsPreserveLinks(trimmed);
      mode = 'intro';
      continue;
    }

    // Excerpt mode (after "## Short Summary / Card Excerpt")
    if (mode === 'excerpt') {
      excerptLines.push(stripTagsPreserveLinks(trimmed));
      continue;
    }

    // Q: / A: lines inside FAQ or anywhere
    const qMatch = trimmed.match(/^(?:\*\*)?(?:Q\d*|Question)\s*[:.]\s*(.+)$/i);
    if (qMatch) {
      flushFaq();
      mode = 'faq';
      currentFaq = { q: stripTagsPreserveLinks(qMatch[1]), aLines: [] };
      continue;
    }
    const aMatch = trimmed.match(/^(?:\*\*)?(?:A\d*|Answer)\s*[:.]\s*(.+)$/i);
    if (aMatch && currentFaq) {
      currentFaq.aLines.push(stripTagsPreserveLinks(aMatch[1]));
      continue;
    }

    // Blockquotes
    if (trimmed.startsWith('>')) {
      const qText = stripTagsPreserveLinks(trimmed.replace(/^>\s*/, ''));
      if (currentSection && !currentSection.quote) {
        currentSection.quote = qText;
      } else if (currentSection) {
        currentSection.bodyLines.push(qText);
      } else {
        introParas.push(qText);
      }
      continue;
    }

    // Pro Tip / Note callout lines
    const tipMatch = trimmed.match(/^(?:\*\*)?(?:pro tip|tip|note)\s*[:.]\s*(.+)$/i);
    if (tipMatch && currentSection) {
      currentSection.callout = stripTagsPreserveLinks(tipMatch[1]);
      continue;
    }

    // Inside "### Pro Tip" block
    if (inCallout && currentSection) {
      const cleanTip = stripTagsPreserveLinks(trimmed);
      currentSection.callout = currentSection.callout
        ? `${currentSection.callout} ${cleanTip}`
        : cleanTip;
      continue;
    }

    // Bullet / numbered list items
    const bulletMatch = trimmed.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);
    if (bulletMatch) {
      const item = stripTagsPreserveLinks(bulletMatch[1]);
      if (mode === 'takeaways') {
        keyTakeaways.push(item);
      } else if (mode === 'section' && currentSection) {
        currentSection.bullets.push(item);
      } else if (mode === 'intro') {
        introParas.push(`• ${item}`);
      }
      continue;
    }

    // Bold standalone mini-heading inside a section -> keep nicely inside body or promote
    const cleanPara = stripTagsPreserveLinks(trimmed);
    if (!cleanPara) continue;

    if (!title && introParas.length === 0 && sections.length === 0 && mode === 'intro') {
      if (cleanPara.length <= 120 && !cleanPara.endsWith('.')) {
        title = cleanPara;
        continue;
      }
    }

    if (mode === 'intro') {
      introParas.push(cleanPara);
    } else if (mode === 'takeaways') {
      keyTakeaways.push(cleanPara);
    } else if (mode === 'faq') {
      if (currentFaq) currentFaq.aLines.push(cleanPara);
    } else if (mode === 'conclusion') {
      conclusionParas.push(cleanPara);
    } else if (mode === 'section' && currentSection) {
      if (currentSub) currentSub.bodyLines.push(cleanPara);
      else currentSection.bodyLines.push(cleanPara);
    }
  }

  flushFaq();
  flushSection();

  const introduction = introParas.join('\n\n').trim();
  if (excerptLines.length > 0) {
    excerpt = excerptLines.join(' ').trim();
  } else {
    const firstSentenceOrLine = (introParas[0] || '').slice(0, 220).trim();
    excerpt =
      firstSentenceOrLine.length > 180
        ? `${firstSentenceOrLine.slice(0, 177).trim()}...`
        : firstSentenceOrLine;
  }

  const finalTags = tags || tagLines.join(', ').trim();
  const finalCategory =
    category || detectBlogCategory(`${title} ${introParas.join(' ')} ${finalTags}`);

  // Also extract any inline internal markdown links [Label](/path) from all parsed text
  const allTextChunks = [
    introduction,
    ...keyTakeaways,
    ...sections.flatMap((s) => [
      s.body || '',
      s.callout || '',
      s.quote || '',
      ...(s.bulletPoints || []),
      ...(s.subSections || []).map((sub) => sub.body || ''),
    ]),
    ...faqs.map((f) => f.a || ''),
    ...conclusionParas,
  ].join('\n');

  const inlineMdLinkRegex = /\[([^\]]+)\]\((\/[^\s)]+)\)/g;
  let linkMatch;
  while ((linkMatch = inlineMdLinkRegex.exec(allTextChunks)) !== null) {
    addInternalLink(linkMatch[1], linkMatch[2]);
  }

  return {
    title,
    category: finalCategory,
    categoryExplicit: Boolean(category),
    featured,
    coverImage,
    coverAlt,
    slug,
    readTime,
    ctaHeading,
    ctaText,
    excerpt,
    introduction,
    keyTakeaways: keyTakeaways.length > 0 ? keyTakeaways : [''],
    sections: sections.length > 0 ? sections : undefined,
    faqs,
    conclusion: conclusionParas.join('\n\n').trim(),
    tags: finalTags,
    internalLinks,
  };
};

const LOCAL_BLOGS_KEY = 'ag_blogs_history_v1';
const SEED_CLEANED_KEY = 'ag_seed_removed_v1';
const ADMIN_TOKEN_KEY = 'ag_admin_token';

export const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `blog-${Date.now()}`;

export const estimateReadTime = (blog = {}) => {
  const parts = [
    blog.title || '',
    blog.excerpt || '',
    ...(blog.keyTakeaways || []),
    ...(blog.sections || []).flatMap((s) => [
      s.heading || '',
      s.body || '',
      s.quote || '',
      ...(s.bulletPoints || []),
    ]),
  ];
  const words = parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.ceil(words / 180));
  return `${mins} min read`;
};

export const formatBlogDate = (dateVal = new Date()) => {
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const getStoredToken = () => {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredToken = (token) => {
  try {
    if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
};

const readLocalStore = () => {
  try {
    const raw = localStorage.getItem(LOCAL_BLOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // One-time strip of legacy hardcoded seed-* dummy blogs
    let list = parsed;
    if (!localStorage.getItem(SEED_CLEANED_KEY)) {
      list = parsed.filter((b) => !String(b?._id || '').startsWith('seed-'));
      localStorage.setItem(SEED_CLEANED_KEY, '1');
    }
    const now = new Date();
    let changed = false;
    list = list.map((b) => {
      if (b?.status === 'scheduled' && b?.scheduledFor && new Date(b.scheduledFor) <= now) {
        changed = true;
        return {
          ...b,
          status: 'published',
          publishedAt: formatBlogDate(now),
          updatedAt: now.toISOString(),
        };
      }
      return b;
    });
    if (changed || !localStorage.getItem(SEED_CLEANED_KEY)) {
      localStorage.setItem(LOCAL_BLOGS_KEY, JSON.stringify(list));
    }
    return list;
  } catch {
    return [];
  }
};

const BLOG_TTL_MS = 60 * 1000;
const blogClientCache = new Map();
const blogInflight = new Map();
let teamUsersClientCache = null;
let teamUsersInflight = null;

const fetchWithServerRetry = async (url, options = {}) => {
  let res = await fetch(url, options);
  if (res.status >= 502 && res.status <= 504) {
    await new Promise((r) => setTimeout(r, 700));
    res = await fetch(url, options);
  }
  return res;
};

const getClientBlogCache = (key, maxAgeMs = BLOG_TTL_MS) => {
  const entry = blogClientCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > maxAgeMs) return null;
  return entry.val;
};

const invalidateClientBlogCache = () => {
  blogClientCache.clear();
};

const cacheLocalStore = (blogs) => {
  try {
    localStorage.setItem(LOCAL_BLOGS_KEY, JSON.stringify(blogs));
  } catch {
    // ignore storage errors
  }
};

const notifyBlogsChanged = () => {
  invalidateClientBlogCache();
  try {
    window.dispatchEvent(new Event('ag-blogs-updated'));
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('ag_blogs_sync');
      ch.postMessage({ type: 'updated', ts: Date.now() });
      ch.close();
    }
  } catch {
    // ignore broadcast errors
  }
};

const writeLocalStore = (blogs) => {
  cacheLocalStore(blogs);
  notifyBlogsChanged();
};

export const fetchPublishedBlogs = async (force = false) => {
  if (!force) {
    const cached = getClientBlogCache('published', BLOG_TTL_MS);
    if (cached) return cached;
  }
  const inflightKey = force ? 'published:force' : 'published';
  if (blogInflight.has(inflightKey)) return blogInflight.get(inflightKey);

  const reqPromise = (async () => {
    try {
      const res = await fetch(force ? '/api/blogs?fresh=1' : '/api/blogs');
      if (res.ok) {
        const data = await res.json();
        const serverBlogs = Array.isArray(data.blogs) ? data.blogs : [];
        cacheLocalStore(serverBlogs);
        const result = { blogs: serverBlogs, source: data.storageMode || 'server' };
        blogClientCache.set('published', { val: result, ts: Date.now() });
        return result;
      }
    } catch {
      // fallback below only when backend is unreachable
    }
    const localPublished = readLocalStore().filter((b) => b.status === 'published');
    return { blogs: localPublished, source: 'local' };
  })().finally(() => {
    blogInflight.delete(inflightKey);
  });

  blogInflight.set(inflightKey, reqPromise);
  return reqPromise;
};

export const fetchAllBlogsAdmin = async (force = false) => {
  const token = getStoredToken();
  if (!force) {
    const cached = getClientBlogCache('admin-all', 45 * 1000);
    if (cached) return cached;
  }
  const inflightKey = force ? 'admin-all:force' : 'admin-all';
  if (blogInflight.has(inflightKey)) return blogInflight.get(inflightKey);

  if (token && !token.startsWith('local-')) {
    const reqPromise = (async () => {
      try {
        const res = await fetchWithServerRetry(force ? '/api/blogs?all=true&fresh=1' : '/api/blogs?all=true', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const serverBlogs = Array.isArray(data.blogs) ? data.blogs : [];
          cacheLocalStore(serverBlogs);
          const result = { blogs: serverBlogs, source: data.storageMode || 'server' };
          blogClientCache.set('admin-all', { val: result, ts: Date.now() });
          return result;
        }
        if (res.status === 401) {
          return { blogs: [], unauthorized: true, source: 'server' };
        }
        return { blogs: [], serverError: true, error: `Server returned HTTP ${res.status}`, source: 'server' };
      } catch {
        // 1x network retry for cold starts
        try {
          await new Promise((r) => setTimeout(r, 700));
          const res = await fetch(force ? '/api/blogs?all=true&fresh=1' : '/api/blogs?all=true', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            const serverBlogs = Array.isArray(data.blogs) ? data.blogs : [];
            cacheLocalStore(serverBlogs);
            const result = { blogs: serverBlogs, source: data.storageMode || 'server' };
            blogClientCache.set('admin-all', { val: result, ts: Date.now() });
            return result;
          }
        } catch {
          // still unreachable
        }
        return {
          blogs: [],
          serverError: true,
          error: 'Backend server unreachable. Could not load live blogs.',
          source: 'server',
        };
      }
    })().finally(() => {
      blogInflight.delete(inflightKey);
    });

    blogInflight.set(inflightKey, reqPromise);
    return reqPromise;
  }

  const reqPromise = (async () => ({
    blogs: readLocalStore(),
    source: 'local',
  }))().finally(() => {
    blogInflight.delete(inflightKey);
  });

  blogInflight.set(inflightKey, reqPromise);
  return reqPromise;
};

export const fetchBlogBySlug = async (slug) => {
  const token = getStoredToken();
  let shouldCountView = true;
  try {
    const viewKey = `ag_viewed_${slug}`;
    const last = Number(sessionStorage.getItem(viewKey) || 0);
    if (Date.now() - last < 3000) {
      shouldCountView = false;
    } else {
      sessionStorage.setItem(viewKey, String(Date.now()));
    }
  } catch {
    // ignore sessionStorage errors
  }

  try {
    const res = await fetch(`/api/blogs/${encodeURIComponent(slug)}`, {
      headers: token && !shouldCountView ? { Authorization: `Bearer ${token}` } : {},
    });
    if (res.ok) {
      const data = await res.json();
      if (data.blog) return { blog: data.blog, source: data.storageMode || 'server' };
    }
  } catch {
    // fallback below when backend is unreachable
  }

  const list = readLocalStore();
  const idx = list.findIndex((b) => b.slug === slug || b._id === slug);
  if (idx === -1) return { blog: null, source: 'local' };

  if (shouldCountView && list[idx].status === 'published') {
    list[idx] = { ...list[idx], views: (Number(list[idx].views) || 0) + 1 };
    writeLocalStore(list);
  }
  return { blog: list[idx], source: 'local' };
};

const LOCAL_USERS_KEY = 'ag_users_v1';
const CURRENT_USER_KEY = 'ag_current_user_v1';

const getLocalUsers = () => {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  const initial = [
    {
      _id: 'primary-admin',
      name: 'Avinash Gour',
      email: 'admin@infotivesolutions.com',
      password: 'Admin@12345',
      role: 'admin',
      isPrimary: true,
      createdAt: new Date().toISOString(),
    },
  ];
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(initial));
  } catch {
    // ignore
  }
  return initial;
};

const writeLocalUsers = (users) => {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
};

const getStoredUserProfile = () => {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const setStoredUserProfile = (user) => {
  try {
    if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(CURRENT_USER_KEY);
  } catch {
    // ignore
  }
};

const isLocalDevHost = () =>
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const adminLogin = async (email, password) => {
  let lastError = '';
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token) {
        setStoredToken(data.token);
        setStoredUserProfile(data.admin);
        return { ok: true, admin: data.admin, storageMode: data.storageMode || 'server' };
      }
      if (res.status === 401 || res.status === 400) {
        return { ok: false, error: data.error || 'Invalid email or password.' };
      }
      lastError = data.error || `Server error (${res.status})`;
    } catch {
      lastError = 'Backend server is waking up or unreachable.';
    }
    if (attempt === 0) {
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  // Only allow offline local preview on localhost when local Express server is not running
  if (isLocalDevHost()) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const users = getLocalUsers();
    const matched = users.find((u) => u.email === normalizedEmail && u.password === password);
    if (matched) {
      const profile = {
        id: matched._id,
        email: matched.email,
        name: matched.name,
        role: matched.role,
      };
      const localToken = `local-${Date.now()}`;
      setStoredToken(localToken);
      setStoredUserProfile(profile);
      return { ok: true, admin: profile, storageMode: 'local' };
    }
    return { ok: false, error: 'Invalid email or password.' };
  }

  return {
    ok: false,
    error: `${lastError} Please wait 10 seconds and click Sign In again.`,
  };
};

export const verifyAdminSession = async () => {
  const token = getStoredToken();
  if (!token) return { valid: false };
  if (token.startsWith('local-')) {
    // Never stay trapped in Browser Local Sync on production or when backend is online
    if (!isLocalDevHost()) {
      setStoredToken('');
      setStoredUserProfile(null);
      return { valid: false };
    }
    try {
      const health = await fetch('/api/health');
      if (health.ok) {
        setStoredToken('');
        setStoredUserProfile(null);
        return { valid: false };
      }
    } catch {
      // localhost without Express running -> allow local preview
    }
    const profile = getStoredUserProfile() || {
      id: 'primary-admin',
      email: 'admin@infotivesolutions.com',
      name: 'Avinash Gour',
      role: 'admin',
    };
    return { valid: true, admin: profile, storageMode: 'local' };
  }
  try {
    const res = await fetch('/api/admin/verify', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setStoredUserProfile(data.admin);
      return { valid: true, admin: data.admin, storageMode: data.storageMode || 'server' };
    }
    if (res.status === 401) {
      setStoredToken('');
      setStoredUserProfile(null);
      return { valid: false };
    }
  } catch {
    return { valid: false };
  }
  return { valid: false };
};

export const changeMyPassword = async (currentPassword, newPassword) => {
  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) return { ok: true };
      return { ok: false, error: data.error || 'Failed to update password.' };
    } catch {
      // fall through
    }
  }

  const profile = getStoredUserProfile();
  const users = getLocalUsers();
  const idx = users.findIndex((u) => u.email === profile?.email);
  if (idx === -1 || users[idx].password !== currentPassword) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }
  users[idx] = { ...users[idx], password: newPassword };
  writeLocalUsers(users);
  return { ok: true };
};

export const updateMyEmail = async ({ newEmail, newName, currentPassword }) => {
  const cleanEmail = String(newEmail || '').trim().toLowerCase();
  const cleanName = String(newName || '').trim();
  if (!cleanEmail || !cleanEmail.includes('@') || !currentPassword) {
    return { ok: false, error: 'Valid new email and current password are required.' };
  }

  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    try {
      const res = await fetch('/api/admin/update-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newEmail: cleanEmail, newName: cleanName, currentPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token && data.admin) {
        setStoredToken(data.token);
        setStoredUserProfile(data.admin);
        return { ok: true, admin: data.admin };
      }
      return { ok: false, error: data.error || 'Failed to update email.' };
    } catch {
      // fall through
    }
  }

  const profile = getStoredUserProfile();
  const users = getLocalUsers();
  const idx = users.findIndex((u) => u.email === profile?.email);
  if (idx === -1 || users[idx].password !== currentPassword) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  if (cleanEmail !== users[idx].email && users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: 'This email is already in use.' };
  }
  users[idx] = {
    ...users[idx],
    email: cleanEmail,
    name: cleanName || users[idx].name,
  };
  writeLocalUsers(users);
  const updatedProfile = {
    id: users[idx]._id,
    email: users[idx].email,
    name: users[idx].name,
    role: users[idx].role,
  };
  setStoredUserProfile(updatedProfile);
  return { ok: true, admin: updatedProfile };
};

export const fetchTeamUsers = async (force = false) => {
  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    if (!force && teamUsersClientCache && Date.now() - teamUsersClientCache.ts < 45 * 1000) {
      return teamUsersClientCache.val;
    }
    if (teamUsersInflight && !force) return teamUsersInflight;

    const p = (async () => {
      try {
        const res = await fetchWithServerRetry(
          force ? '/api/admin/users?fresh=1' : '/api/admin/users',
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.ok) {
          const data = await res.json();
          const result = { ok: true, users: data.users || [] };
          teamUsersClientCache = { val: result, ts: Date.now() };
          return result;
        }
        const errData = await res.json().catch(() => ({}));
        return { ok: false, error: errData.error || 'Could not load users.', users: [] };
      } catch {
        return { ok: false, error: 'Backend server unreachable.', users: [] };
      }
    })().finally(() => {
      teamUsersInflight = null;
    });

    teamUsersInflight = p;
    return p;
  }
  const users = getLocalUsers().map(({ password: _pw, ...safe }) => safe);
  return { ok: true, users };
};

export const createTeamUser = async ({ name, email, password, role = 'editor' }) => {
  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        teamUsersClientCache = null;
        return { ok: true, user: data.user };
      }
      return { ok: false, error: data.error || 'Failed to create user.' };
    } catch {
      return { ok: false, error: 'Backend server unreachable.' };
    }
  }

  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  if (!cleanName || !cleanEmail || String(password || '').length < 6) {
    return { ok: false, error: 'Name, email, and password (min 6 chars) are required.' };
  }
  const users = getLocalUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: 'A user with this email already exists.' };
  }
  const created = {
    _id: `user-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    password: String(password),
    role: role === 'admin' ? 'admin' : 'editor',
    isPrimary: false,
    createdAt: new Date().toISOString(),
  };
  writeLocalUsers([...users, created]);
  const { password: _pw, ...safeUser } = created;
  return { ok: true, user: safeUser };
};

export const deleteTeamUser = async (id) => {
  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        teamUsersClientCache = null;
        return { ok: true };
      }
      return { ok: false, error: data.error || 'Failed to delete user.' };
    } catch {
      return { ok: false, error: 'Backend server unreachable.' };
    }
  }
  const users = getLocalUsers();
  const target = users.find((u) => u._id === id);
  if (!target) return { ok: false, error: 'User not found.' };
  if (target.isPrimary) return { ok: false, error: 'Primary Admin account cannot be deleted.' };
  writeLocalUsers(users.filter((u) => u._id !== id));
  return { ok: true };
};

export const saveBlogPost = async (blog, editingId = null) => {
  const token = getStoredToken();
  const payload = {
    ...blog,
    slug: slugify(blog.slug || blog.title),
    readTime: blog.readTime || estimateReadTime(blog),
    publishedAt: blog.publishedAt || formatBlogDate(),
  };

  if (token && !token.startsWith('local-')) {
    try {
      const url = editingId ? `/api/blogs/${encodeURIComponent(editingId)}` : '/api/blogs';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        const saved = data.blog;
        const current = readLocalStore().map((b) =>
          saved.featured && b._id !== saved._id ? { ...b, featured: false } : b
        );
        const next = editingId
          ? current.map((b) => (b._id === editingId || b._id === saved._id ? saved : b))
          : [saved, ...current.filter((b) => b._id !== saved._id)];
        cacheLocalStore(next);
        invalidateClientBlogCache();
        const mode = data.storageMode || 'server';
        blogClientCache.set('admin-all', { val: { blogs: next, source: mode }, ts: Date.now() });
        blogClientCache.set('published', {
          val: { blogs: next.filter((b) => b.status === 'published'), source: mode },
          ts: Date.now(),
        });
        try {
          window.dispatchEvent(new Event('ag-blogs-updated'));
          if (typeof BroadcastChannel !== 'undefined') {
            const ch = new BroadcastChannel('ag_blogs_sync');
            ch.postMessage({ type: 'updated', ts: Date.now() });
            ch.close();
          }
        } catch {
          // ignore broadcast errors
        }
        return { ok: true, blog: saved, storageMode: mode };
      }
      const errData = await res.json().catch(() => ({}));
      return { ok: false, error: errData.error || 'Failed to save blog.' };
    } catch {
      return { ok: false, error: 'Backend server unreachable. Blog was not saved to database.' };
    }
  }

  const current = readLocalStore();
  const currentUser = getStoredUserProfile() || {
    name: 'Avinash Gour',
    email: 'admin@infotivesolutions.com',
    role: 'admin',
  };
  const uploaderMeta = {
    uploadedBy: currentUser.name || 'Avinash Gour',
    uploadedByEmail: currentUser.email || '',
    uploadedByRole: currentUser.role || 'admin',
  };
  const now = new Date().toISOString();
  if (editingId) {
    let updated = null;
    const next = current.map((b) => {
      if (b._id === editingId) {
        updated = { ...b, ...payload, updatedAt: now };
        return updated;
      }
      return payload.featured ? { ...b, featured: false } : b;
    });
    if (!updated) {
      updated = { _id: editingId, ...payload, ...uploaderMeta, views: 0, createdAt: now, updatedAt: now };
      next.unshift(updated);
    }
    writeLocalStore(next);
    return { ok: true, blog: updated, storageMode: 'local' };
  }

  let uniqueSlug = payload.slug;
  if (current.some((b) => b.slug === uniqueSlug)) {
    uniqueSlug = `${uniqueSlug}-${Date.now().toString().slice(-4)}`;
  }
  const created = {
    _id: `blog-${Date.now()}`,
    ...payload,
    ...uploaderMeta,
    slug: uniqueSlug,
    views: 0,
    createdAt: now,
    updatedAt: now,
  };
  const updatedList = payload.featured
    ? current.map((b) => ({ ...b, featured: false }))
    : current;
  writeLocalStore([created, ...updatedList]);
  return { ok: true, blog: created, storageMode: 'local' };
};

export const deleteBlogPost = async (id) => {
  const token = getStoredToken();
  if (token && !token.startsWith('local-')) {
    try {
      const res = await fetch(`/api/blogs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return { ok: false, error: errData.error || 'Failed to delete blog.' };
      }
      const next = readLocalStore().filter((b) => b._id !== id);
      cacheLocalStore(next);
      invalidateClientBlogCache();
      blogClientCache.set('admin-all', { val: { blogs: next, source: 'server' }, ts: Date.now() });
      blogClientCache.set('published', {
        val: { blogs: next.filter((b) => b.status === 'published'), source: 'server' },
        ts: Date.now(),
      });
      try {
        window.dispatchEvent(new Event('ag-blogs-updated'));
        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('ag_blogs_sync');
          ch.postMessage({ type: 'updated', ts: Date.now() });
          ch.close();
        }
      } catch {
        // ignore
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Backend server unreachable. Could not delete blog from database.' };
    }
  }
  const next = readLocalStore().filter((b) => b._id !== id);
  writeLocalStore(next);
  return { ok: true };
};

export const toggleBlogStatus = async (blog) => {
  const nextStatus = blog.status === 'published' ? 'draft' : 'published';
  return saveBlogPost({ ...blog, status: nextStatus }, blog._id);
};
