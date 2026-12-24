// Helpers for converting between single-document rich HTML articles and structured blog sections

export const escapeHtml = (str = '') =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const stripHtmlText = (html = '') =>
  String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();

export const sanitizeArticleHtml = (rawHtml = '') => {
  if (!rawHtml) return '';
  if (typeof DOMParser === 'undefined') {
    return String(rawHtml)
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '');
  }
  const doc = new DOMParser().parseFromString(String(rawHtml), 'text/html');
  doc.querySelectorAll('script, style, iframe, object, embed, form').forEach((el) => el.remove());
  doc.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(attr.name);
      if ((name === 'href' || name === 'src') && /^\s*javascript:/i.test(attr.value)) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML.trim();
};

const textParagraphsToHtml = (text = '') =>
  String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
    .join('');

export const blogStructureToHtml = (blog = {}) => {
  if (blog.bodyHtml && String(blog.bodyHtml).trim()) {
    return String(blog.bodyHtml).trim();
  }
  const parts = [];
  if (blog.introduction) parts.push(textParagraphsToHtml(blog.introduction));
  if (Array.isArray(blog.sections)) {
    blog.sections.forEach((sec) => {
      if (sec.heading) parts.push(`<h2>${escapeHtml(sec.heading)}</h2>`);
      if (sec.body) parts.push(textParagraphsToHtml(sec.body));
      if (Array.isArray(sec.bulletPoints) && sec.bulletPoints.length > 0) {
        parts.push(
          `<ul>${sec.bulletPoints.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
        );
      }
      if (sec.quote) parts.push(`<blockquote>${escapeHtml(sec.quote)}</blockquote>`);
      if (sec.image) {
        parts.push(
          `<figure><img src="${escapeHtml(sec.image)}" alt="${escapeHtml(sec.imageAlt || sec.heading || '')}" />${
            sec.imageCaption ? `<figcaption>${escapeHtml(sec.imageCaption)}</figcaption>` : ''
          }</figure>`
        );
      }
      if (sec.table?.headers?.length) {
        const thead = `<thead><tr>${sec.table.headers
          .map((h) => `<th>${escapeHtml(h)}</th>`)
          .join('')}</tr></thead>`;
        const tbody = `<tbody>${(sec.table.rows || [])
          .map(
            (r) =>
              `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`
          )
          .join('')}</tbody>`;
        parts.push(`<table>${thead}${tbody}</table>`);
      }
      if (Array.isArray(sec.subSections)) {
        sec.subSections.forEach((sub) => {
          if (sub.heading) parts.push(`<h3>${escapeHtml(sub.heading)}</h3>`);
          if (sub.body) parts.push(textParagraphsToHtml(sub.body));
        });
      }
    });
  }
  if (blog.conclusion) {
    parts.push(`<h2>Conclusion</h2>`);
    parts.push(textParagraphsToHtml(blog.conclusion));
  }
  return parts.join('\n');
};

export const htmlToBlogStructure = (bodyHtml = '') => {
  const cleanHtml = sanitizeArticleHtml(bodyHtml);
  const plain = stripHtmlText(cleanHtml);
  const wordCount = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
  const readMinutes = Math.max(1, Math.round(wordCount / 200));

  if (typeof DOMParser === 'undefined' || !cleanHtml) {
    return {
      introduction: plain,
      sections: [],
      conclusion: '',
      wordCount,
      readMinutes,
    };
  }

  const doc = new DOMParser().parseFromString(cleanHtml, 'text/html');
  const introParts = [];
  const sections = [];
  let currentSection = null;
  let currentSub = null;
  let conclusionParts = [];
  let inConclusion = false;

  const pushText = (text) => {
    const t = String(text || '').trim();
    if (!t) return;
    if (inConclusion) {
      conclusionParts.push(t);
    } else if (currentSub) {
      currentSub.body = currentSub.body ? `${currentSub.body}\n\n${t}` : t;
    } else if (currentSection) {
      currentSection.body = currentSection.body ? `${currentSection.body}\n\n${t}` : t;
    } else {
      introParts.push(t);
    }
  };

  Array.from(doc.body.children).forEach((el) => {
    const tag = el.tagName.toUpperCase();
    if (tag === 'H1' || tag === 'H2') {
      const heading = el.textContent.trim();
      if (!heading) return;
      if (/^conclusion$/i.test(heading)) {
        inConclusion = true;
        currentSection = null;
        currentSub = null;
        return;
      }
      inConclusion = false;
      currentSub = null;
      currentSection = {
        heading,
        body: '',
        subSections: [],
        bulletPoints: [],
        quote: '',
        image: '',
        imageAlt: '',
        imageCaption: '',
        table: { title: '', headers: [], rows: [] },
      };
      sections.push(currentSection);
      return;
    }

    if (tag === 'H3' && currentSection && !inConclusion) {
      currentSub = { heading: el.textContent.trim(), body: '' };
      currentSection.subSections.push(currentSub);
      return;
    }

    if (tag === 'UL' || tag === 'OL') {
      const items = Array.from(el.querySelectorAll('li'))
        .map((li) => li.textContent.trim())
        .filter(Boolean);
      if (currentSection && !inConclusion && items.length > 0) {
        currentSection.bulletPoints.push(...items);
      } else if (items.length > 0) {
        pushText(items.join('\n'));
      }
      return;
    }

    if (tag === 'BLOCKQUOTE') {
      const q = el.textContent.trim();
      if (currentSection && !inConclusion && !currentSection.quote) {
        currentSection.quote = q;
      } else {
        pushText(q);
      }
      return;
    }

    if (tag === 'TABLE' && currentSection && !inConclusion) {
      const rows = Array.from(el.querySelectorAll('tr')).map((tr) =>
        Array.from(tr.querySelectorAll('th, td')).map((cell) => cell.textContent.trim())
      );
      if (rows.length >= 2) {
        currentSection.table = { title: '', headers: rows[0], rows: rows.slice(1) };
      }
      return;
    }

    const img = tag === 'IMG' ? el : el.querySelector('img');
    if (img && currentSection && !inConclusion && !currentSection.image) {
      currentSection.image = img.getAttribute('src') || '';
      currentSection.imageAlt = img.getAttribute('alt') || '';
    }

    pushText(el.textContent);
  });

  if (introParts.length === 0 && sections.length === 0 && plain) {
    introParts.push(plain);
  }

  return {
    introduction: introParts.join('\n\n'),
    sections,
    conclusion: conclusionParts.join('\n\n'),
    wordCount,
    readMinutes,
  };
};

export const splitBodyHtmlForRender = (bodyHtml = '') => {
  const cleanHtml = sanitizeArticleHtml(bodyHtml);
  if (typeof DOMParser === 'undefined' || !cleanHtml) {
    return { mainHtml: cleanHtml, conclusionHtml: '', tocSections: [] };
  }
  const doc = new DOMParser().parseFromString(cleanHtml, 'text/html');
  const mainNodes = [];
  const conclusionNodes = [];
  const tocSections = [];
  let inConclusion = false;
  let secIdx = 0;
  let currentToc = null;
  let subIdx = 0;

  Array.from(doc.body.childNodes).forEach((node) => {
    if (node.nodeType === 1) {
      const tag = node.tagName.toUpperCase();
      if (tag === 'H2') {
        const text = node.textContent.trim();
        if (/^conclusion$/i.test(text)) {
          inConclusion = true;
          return;
        }
        inConclusion = false;
        const id = `blog-doc-sec-${secIdx}`;
        node.setAttribute('id', id);
        currentToc = { id, index: secIdx, heading: text, subSections: [] };
        tocSections.push(currentToc);
        secIdx += 1;
        subIdx = 0;
      } else if (tag === 'H3' && currentToc && !inConclusion) {
        const id = `${currentToc.id}-sub-${subIdx}`;
        node.setAttribute('id', id);
        currentToc.subSections.push({ id, heading: node.textContent.trim() });
        subIdx += 1;
      }
    }

    if (inConclusion) {
      if (node.nodeType === 1) conclusionNodes.push(node.outerHTML);
      else if (node.textContent?.trim()) conclusionNodes.push(`<p>${escapeHtml(node.textContent.trim())}</p>`);
    } else {
      if (node.nodeType === 1) mainNodes.push(node.outerHTML);
      else if (node.textContent?.trim()) mainNodes.push(`<p>${escapeHtml(node.textContent.trim())}</p>`);
    }
  });

  return {
    mainHtml: mainNodes.join('\n'),
    conclusionHtml: conclusionNodes.join('\n'),
    tocSections,
  };
};

export const extractAutoKeywords = (title = '', bodyHtml = '', existingBlogs = []) => {
  const combined = `${title} ${stripHtmlText(bodyHtml)}`.toLowerCase();
  const pool = new Set();

  (existingBlogs || []).forEach((b) => {
    if (Array.isArray(b?.tags)) {
      b.tags.forEach((t) => {
        const clean = String(t || '').trim();
        if (clean) pool.add(clean);
      });
    }
  });

  const defaults = [
    'AI Automation',
    'AI Agents',
    'Workflow Automation',
    'n8n',
    'Web Engineering',
    'SEO',
    'Digital Marketing',
    'Lead Generation',
    'Chatbots',
    'Video Funnels',
    'CRM Automation',
    'Conversion Rate',
    'Content Strategy',
    'Growth Systems',
  ];
  defaults.forEach((d) => pool.add(d));

  const matched = [];
  pool.forEach((kw) => {
    if (combined.includes(kw.toLowerCase())) {
      matched.push(kw);
    }
  });

  if (matched.length >= 3) return matched.slice(0, 6);

  // Fallback: pick top title words
  const stop = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'into', 'how', 'why', 'what',
    'best', 'guide', '2025', '2026', 'tips', 'more', 'less', 'when', 'where', 'have', 'will',
  ]);
  const titleWords = String(title || '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stop.has(w.toLowerCase()))
    .map((w) => w[0].toUpperCase() + w.slice(1));

  return Array.from(new Set([...matched, ...titleWords])).slice(0, 6);
};

export const markdownToHtml = (md = '') => {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  lines.forEach((raw) => {
    const line = raw.trim();
    if (!line) {
      closeList();
      return;
    }
    if (line.startsWith('### ')) {
      closeList();
      out.push(`<h3>${escapeHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      closeList();
      out.push(`<h2>${escapeHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      closeList();
      out.push(`<h2>${escapeHtml(line.slice(2))}</h2>`);
    } else if (/^[-*•]\s+/.test(line)) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${escapeHtml(line.replace(/^[-*•]\s+/, ''))}</li>`);
    } else if (line.startsWith('> ')) {
      closeList();
      out.push(`<blockquote>${escapeHtml(line.slice(2))}</blockquote>`);
    } else {
      closeList();
      out.push(`<p>${escapeHtml(line)}</p>`);
    }
  });
  closeList();
  return out.join('\n');
};

export const parseImportedFileToArticle = async (file) => {
  if (!file) return null;
  const name = String(file.name || '').toLowerCase();

  if (name.endsWith('.html') || name.endsWith('.htm')) {
    const text = await file.text();
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const h1 = doc.querySelector('h1')?.textContent?.trim() || '';
    const titleTag = doc.querySelector('title')?.textContent?.trim() || '';
    const title = h1 || titleTag || file.name.replace(/\.(html|htm)$/i, '');
    if (h1) doc.querySelector('h1')?.remove();
    const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
    const ogImg = doc.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
    const bodyHtml = sanitizeArticleHtml(doc.body.innerHTML);
    return { title, excerpt: metaDesc, coverImage: ogImg, bodyHtml };
  }

  if (name.endsWith('.pdf')) {
    const buf = await file.arrayBuffer();
    const raw = new TextDecoder('latin1').decode(buf);
    const chunks = [];
    const regex = /\(([^()]{3,400})\)\s*Tj/g;
    let m;
    while ((m = regex.exec(raw)) !== null) {
      const cleaned = m[1].replace(/\\([()\\])/g, '$1').replace(/\s+/g, ' ').trim();
      if (cleaned && /[a-zA-Z]{2,}/.test(cleaned)) chunks.push(cleaned);
    }
    const text = chunks.join(' ');
    const title = file.name.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ');
    const bodyHtml = text
      ? `<p>${escapeHtml(text)}</p>`
      : '<p>Imported PDF file. Paste or edit the article text below.</p>';
    return { title, excerpt: text.slice(0, 160), bodyHtml };
  }

  // .md or .txt
  const text = await file.text();
  const firstHeading = text.match(/^#\s+(.+)$/m)?.[1]?.trim() || '';
  const bodyMd = firstHeading ? text.replace(/^#\s+.+\n?/, '') : text;
  const title = firstHeading || file.name.replace(/\.(md|txt)$/i, '').replace(/[-_]+/g, ' ');
  return { title, excerpt: '', bodyHtml: markdownToHtml(bodyMd) };
};
