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
          `<figure><img src="${escapeHtml(sec.image)}" alt="${escapeHtml(sec.imageAlt || sec.heading || '')}" />${sec.imageCaption ? `<figcaption>${escapeHtml(sec.imageCaption)}</figcaption>` : ''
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
  const normalizeWrapperAndBoldHeadings = (rootDoc) => {
    let unwrapped = true;
    while (unwrapped) {
      unwrapped = false;
      Array.from(rootDoc.body.children).forEach((child) => {
        const t = child.tagName.toUpperCase();
        if ((t === 'DIV' || t === 'SECTION' || t === 'ARTICLE') && child.children.length > 0) {
          const frag = rootDoc.createDocumentFragment();
          while (child.firstChild) frag.appendChild(child.firstChild);
          child.replaceWith(frag);
          unwrapped = true;
        }
      });
    }
    Array.from(rootDoc.body.children).forEach((child) => {
      if (child.tagName.toUpperCase() === 'P' && child.children.length === 1) {
        const only = child.children[0];
        const oTag = only.tagName.toUpperCase();
        if ((oTag === 'STRONG' || oTag === 'B') && child.textContent.trim() === only.textContent.trim()) {
          const txt = only.textContent.trim();
          if (txt.length >= 6 && txt.length <= 90 && !txt.endsWith('.')) {
            const h2 = rootDoc.createElement('h2');
            h2.textContent = txt;
            child.replaceWith(h2);
          }
        }
      }
    });
  };
  normalizeWrapperAndBoldHeadings(doc);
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

  // Flatten single/nested <div>/<section>/<article> wrappers & promote standalone bold lines to <h2>
  let unwrapped = true;
  while (unwrapped) {
    unwrapped = false;
    Array.from(doc.body.children).forEach((child) => {
      const t = child.tagName.toUpperCase();
      if ((t === 'DIV' || t === 'SECTION' || t === 'ARTICLE') && child.children.length > 0) {
        const frag = doc.createDocumentFragment();
        while (child.firstChild) frag.appendChild(child.firstChild);
        child.replaceWith(frag);
        unwrapped = true;
      }
    });
  }
  Array.from(doc.body.children).forEach((child) => {
    if (child.tagName.toUpperCase() === 'P' && child.children.length === 1) {
      const only = child.children[0];
      const oTag = only.tagName.toUpperCase();
      if ((oTag === 'STRONG' || oTag === 'B') && child.textContent.trim() === only.textContent.trim()) {
        const txt = only.textContent.trim();
        if (txt.length >= 6 && txt.length <= 90 && !txt.endsWith('.')) {
          const h2 = doc.createElement('h2');
          h2.textContent = txt;
          child.replaceWith(h2);
        }
      }
    }
  });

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
      if (tag === 'H1' || tag === 'H2') {
        const text = node.textContent.trim();
        if (/^conclusion$/i.test(text)) {
          inConclusion = true;
          return;
        }
        inConclusion = false;
        if (text) {
          const id = `blog-doc-sec-${secIdx}`;
          node.setAttribute('id', id);
          currentToc = { id, index: secIdx, heading: text, subSections: [] };
          tocSections.push(currentToc);
          secIdx += 1;
          subIdx = 0;
        }
      } else if (tag === 'H3' && !inConclusion) {
        const text = node.textContent.trim();
        if (text) {
          if (currentToc) {
            const id = `${currentToc.id}-sub-${subIdx}`;
            node.setAttribute('id', id);
            currentToc.subSections.push({ id, heading: text });
            subIdx += 1;
          } else {
            const id = `blog-doc-sec-${secIdx}`;
            node.setAttribute('id', id);
            currentToc = { id, index: secIdx, heading: text, subSections: [] };
            tocSections.push(currentToc);
            secIdx += 1;
            subIdx = 0;
          }
        }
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

const inlineMdToHtml = (text = '') => {
  let out = escapeHtml(text);
  // Markdown links: [label](url)
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const safeUrl = url.replace(/"/g, '&quot;');
    return `<a href="${safeUrl}">${label}</a>`;
  });
  // Bold **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
};

export const markdownToHtml = (md = '') => {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inUl = false;
  let inOl = false;
  let tableRows = [];

  const closeLists = () => {
    if (inUl) {
      out.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      out.push('</ol>');
      inOl = false;
    }
  };

  const flushTable = () => {
    if (tableRows.length === 0) return;
    const header = tableRows[0];
    const body = tableRows.slice(1);
    const thead = `<thead><tr>${header.map((c) => `<th>${inlineMdToHtml(c)}</th>`).join('')}</tr></thead>`;
    const tbody = body.length
      ? `<tbody>${body
        .map((r) => `<tr>${r.map((c) => `<td>${inlineMdToHtml(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`
      : '';
    out.push(`<table>${thead}${tbody}</table>`);
    tableRows = [];
  };

  const hasExplicitMainSections = lines.some((l) =>
    /^(?:#{1,2}\s+\S|(?:Main\s+Section|Section)\s+\d+\s*[:.-]\s*\S)/i.test(l.trim())
  );

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    const prevEmpty = idx === 0 || !lines[idx - 1].trim();
    const nextEmpty = idx === lines.length - 1 || !lines[idx + 1].trim();

    if (!line) {
      closeLists();
      flushTable();
      return;
    }

    // Markdown pipe table row OR Tab-separated table row (from ChatGPT rich copy)
    if (line.startsWith('|') && line.includes('|', 1)) {
      closeLists();
      const cells = line
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) {
        return;
      }
      tableRows.push(cells);
      return;
    }
    if (raw.includes('\t')) {
      const cells = raw.split('\t').map((c) => c.trim()).filter((_, i, arr) => i < arr.length);
      if (cells.filter(Boolean).length >= 2) {
        closeLists();
        tableRows.push(cells);
        return;
      }
    }
    flushTable();

    // Plain-text "Main Section 1: ..." / "Section 1: ..." / "Conclusion"
    const mainSecMatch = line.match(/^(?:Main\s+Section|Section)\s+\d+\s*[:.-]\s*(.+)$/i);
    if (mainSecMatch) {
      closeLists();
      out.push(`<h2>${inlineMdToHtml(mainSecMatch[1].trim())}</h2>`);
      return;
    }
    if (/^Conclusion\s*:?$/i.test(line)) {
      closeLists();
      out.push('<h2>Conclusion</h2>');
      return;
    }

    // Plain-text subsection "2.1 Lead Capture and Data Collection"
    if (/^\d+\.\d+(?:\.\d+)?\s+\S/.test(line) && line.length <= 95 && !/[.?!]$/.test(line)) {
      closeLists();
      out.push(`<h3>${inlineMdToHtml(line)}</h3>`);
      return;
    }

    // Plain-text standalone numbered heading "1. Better Lead Quality" (surrounded by blank lines)
    if (/^\d+\.\s+\S/.test(line) && prevEmpty && nextEmpty && line.length <= 80 && !/[.?!:]$/.test(line)) {
      closeLists();
      out.push(`<h3>${inlineMdToHtml(line)}</h3>`);
      return;
    }

    if (line.startsWith('#### ')) {
      closeLists();
      out.push(`<h4>${inlineMdToHtml(line.slice(5))}</h4>`);
    } else if (line.startsWith('### ')) {
      closeLists();
      out.push(`<h3>${inlineMdToHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      closeLists();
      out.push(`<h2>${inlineMdToHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      closeLists();
      out.push(`<h2>${inlineMdToHtml(line.slice(2))}</h2>`);
    } else if (/^[-*•]\s+/.test(line)) {
      if (inOl) {
        out.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        out.push('<ul>');
        inUl = true;
      }
      out.push(`<li>${inlineMdToHtml(line.replace(/^[-*•]\s+/, ''))}</li>`);
    } else if (/^\d+\.\s+/.test(line)) {
      if (inUl) {
        out.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        out.push('<ol>');
        inOl = true;
      }
      out.push(`<li>${inlineMdToHtml(line.replace(/^\d+\.\s+/, ''))}</li>`);
    } else if (line.startsWith('> ')) {
      closeLists();
      out.push(`<blockquote>${inlineMdToHtml(line.slice(2))}</blockquote>`);
    } else if (
      prevEmpty &&
      nextEmpty &&
      line.length >= 6 &&
      line.length <= 75 &&
      line.split(/\s+/).length >= 2 &&
      !/[.?!:,]$/.test(line) &&
      !/^[a-z]/.test(line)
    ) {
      closeLists();
      const tag = hasExplicitMainSections ? 'h3' : 'h2';
      out.push(`<${tag}>${inlineMdToHtml(line)}</${tag}>`);
    } else {
      closeLists();
      out.push(`<p>${inlineMdToHtml(line)}</p>`);
    }
  });
  closeLists();
  flushTable();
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


export const GPT_BLOG_FORMAT_PROMPT = `Write a complete, in-depth, SEO-optimized blog post (1,200–1,600 words) for Avinash Gour (Founder & CEO, Infotive Solutions) on [TOPIC] using this EXACT format so every field and Table of Contents section auto-fills cleanly:

Title: [Compelling H1 Blog Title, 50-65 chars]
Category: [AI & Automation | AI Systems | Web Engineering | Digital Marketing | Video Funnels | SEO & Growth]
Summary: [1-2 line summary for /blog card, 130-155 chars]
Cover Alt: [Descriptive alt text for the cover image]
Keywords: [4-6 comma-separated keywords]
Meta Title: [50-60 chars Google headline]
Meta Description: [150-160 chars Google snippet]
Meta Keywords: [keyword 1, keyword 2, keyword 3, keyword 4]
Slug: [short-url-slug]
CTA Heading: [e.g. Ready to automate your business workflows?]
CTA Text: [1-2 sentences inviting the reader to book a call with Avinash Gour & Infotive Solutions]
CTA Button Label: [e.g. Book a Strategy Call]
CTA Button Link: /contact

Article Body:
[Opening paragraph 80-120 words introducing the problem and solution.]

## [Main Section 1: Why This Matters Now]
[Detailed paragraph...]

## [Main Section 2: Core Architecture & How It Works]
### [Sub-section 2.1]
- [Bullet point 1]
- [Bullet point 2]
- [Bullet point 3]

## [Main Section 3: Step-by-Step Implementation Workflow]
1. [Step 1]
2. [Step 2]
3. [Step 3]

## [Main Section 4: Comparison — Manual vs Automated]
| Stage | Before | After AI Automation |
|---|---|---|
| Speed | 4 hours | Under 15 seconds |
| Accuracy | Manual errors | 100% synced |

## [Main Section 5: Common Mistakes & Best Practices]
- [Key takeaway / best practice 1]
- [Key takeaway / best practice 2]

## Conclusion
[Strong closing band paragraph summarizing the takeaway.]

FAQs:
Q: [Question 1?]
A: [Clear, direct answer 1.]
Q: [Question 2?]
A: [Clear, direct answer 2.]
Q: [Question 3?]
A: [Clear, direct answer 3.]
Q: [Question 4?]
A: [Clear, direct answer 4.]`;

export const extractFaqsFromHtmlDoc = (doc) => {
  if (!doc?.body) return [];
  const faqs = [];
  const headings = Array.from(doc.body.querySelectorAll('h2, h3'));
  const faqHeader = headings.find((h) =>
    /^(?:faqs?|frequently asked questions)/i.test(h.textContent.trim())
  );
  if (!faqHeader) return faqs;

  const toRemove = [faqHeader];
  let node = faqHeader.nextElementSibling;
  let currentQ = '';
  while (node) {
    const tag = node.tagName.toUpperCase();
    if (tag === 'H2') break;
    toRemove.push(node);
    const txt = node.textContent.trim();
    if (tag === 'H3' || tag === 'H4') {
      currentQ = txt;
    } else if (tag === 'P' || tag === 'DIV') {
      if (/^Q\d*[:.]/i.test(txt)) {
        const lines = txt.split('\n');
        const qLine = lines[0].replace(/^Q\d*[:.]\s*/i, '').trim();
        const aRest = lines.slice(1).join(' ').replace(/^A\d*[:.]\s*/i, '').trim();
        if (qLine && aRest) {
          faqs.push({ q: qLine, a: aRest });
          currentQ = '';
        } else {
          currentQ = qLine;
        }
      } else if (/^A\d*[:.]/i.test(txt) && currentQ) {
        faqs.push({ q: currentQ, a: txt.replace(/^A\d*[:.]\s*/i, '').trim() });
        currentQ = '';
      } else if (currentQ && txt) {
        faqs.push({ q: currentQ, a: txt });
        currentQ = '';
      }
    }
    node = node.nextElementSibling;
  }

  if (faqs.length > 0) {
    toRemove.forEach((el) => el.remove());
  }
  return faqs;
};

export const parseDocumentBlogPaste = (rawText = '') => {
  const raw = String(rawText || '').replace(/\r\n/g, '\n').trim();
  if (!raw) return null;

  const result = {
    title: '',
    category: '',
    summary: '',
    coverImage: '',
    coverAlt: '',
    keywords: '',
    seoTitle: '',
    seoDescription: '',
    metaKeywords: '',
    canonicalUrl: '',
    slug: '',
    readTime: '',
    ctaHeading: '',
    ctaText: '',
    ctaButtonLabel: '',
    ctaButtonUrl: '',
    customSchemaJson: '',
    faqs: [],
    bodyHtml: '',
  };

  // Extract fenced JSON-LD block if present
  let working = raw.replace(/```json\s*([\s\S]*?)```/gi, (_, jsonBlock) => {
    const trimmed = jsonBlock.trim();
    try {
      JSON.parse(trimmed);
      if (!result.customSchemaJson) result.customSchemaJson = trimmed;
      return '';
    } catch {
      return _;
    }
  });

  // Extract FAQs section (handles FAQs:, **FAQs:**, ## **FAQs**, ## Frequently Asked Questions, Q:/A:, Q1:/A1:, Question:/Answer:, ### Q?, 1. **Q?**)
  const faqMatch = working.match(
    /(?:^|\n)\s*(?:#{1,4}\s*)?(?:\*{1,2})?(?:FAQs?|Frequently Asked Questions)(?:\s*\([^)]*\))?(?:\*{1,2})?\s*:?\s*(?:\*{1,2})?\s*\n([\s\S]*?)(?=\n\s*(?:Schema|JSON-LD)\s*:|$)/i
  );
  if (faqMatch) {
    const faqBlock = faqMatch[1].replace(/\n\s*---+\s*(?:\n|$)/g, '\n').trim();
    working = working.slice(0, faqMatch.index).trim() + '\n' + working.slice(faqMatch.index + faqMatch[0].length);

    // Pattern 1: Q:/Q1:/Question: + A:/A1:/Answer:
    const qaChunks = faqBlock
      .split(/(?=(?:^|\n)\s*(?:[-*•]\s*)?(?:\*{0,2}(?:Q(?:uestion)?\s*\d*)\s*[:.]\*{0,2}))/i)
      .filter((c) => c.trim());

    qaChunks.forEach((chunk) => {
      const qm = chunk.match(
        /^\s*(?:[-*•]\s*)?\*{0,2}(?:Q(?:uestion)?\s*\d*)\s*[:.]\*{0,2}\s*(.+?)(?:\n|$)/i
      );
      const am = chunk.match(
        /(?:^|\n)\s*(?:[-*•]\s*)?\*{0,2}(?:A(?:nswer)?\s*\d*)\s*[:.]\*{0,2}\s*([\s\S]+)/i
      );
      if (qm && am) {
        const q = qm[1].replace(/\*\*/g, '').trim();
        const a = am[1].replace(/\*\*/g, '').replace(/\n\s*---+\s*$/g, '').trim();
        if (q && a) result.faqs.push({ q, a });
      }
    });

    // Pattern 2 fallback: ### Question? \n Answer OR 1. **Question?** \n Answer
    if (result.faqs.length === 0) {
      const altChunks = faqBlock
        .split(/(?=(?:^|\n)\s*(?:#{3,4}\s+|\d+[.)]\s+|\*\*[^*\n]+\?\*\*))/)
        .filter((c) => c.trim());
      altChunks.forEach((chunk) => {
        const lines = chunk.trim().split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.length >= 2) {
          const q = lines[0]
            .replace(/^#{3,4}\s+/, '')
            .replace(/^\d+[.)]\s+/, '')
            .replace(/\*\*/g, '')
            .trim();
          const a = lines
            .slice(1)
            .join(' ')
            .replace(/^\*{0,2}A(?:nswer)?\s*\d*[:.]\*{0,2}\s*/i, '')
            .replace(/\*\*/g, '')
            .trim();
          if (q && a) result.faqs.push({ q, a });
        }
      });
    }
  }

  // Extract Schema: { ... } if not fenced
  const schemaLabelMatch = working.match(/(?:^|\n)\s*(?:\*{0,2})(?:Schema(?:\s*\(JSON-LD\))?|JSON-LD)(?:\*{0,2})\s*:\s*(\{[\s\S]*\}|\[[\s\S]*\])\s*$/i);
  if (schemaLabelMatch) {
    try {
      JSON.parse(schemaLabelMatch[1].trim());
      result.customSchemaJson = schemaLabelMatch[1].trim();
      working = working.slice(0, schemaLabelMatch.index).trim();
    } catch {
      // ignore
    }
  }

  // Parse top-level Label: Value lines before Article Body
  const lines = working.split('\n');
  const bodyLines = [];
  let inBody = false;

  const labelMap = {
    title: 'title',
    'blog title': 'title',
    category: 'category',
    summary: 'summary',
    excerpt: 'summary',
    'short summary': 'summary',
    'cover image': 'coverImage',
    'cover url': 'coverImage',
    'cover alt': 'coverAlt',
    'alt text': 'coverAlt',
    'image alt': 'coverAlt',
    keywords: 'keywords',
    tags: 'keywords',
    'meta title': 'seoTitle',
    'seo title': 'seoTitle',
    'meta description': 'seoDescription',
    'seo description': 'seoDescription',
    'meta keywords': 'metaKeywords',
    'canonical url': 'canonicalUrl',
    slug: 'slug',
    'web address': 'slug',
    'reading time': 'readTime',
    'read time': 'readTime',
    'cta heading': 'ctaHeading',
    'cta text': 'ctaText',
    'supporting line': 'ctaText',
    'cta button label': 'ctaButtonLabel',
    'button label': 'ctaButtonLabel',
    'cta button link': 'ctaButtonUrl',
    'button link': 'ctaButtonUrl',
  };

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i];
    // Normalize "- **Title:** val", "**Title:** val", "**Title**: val", "### Title: val"
    const cleanLine = rawLine
      .trim()
      .replace(/^[-*•]\s+/, '')
      .replace(/^#{1,4}\s+/, '')
      .replace(/^\*\*([^:*]+):\*\*\s*/, '$1: ')
      .replace(/^\*\*([^:*]+)\*\*\s*:\s*/, '$1: ')
      .trim();

    if (!inBody) {
      // Skip horizontal rules before body
      if (/^[-*_]{3,}$/.test(cleanLine)) continue;

      const bodyHeaderMatch = cleanLine.match(
        /^(?:Article Body|Body|Content)\s*:\s*(.*)$/i
      );
      if (bodyHeaderMatch || /^(?:Article Body|Body|Content)$/i.test(cleanLine)) {
        inBody = true;
        if (bodyHeaderMatch && bodyHeaderMatch[1]?.trim()) {
          bodyLines.push(bodyHeaderMatch[1].trim());
        }
        continue;
      }

      const m = cleanLine.match(/^([A-Za-z][A-Za-z\s()/]{1,28})\s*:\s*(.*)$/);
      if (m) {
        const key = m[1].trim().toLowerCase();
        const mapped = labelMap[key];
        if (mapped) {
          result[mapped] = m[2].replace(/^["'`]|["'`]$/g, '').trim();
          continue;
        }
      }
      // Single-line # Title before body
      if (!result.title && /^#\s+(.+)$/.test(rawLine.trim())) {
        result.title = rawLine.trim().replace(/^#\s+/, '').trim();
        inBody = true;
        continue;
      }
    }

    if (inBody && /^[-*_]{3,}$/.test(rawLine.trim())) {
      // Skip markdown --- dividers so they don't render as <p>---</p>
      continue;
    }

    if (cleanLine || inBody) {
      inBody = true;
      bodyLines.push(rawLine);
    }
  }

  const bodyMd = bodyLines.join('\n').trim();
  result.bodyHtml = bodyMd ? markdownToHtml(bodyMd) : '';
  return result;
};
