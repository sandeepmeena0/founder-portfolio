import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  ChevronDown,
  ChevronRight,
  Code,
  FileUp,
  GripVertical,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Plus,
  Redo2,
  RemoveFormatting,
  Smile,
  Sparkles,
  Strikethrough,
  Subscript,
  Superscript,
  Table as TableIcon,
  Trash2,
  Underline,
  Undo2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { BlogDetailTemplate } from '../pages/BlogPages';
import {
  GPT_BLOG_FORMAT_PROMPT,
  extractFaqsFromHtmlDoc,
  markdownToHtml,
  parseDocumentBlogPaste,
  parseImportedFileToArticle,
  sanitizeArticleHtml,
  stripHtmlText,
} from '../utils/blogHtml';

const CATEGORIES = [
  'AI & Automation',
  'AI Systems',
  'Web Engineering',
  'Digital Marketing',
  'Video Funnels',
  'SEO & Growth',
];

const formatIsoToDisplay = (isoDate = '') => {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const displayToIsoDate = (label = '') => {
  if (!label) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) return label;
  const d = new Date(label);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

export const AdminBlogDocumentEditor = ({
  editingId,
  form,
  setForm,
  previewBlog,
  saving,
  blogs = [],
  coverPresets = [],
  onSubmit,
  onCancel,
  onNotify,
  slugify,
}) => {
  const [editorMode, setEditorMode] = useState('write'); // 'write' | 'preview'
  const [publishingOpen, setPublishingOpen] = useState(false);
  const [ctaOpen, setCtaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [showSmartPaste, setShowSmartPaste] = useState(false);
  const [pasteInput, setPasteInput] = useState('');
  const [insertModal, setInsertModal] = useState(null); // null | 'image' | 'link' | 'table' | 'emoji'
  const [insertData, setInsertData] = useState({
    url: '',
    alt: '',
    label: '',
    rows: 3,
    cols: 3,
  });

  const bodyRef = useRef(null);
  const savedRangeRef = useRef(null);
  const fileImportRef = useRef(null);
  const coverUploadRef = useRef(null);
  const bodyImgUploadRef = useRef(null);
  const lastSyncedHtmlRef = useRef('');

  useEffect(() => {
    const el = bodyRef.current;
    if (!el || editorMode !== 'write') return;
    const incoming = form.bodyHtml || '';
    if (incoming !== lastSyncedHtmlRef.current && el.innerHTML !== incoming) {
      el.innerHTML = incoming;
      lastSyncedHtmlRef.current = incoming;
    }
  }, [form.bodyHtml, editorMode]);

  // Lock background page scroll while Smart Paste modal is open
  useEffect(() => {
    if (!showSmartPaste || typeof document === 'undefined') return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [showSmartPaste]);

  const syncFromEditorDom = () => {
    if (!bodyRef.current) return;
    const html = bodyRef.current.innerHTML;
    lastSyncedHtmlRef.current = html;
    setForm((prev) => ({ ...prev, bodyHtml: html }));
  };

  const execCmd = (cmd, value = null) => {
    if (!bodyRef.current) return;
    bodyRef.current.focus();
    document.execCommand(cmd, false, value);
    syncFromEditorDom();
  };

  const handleStyleSelect = (tag) => {
    if (!tag) return;
    execCmd('formatBlock', tag);
  };

  const handleFillExample = () => {
    const sampleTitle = 'How AI Agents & n8n Workflows Automate 80% of Lead Follow-Ups in 2026';
    const sampleHtml = [
      '<p>Most service businesses lose 40% to 60% of inbound inquiries simply because nobody replies within the first five minutes. Combining AI agents with n8n workflow automation solves this permanently without hiring extra sales reps.</p>',
      '<h2>Why Manual Lead Follow-Up Fails</h2>',
      '<p>When leads arrive from website forms, Meta Ads, or WhatsApp, spreadsheets and manual email replies create silent delays. By the time a team member responds, the prospect has already booked with a faster competitor.</p>',
      '<ul><li>Instant 10-second qualification via AI agent</li><li>Automatic CRM sync and lead scoring</li><li>Direct calendar booking for high-intent prospects</li></ul>',
      '<h2>Core Architecture of an AI Lead Pipeline</h2>',
      '<h3>1. Capture &amp; Enrich</h3>',
      '<p>Every submission hits a webhook that enriches company details, detects intent, and routes the lead to the right pipeline.</p>',
      '<table><thead><tr><th>Stage</th><th>Manual Process</th><th>AI + n8n Workflow</th></tr></thead><tbody><tr><td>First Reply</td><td>4–12 hours</td><td>Under 15 seconds</td></tr><tr><td>Qualification</td><td>Phone tag</td><td>Automated Q&amp;A</td></tr><tr><td>CRM Logging</td><td>Copy-paste errors</td><td>100% structured sync</td></tr></tbody></table>',
      '<h2>Conclusion</h2>',
      '<p>Businesses that automate first-response speed and structured qualification convert significantly more pipeline from the same ad spend. Start with one high-volume form and expand step by step.</p>',
    ].join('\n');

    setForm((prev) => ({
      ...prev,
      title: sampleTitle,
      slug: slugify(sampleTitle),
      slugManuallyEdited: false,
      category: 'AI & Automation',
      excerpt:
        'How combining AI agents with n8n workflow automation cuts response time under 15 seconds and doubles qualified sales calls.',
      coverImage: coverPresets[0]?.url || prev.coverImage,
      coverAlt: 'AI workflow automation pipeline diagram connecting CRM and lead capture',
      autoKeywords: true,
      tags: 'AI Automation, AI Agents, n8n, Lead Generation',
      bodyHtml: sampleHtml,
      faqs: [
        {
          q: 'How fast can an AI + n8n lead workflow be deployed?',
          a: 'A core webhook, AI qualification prompt, and CRM/WhatsApp notification pipeline can go live in 3 to 5 days.',
        },
        {
          q: 'Does it replace our human sales team?',
          a: 'No — it handles instant first response, qualification, and scheduling so your closers only spend time on high-intent calls.',
        },
      ],
      seoTitle: 'AI Agents & n8n Lead Automation Guide (2026)',
      seoDescription:
        'Learn how AI agents and n8n workflows automate lead qualification, CRM sync, and follow-ups in under 15 seconds.',
      metaKeywordsText: 'AI Automation\nAI Agents\nn8n Workflows\nLead Generation',
      customSchemaJson: JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: sampleTitle,
          author: { '@type': 'Person', name: 'Avinash Gour' },
        },
        null,
        2
      ),
      ctaHeading: 'Ready to automate your lead follow-ups?',
      ctaText:
        'Book a 15-minute automation audit and see how AI agents + n8n can cut your response time under 15 seconds.',
      ctaButtonLabel: 'Book a Strategy Call',
      ctaButtonUrl: '/contact',
      updatedAtLabel: formatIsoToDisplay(new Date().toISOString().slice(0, 10)),
    }));
    onNotify?.({ type: 'success', text: 'Sample article auto-filled in document format.' });
  };

  const handleApplySmartPaste = () => {
    const raw = pasteInput.trim();
    if (!raw) return;

    if (/<(h1|h2|h3|p|article|section|div|ul|ol|table)\b/i.test(raw)) {
      const doc = new DOMParser().parseFromString(raw, 'text/html');
      const h1 = doc.querySelector('h1')?.textContent?.trim() || '';
      const titleTag = doc.querySelector('title')?.textContent?.trim() || '';
      const schemaScript = doc.querySelector('script[type="application/ld+json"]')?.textContent?.trim() || '';
      if (h1) doc.querySelector('h1')?.remove();
      const extractedFaqs = extractFaqsFromHtmlDoc(doc);
      const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
      const metaKw = doc.querySelector('meta[name="keywords"]')?.getAttribute('content') || '';
      const ogImg = doc.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
      const cleanHtml = sanitizeArticleHtml(doc.body.innerHTML);
      const firstPara = doc.body.querySelector('p')?.textContent?.trim() || '';
      const resolvedTitle = h1 || titleTag;
      const summaryText = metaDesc || firstPara.slice(0, 160);

      setForm((prev) => ({
        ...prev,
        title: resolvedTitle || prev.title,
        slug: prev.slugManuallyEdited ? prev.slug : slugify(resolvedTitle || prev.title),
        author: 'Avinash Gour',
        authorRole: 'Founder & CEO, Infotive Solutions',
        excerpt: summaryText || prev.excerpt,
        coverImage: ogImg || prev.coverImage,
        coverAlt: prev.coverAlt || (resolvedTitle ? `${resolvedTitle} — Avinash Gour | Infotive Solutions` : ''),
        bodyHtml: cleanHtml || prev.bodyHtml,
        faqs: extractedFaqs.length > 0 ? extractedFaqs : prev.faqs,
        seoTitle: prev.seoTitle || (resolvedTitle ? resolvedTitle.slice(0, 60) : ''),
        seoDescription: metaDesc || prev.seoDescription || summaryText.slice(0, 160),
        metaKeywordsText: metaKw
          ? metaKw.split(',').map((k) => k.trim()).filter(Boolean).join('\n')
          : prev.metaKeywordsText,
        customSchemaJson: schemaScript || prev.customSchemaJson,
        updatedAtLabel: prev.updatedAtLabel || formatIsoToDisplay(new Date().toISOString().slice(0, 10)),
      }));
      setShowSmartPaste(false);
      setPasteInput('');
      onNotify?.({
        type: 'success',
        text: `HTML auto-filled${extractedFaqs.length ? ` + ${extractedFaqs.length} FAQ(s)` : ''}.`,
      });
      return;
    }

    const parsed = parseDocumentBlogPaste(raw);
    if (!parsed) return;
    const resolvedTitle = parsed.title || '';
    const plainBody = stripHtmlText(parsed.bodyHtml);
    const resolvedSummary = parsed.summary || plainBody.slice(0, 160);
    const todayDisplay = formatIsoToDisplay(new Date().toISOString().slice(0, 10));
    const computedMin = String(Math.max(1, Math.round((plainBody ? plainBody.split(/\s+/).filter(Boolean).length : 0) / 200)));

    let cleanCtaUrl = (parsed.ctaButtonUrl || '').trim();
    if (cleanCtaUrl && /^https?:\/\//i.test(cleanCtaUrl)) {
      try {
        cleanCtaUrl = new URL(cleanCtaUrl).pathname || '/contact';
      } catch {
        cleanCtaUrl = '/contact';
      }
    }
    if (cleanCtaUrl && !cleanCtaUrl.startsWith('/')) {
      cleanCtaUrl = `/${cleanCtaUrl}`;
    }

    setForm((prev) => ({
      ...prev,
      title: resolvedTitle || prev.title,
      slug: parsed.slug ? slugify(parsed.slug) : resolvedTitle ? slugify(resolvedTitle) : prev.slug,
      slugManuallyEdited: Boolean(parsed.slug),
      category: parsed.category || prev.category,
      author: 'Avinash Gour',
      authorRole: 'Founder & CEO, Infotive Solutions',
      coverImage: parsed.coverImage || prev.coverImage,
      coverAlt:
        parsed.coverAlt ||
        prev.coverAlt ||
        (resolvedTitle ? `${resolvedTitle} — Avinash Gour | Infotive Solutions` : ''),
      excerpt: resolvedSummary || prev.excerpt,
      seoTitle: parsed.seoTitle || prev.seoTitle || (resolvedTitle ? resolvedTitle.slice(0, 60) : ''),
      seoDescription:
        parsed.seoDescription ||
        prev.seoDescription ||
        (resolvedSummary ? resolvedSummary.slice(0, 160) : ''),
      metaKeywordsText:
        parsed.metaKeywords
          ? parsed.metaKeywords.split(',').map((k) => k.trim()).filter(Boolean).join('\n')
          : parsed.keywords
          ? parsed.keywords.split(',').map((k) => k.trim()).filter(Boolean).join('\n')
          : prev.metaKeywordsText,
      canonicalUrl: parsed.canonicalUrl || prev.canonicalUrl,
      ctaHeading: parsed.ctaHeading || prev.ctaHeading,
      ctaText: parsed.ctaText || prev.ctaText,
      ctaButtonLabel: parsed.ctaButtonLabel || prev.ctaButtonLabel,
      ctaButtonUrl: cleanCtaUrl || prev.ctaButtonUrl || (parsed.ctaHeading ? '/contact' : ''),
      customSchemaJson: parsed.customSchemaJson || prev.customSchemaJson,
      publishedAt: prev.publishedAt || todayDisplay,
      updatedAtLabel: prev.updatedAtLabel || todayDisplay,
      tags: parsed.keywords || prev.tags,
      autoKeywords: parsed.keywords ? false : prev.autoKeywords,
      readTimeOverride: parsed.readTime
        ? String(parsed.readTime).replace(/[^0-9]/g, '')
        : prev.readTimeOverride || computedMin,
      bodyHtml: parsed.bodyHtml || prev.bodyHtml,
      faqs: parsed.faqs?.length ? parsed.faqs : prev.faqs,
    }));
    setShowSmartPaste(false);
    setPasteInput('');
    onNotify?.({
      type: 'success',
      text: `Auto-filled cleanly: ${parsed.title ? 'Title, ' : ''}Body${
        parsed.faqs?.length ? `, ${parsed.faqs.length} FAQ(s)` : ''
      }${parsed.seoTitle ? ', SEO Meta' : ''}!`,
    });
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = await parseImportedFileToArticle(file);
      if (!parsed) return;
      setForm((prev) => ({
        ...prev,
        title: parsed.title || prev.title,
        slug: prev.slug || slugify(parsed.title || prev.title),
        excerpt: parsed.excerpt || prev.excerpt,
        coverImage: parsed.coverImage || prev.coverImage,
        bodyHtml: parsed.bodyHtml || prev.bodyHtml,
      }));
      onNotify?.({ type: 'success', text: `Imported "${file.name}" into editor.` });
    } catch {
      onNotify?.({ type: 'error', text: 'Could not parse that file. Try .html, .md, or .txt.' });
    }
  };

  const handleImageFileUpload = (file, target = 'cover') => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      if (target === 'cover') {
        setForm((prev) => ({ ...prev, coverImage: dataUrl }));
      } else {
        setInsertData((d) => ({ ...d, url: dataUrl }));
      }
    };
    reader.readAsDataURL(file);
  };

  const openInsertHelper = (mode) => {
    try {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && bodyRef.current?.contains(sel.anchorNode)) {
        savedRangeRef.current = sel.getRangeAt(0).cloneRange();
        const selectedText = sel.toString().trim();
        if (mode === 'link' && selectedText) {
          setInsertData((d) => ({ ...d, label: selectedText }));
        }
      }
    } catch {
      savedRangeRef.current = null;
    }
    setInsertModal(mode);
  };

  const restoreSavedRange = () => {
    if (!bodyRef.current) return;
    bodyRef.current.focus();
    if (savedRangeRef.current) {
      try {
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current);
      } catch {
        // ignore
      }
    }
  };

  const handleInsertConfirm = () => {
    restoreSavedRange();
    if (insertModal === 'image' && insertData.url.trim()) {
      const safeUrl = insertData.url.trim().replace(/"/g, '&quot;');
      const safeAlt = insertData.alt.trim().replace(/"/g, '&quot;');
      execCmd(
        'insertHTML',
        `<figure><img src="${safeUrl}" alt="${safeAlt}" style="max-width:100%;border-radius:12px;" /></figure><p><br></p>`
      );
    } else if (insertModal === 'link' && insertData.url.trim()) {
      const href = insertData.url.trim();
      const text = insertData.label.trim() || href;
      execCmd(
        'insertHTML',
        `<a href="${href.replace(/"/g, '&quot;')}">${text.replace(/</g, '&lt;')}</a>`
      );
    } else if (insertModal === 'table') {
      const rows = Math.max(2, Math.min(12, Number(insertData.rows) || 3));
      const cols = Math.max(2, Math.min(6, Number(insertData.cols) || 3));
      const ths = Array.from({ length: cols }, (_, c) => `<th>Header ${c + 1}</th>`).join('');
      const tds = Array.from({ length: cols }, () => `<td>Cell</td>`).join('');
      const bodyRows = Array.from({ length: rows - 1 }, () => `<tr>${tds}</tr>`).join('');
      execCmd(
        'insertHTML',
        `<table><thead><tr>${ths}</tr></thead><tbody>${bodyRows}</tbody></table><p><br></p>`
      );
    }
    setInsertModal(null);
    setInsertData({ url: '', alt: '', label: '', rows: 3, cols: 3 });
  };

  const moveFaq = (idx, dir) => {
    setForm((prev) => {
      const list = [...(prev.faqs || [])];
      const target = idx + dir;
      if (target < 0 || target >= list.length) return prev;
      [list[idx], list[target]] = [list[target], list[idx]];
      return { ...prev, faqs: list };
    });
  };

  const wordCount = (() => {
    const t = stripHtmlText(form.bodyHtml || '');
    return t ? t.split(/\s+/).filter(Boolean).length : 0;
  })();
  const autoReadMinutes = Math.max(1, Math.round(wordCount / 200));

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <input
        ref={fileImportRef}
        type="file"
        accept=".html,.htm,.md,.txt,.pdf"
        className="hidden"
        onChange={handleImportFile}
      />
      <input
        ref={coverUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleImageFileUpload(e.target.files?.[0], 'cover');
          e.target.value = '';
        }}
      />
      <input
        ref={bodyImgUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleImageFileUpload(e.target.files?.[0], 'body');
          e.target.value = '';
        }}
      />

      {/* TOP HEADER BAR: New blog | Status | Cancel | Add blog */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          {editingId ? 'Edit blog' : 'New blog'}
        </h2>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-2 flex-1 sm:flex-initial min-w-0">
            <span className="text-xs text-slate-400 shrink-0">Status</span>
            <select
              value={form.status || 'draft'}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              className="w-full sm:w-auto min-w-0 px-3.5 py-2 rounded-full bg-white/[0.04] border border-white/15 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="draft" className="bg-slate-900">
                Draft — not on the website
              </option>
              <option value="published" className="bg-slate-900">
                Published — live on the website
              </option>
              <option value="scheduled" className="bg-slate-900">
                Scheduled — auto-publish later
              </option>
            </select>
          </div>

          {form.status === 'scheduled' && (
            <input
              type="datetime-local"
              value={form.scheduledFor || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, scheduledFor: e.target.value }))}
              className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-violet-400/40 text-xs text-white focus:outline-none"
            />
          )}

          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-full bg-white/[0.04] border border-white/15 hover:bg-white/[0.08] text-xs font-medium text-slate-200 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => onSubmit(form.status)}
            className="px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 cursor-pointer"
          >
            {saving ? 'Saving...' : editingId ? 'Update blog' : 'Add blog'}
          </button>
        </div>
      </div>

      {/* MAIN DOCUMENT CARD */}
      <div className="glass-card rounded-3xl p-4 sm:p-6 border border-white/10 space-y-5">
        {/* Write | Preview Segmented Pill Bar */}
        <div className="rounded-2xl p-1 bg-white/[0.04] border border-white/10 grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setEditorMode('write')}
            className={`py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              editorMode === 'write'
                ? 'bg-white/[0.12] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setEditorMode('preview')}
            className={`py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              editorMode === 'preview'
                ? 'bg-white/[0.12] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Preview
          </button>
        </div>

        {editorMode === 'preview' ? (
          <div className="pt-2">
            <BlogDetailTemplate blog={previewBlog} previewMode />
          </div>
        ) : (
          <div className="space-y-5">
            {/* THE ARTICLE HEADER + IMPORT */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">The article</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  The three parts a drafted document has — its title, its picture and its copy. Everything else sits in the panels underneath, already answered where it can be.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSmartPaste(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 hover:bg-blue-500/20 text-xs font-medium text-blue-300 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Smart Paste
                </button>
                <button
                  type="button"
                  onClick={handleFillExample}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/15 hover:border-blue-400/40 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  Fill Example
                </button>
                <button
                  type="button"
                  onClick={() => fileImportRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/15 hover:border-blue-400/40 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  Import .html / .pdf
                </button>
              </div>
            </div>

            {/* TITLE * */}
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title: val,
                    slug: prev.slugManuallyEdited ? prev.slug : slugify(val),
                  }));
                }}
                placeholder="Enter article title..."
                className="w-full px-4 py-2.5 rounded-full bg-white/[0.03] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* COVER IMAGE + ALT TEXT */}
            <div className="rounded-2xl p-4 sm:p-5 bg-white/[0.02] border border-white/10 space-y-4">
              <div className="text-xs font-semibold text-slate-200">Cover image</div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-white/[0.04] border border-white/15 overflow-hidden flex items-center justify-center shrink-0">
                  {form.coverImage ? (
                    <img
                      src={form.coverImage}
                      alt={form.coverAlt || 'Cover preview'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center px-2">
                      <ImageIcon className="w-5 h-5 text-slate-500 mx-auto mb-1" />
                      <span className="text-[10px] text-slate-500">No image</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 w-full space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => coverUploadRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/15 hover:border-blue-400/40 text-xs font-medium text-slate-200 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload image
                    </button>
                    {coverPresets.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowPresets((p) => !p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-blue-400/40 text-xs text-slate-300 cursor-pointer"
                      >
                        Presets
                      </button>
                    )}
                    {form.coverImage && (
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, coverImage: '' }))}
                        className="text-xs text-rose-300 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {showPresets && coverPresets.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {coverPresets.map((p) => (
                        <button
                          key={p.url}
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, coverImage: p.url }));
                            setShowPresets(false);
                          }}
                          className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 hover:border-blue-400 text-[11px] text-slate-200 cursor-pointer"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <input
                    type="text"
                    value={form.coverImage}
                    onChange={(e) => setForm((prev) => ({ ...prev, coverImage: e.target.value }))}
                    placeholder="/uploads/... or /services/..."
                    className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                  <p className="text-[11px] text-slate-400">
                    Runs directly under the title, and is what social platforms show when the article is shared. 1200×630 is the size that fits both.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Alt text
                </label>
                <input
                  type="text"
                  value={form.coverAlt}
                  onChange={(e) => setForm((prev) => ({ ...prev, coverAlt: e.target.value }))}
                  placeholder="Describe what the photograph shows, for screen readers and search engines."
                  className="w-full px-4 py-2.5 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Describe what the photograph shows, for screen readers and search engines.
                </p>
              </div>
            </div>

            {/* KEYWORDS */}
            <div className="rounded-2xl p-4 sm:p-5 bg-white/[0.02] border border-white/10 space-y-2.5">
              <div className="text-xs font-semibold text-slate-200">Keywords</div>
              <label className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-blue-500/40 cursor-pointer">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-generate keywords
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(form.autoKeywords)}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, autoKeywords: e.target.checked }))
                  }
                  className="w-4 h-4 accent-blue-600 rounded"
                />
              </label>

              {form.autoKeywords ? (
                <div className="px-3.5 py-2 rounded-xl bg-blue-500/10 border border-blue-400/20 text-[11px] text-slate-300">
                  When you save, keywords are picked for you from the ones older articles already use, so every keyword opens a list of related articles.
                </div>
              ) : (
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))}
                  placeholder="AI Automation, Workflow, n8n, SEO (comma-separated)"
                  className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              )}
              <p className="text-[11px] text-slate-400">
                Shown as chips under the summary. Each opens the list of articles sharing that keyword.
              </p>
            </div>

            {/* ARTICLE BODY */}
            <div className="rounded-2xl p-4 sm:p-5 bg-white/[0.02] border border-white/10 space-y-3">
              <div>
                <div className="text-xs font-semibold text-slate-200">Article body</div>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                  Write the article as one document — an opening paragraph, then a Heading 2 for each main section (a Heading 3 for a heading inside one), paragraphs, lists, images and tables in between. A section titled exactly &ldquo;Conclusion&rdquo; prints as the article&apos;s closing band. Heading styles and spacing are the site&apos;s, so every article matches.
                </p>
              </div>

              {/* LABELED TOOLBAR GROUPS */}
              <div className="rounded-2xl px-3 py-2.5 bg-white/[0.03] border border-white/15 flex flex-wrap items-end gap-3 overflow-x-auto">
                {/* STYLES */}
                <div className="flex flex-col gap-1 pr-3 border-r border-white/10">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                    STYLES
                  </span>
                  <select
                    defaultValue="p"
                    onChange={(e) => {
                      handleStyleSelect(e.target.value);
                      e.target.value = 'p';
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/15 text-xs text-white focus:outline-none"
                  >
                    <option value="p" className="bg-slate-900">Paragraph</option>
                    <option value="h1" className="bg-slate-900">Heading 1</option>
                    <option value="h2" className="bg-slate-900">Heading 2 (section)</option>
                    <option value="h3" className="bg-slate-900">Heading 3 (sub-section)</option>
                    <option value="h4" className="bg-slate-900">Heading 4</option>
                    <option value="h5" className="bg-slate-900">Heading 5</option>
                    <option value="h6" className="bg-slate-900">Heading 6</option>
                    <option value="blockquote" className="bg-slate-900">Quote</option>
                  </select>
                </div>

                {/* TEXT DECORATION */}
                <div className="flex flex-col gap-1 pr-3 border-r border-white/10">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                    TEXT DECORATION
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button type="button" onClick={() => execCmd('bold')} title="Bold" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Bold className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('italic')} title="Italic" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Italic className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('underline')} title="Underline" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Underline className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('strikeThrough')} title="Strikethrough" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Strikethrough className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('superscript')} title="Superscript" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Superscript className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('subscript')} title="Subscript" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Subscript className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('removeFormat')} title="Clear formatting" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><RemoveFormatting className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                {/* ALIGNMENT & PARAGRAPH */}
                <div className="flex flex-col gap-1 pr-3 border-r border-white/10">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                    ALIGNMENT &amp; PARAGRAPH
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button type="button" onClick={() => execCmd('justifyLeft')} title="Align Left" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><AlignLeft className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('justifyCenter')} title="Align Center" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><AlignCenter className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('justifyRight')} title="Align Right" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><AlignRight className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('justifyFull')} title="Justify" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><AlignJustify className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('insertUnorderedList')} title="Bullet List" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><List className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('insertOrderedList')} title="Numbered List" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><ListOrdered className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                {/* INSERT */}
                <div className="flex flex-col gap-1 pr-3 border-r border-white/10">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                    INSERT
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button type="button" onClick={() => openInsertHelper('image')} title="Insert Image" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><ImageIcon className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => openInsertHelper('table')} title="Insert Table" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><TableIcon className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('formatBlock', 'pre')} title="Code Block" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Code className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                {/* OBJECTS */}
                <div className="flex flex-col gap-1 pr-3 border-r border-white/10">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                    OBJECTS
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button type="button" onClick={() => openInsertHelper('link')} title="Insert Link (Internal or External)" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Link2 className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => openInsertHelper(insertModal === 'emoji' ? null : 'emoji')} title="Insert Emoji" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Smile className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                {/* REVIEW & TOOLS */}
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                    REVIEW &amp; TOOLS
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button type="button" onClick={() => execCmd('undo')} title="Undo" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Undo2 className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => execCmd('redo')} title="Redo" className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 cursor-pointer"><Redo2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>

              {/* Inline Insert Helper */}
              {insertModal && (
                <div className="rounded-xl p-3 bg-blue-500/10 border border-blue-400/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-blue-200 capitalize">
                      Insert {insertModal}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInsertModal(null)}
                      className="text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  {insertModal === 'image' && (
                    <div className="grid sm:grid-cols-2 gap-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={insertData.url}
                          onChange={(e) => setInsertData((d) => ({ ...d, url: e.target.value }))}
                          placeholder="Image URL (/uploads/... or https://...)"
                          className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => bodyImgUploadRef.current?.click()}
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs text-white cursor-pointer"
                        >
                          Upload
                        </button>
                      </div>
                      <input
                        type="text"
                        value={insertData.alt}
                        onChange={(e) => setInsertData((d) => ({ ...d, alt: e.target.value }))}
                        placeholder="Image ALT text"
                        className="px-3 py-1.5 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                      />
                    </div>
                  )}

                  {insertModal === 'link' && (
                    <div className="space-y-2">
                      <div className="grid sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={insertData.label}
                          onChange={(e) => setInsertData((d) => ({ ...d, label: e.target.value }))}
                          placeholder="Link text (or select text in article first)"
                          className="px-3 py-1.5 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={insertData.url}
                          onChange={(e) => setInsertData((d) => ({ ...d, url: e.target.value }))}
                          placeholder="/blog/... or /contact or https://..."
                          className="px-3 py-1.5 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                        />
                      </div>
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!val) return;
                          const siteMap = {
                            '/contact': 'Book a Strategy Call',
                            '/ai-map': 'Free AI Growth Plan',
                            '/expertise': 'Explore Our Expertise',
                            '/portfolio': 'View Case Studies',
                            '/ai-lab': 'Explore AI Lab Prototypes',
                            '/blog': 'Read More Insights',
                            '/tools/seo-checker': 'Free Website SEO Checker',
                          };
                          const pickedBlog = blogs.find((b) => `/blog/${b.slug}` === val);
                          setInsertData((d) => ({
                            ...d,
                            url: val,
                            label: d.label || pickedBlog?.title || siteMap[val] || val,
                          }));
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-slate-200"
                      >
                        <option value="">Quick-pick an internal page or blog article...</option>
                        <optgroup label="Site Pages">
                          <option value="/contact">/contact — Book a Strategy Call</option>
                          <option value="/ai-map">/ai-map — Free Growth Plan</option>
                          <option value="/expertise">/expertise — Core Expertise &amp; Services</option>
                          <option value="/portfolio">/portfolio — Portfolio &amp; Case Studies</option>
                          <option value="/ai-lab">/ai-lab — AI Lab &amp; Live Prototypes</option>
                          <option value="/tools/seo-checker">/tools/seo-checker — Free SEO Checker</option>
                          <option value="/blog">/blog — All Blogs</option>
                        </optgroup>
                        {blogs.length > 0 && (
                          <optgroup label="Blog Articles">
                            {blogs.slice(0, 25).map((b) => (
                              <option key={b.slug} value={`/blog/${b.slug}`}>
                                /blog/{b.slug} — {b.title}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>
                  )}

                  {insertModal === 'table' && (
                    <div className="flex items-center gap-3">
                      <label className="text-xs text-slate-200 flex items-center gap-1.5">
                        Rows
                        <input
                          type="number"
                          min={2}
                          max={12}
                          value={insertData.rows}
                          onChange={(e) => setInsertData((d) => ({ ...d, rows: e.target.value }))}
                          className="w-16 px-2 py-1 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                        />
                      </label>
                      <label className="text-xs text-slate-200 flex items-center gap-1.5">
                        Columns
                        <input
                          type="number"
                          min={2}
                          max={6}
                          value={insertData.cols}
                          onChange={(e) => setInsertData((d) => ({ ...d, cols: e.target.value }))}
                          className="w-16 px-2 py-1 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-white"
                        />
                      </label>
                    </div>
                  )}

                  {insertModal === 'emoji' && (
                    <div className="flex flex-wrap gap-1.5">
                      {['🚀', '✨', '⚡', '💡', '✅', '📊', '🤖', '🔥', '🎯', '📌', '📈', '💼', '🔗', '📝', '⭐', '👉', '⚠️', '💬'].map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => {
                            execCmd('insertText', em);
                            setInsertModal(null);
                          }}
                          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-base flex items-center justify-center cursor-pointer"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  )}

                  {insertModal !== 'emoji' && (
                    <button
                      type="button"
                      onClick={handleInsertConfirm}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-xs font-semibold text-white cursor-pointer"
                    >
                      Insert into article
                    </button>
                  )}
                </div>
              )}

              {/* DOCUMENT CANVAS */}
              <div className="relative">
                {!stripHtmlText(form.bodyHtml) && (
                  <div className="pointer-events-none absolute top-4 left-4 right-4 text-xs sm:text-sm text-slate-500">
                    Start writing the article — select text to format it, or use the toolbar above to insert a heading, list, image or table.
                  </div>
                )}
                <div
                  ref={bodyRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={syncFromEditorDom}
                  onBlur={syncFromEditorDom}
                  onPaste={(e) => {
                    const plain = e.clipboardData?.getData('text/plain') || '';
                    const htmlClip = e.clipboardData?.getData('text/html') || '';
                    const looksStructuredPlain =
                      plain &&
                      !htmlClip &&
                      (/(?:^|\n)\s*(?:#{1,4}\s+\S|(?:Main\s+Section|Section)\s+\d+\s*[:.-]\s*\S|Conclusion\s*:?$)/im.test(plain) ||
                        plain.includes('\t'));
                    if (looksStructuredPlain) {
                      e.preventDefault();
                      const formatted = markdownToHtml(plain);
                      document.execCommand('insertHTML', false, formatted);
                      syncFromEditorDom();
                    }
                  }}
                  className="blog-doc-editor min-h-[280px] max-h-[620px] overflow-y-auto rounded-2xl bg-white/[0.02] border border-white/15 p-4 text-sm text-slate-100 leading-relaxed focus:outline-none focus:border-blue-500 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-white [&_h1]:mt-5 [&_h1]:mb-2.5 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mt-5 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-blue-200 [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h4]:text-sm [&_h4]:font-semibold [&_h4]:text-slate-100 [&_h4]:mt-3 [&_h4]:mb-1 [&_h5]:text-xs [&_h5]:font-semibold [&_h5]:uppercase [&_h5]:tracking-wider [&_h5]:text-slate-300 [&_h5]:mt-3 [&_h6]:text-xs [&_h6]:font-medium [&_h6]:text-slate-400 [&_h6]:mt-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_blockquote]:border-l-2 [&_blockquote]:border-blue-400 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-300 [&_a]:text-blue-300 [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-white/20 [&_th]:bg-white/5 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_td]:border [&_td]:border-white/15 [&_td]:px-2.5 [&_td]:py-1.5 [&_pre]:bg-slate-950 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:text-xs [&_pre]:font-mono"
                />
              </div>
            </div>

            {/* FREQUENTLY ASKED QUESTIONS */}
            <div className="rounded-2xl p-4 sm:p-5 bg-white/[0.02] border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-slate-200">
                    Frequently asked questions{' '}
                    <span className="text-slate-400 font-mono">{form.faqs?.length || 0}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Optional. Printed at the foot of the article as a collapsible dropdown, questions in bold and answers hidden until clicked — and they are also what the page tells Google it answers (FAQPage schema).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      faqs: [...(prev.faqs || []), { q: '', a: '' }],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/15 hover:border-blue-400/40 text-xs font-medium text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add question
                </button>
              </div>

              {(form.faqs || []).map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl p-4 bg-white/[0.02] border border-white/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/[0.05] border border-white/10 text-slate-400">
                        <GripVertical className="w-3.5 h-3.5" />
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 text-[11px] font-mono">
                        #{idx + 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveFaq(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-full border border-white/10 hover:bg-white/10 disabled:opacity-30 text-slate-300 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveFaq(idx, 1)}
                        disabled={idx === form.faqs.length - 1}
                        className="p-1.5 rounded-full border border-white/10 hover:bg-white/10 disabled:opacity-30 text-slate-300 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            faqs: prev.faqs.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-1.5 rounded-full border border-white/10 hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Question
                    </label>
                    <input
                      type="text"
                      value={faq.q}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          faqs: prev.faqs.map((item, i) =>
                            i === idx ? { ...item, q: e.target.value } : item
                          ),
                        }))
                      }
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Answer
                    </label>
                    <textarea
                      rows={2}
                      value={faq.a}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          faqs: prev.faqs.map((item, i) =>
                            i === idx ? { ...item, a: e.target.value } : item
                          ),
                        }))
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* ADD SCHEMA (JSON-LD) */}
            <div className="rounded-2xl p-4 sm:p-5 bg-white/[0.02] border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-200">
                  Add schema (JSON-LD)
                </div>
                {form.customSchemaJson?.trim() && (() => {
                  try {
                    JSON.parse(form.customSchemaJson);
                    return (
                      <span className="text-[11px] font-mono text-emerald-400">
                        Valid JSON
                      </span>
                    );
                  } catch {
                    return (
                      <span className="text-[11px] font-mono text-rose-400">
                        Invalid JSON
                      </span>
                    );
                  }
                })()}
              </div>
              <textarea
                rows={5}
                value={form.customSchemaJson || ''}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, customSchemaJson: e.target.value }))
                }
                placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "Product",\n  "name": "..."\n}`}
                className="w-full px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/15 text-xs font-mono text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 resize-y"
              />
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Optional. Extra structured data for this article alone, added to the Article/FAQ schema the page already emits automatically — for things nothing else here generates, e.g. Product, HowTo or Review markup. Paste a single &#123; ... &#125; object or an [ ... ] array of them; must be valid JSON. Leave blank for none.
              </p>
            </div>

            {/* LIVE SEO READINESS METER */}
            {(() => {
              const bodyStr = String(form.bodyHtml || '');
              const plainBody = stripHtmlText(bodyStr);
              const metaDesc = (form.seoDescription || form.excerpt || plainBody.slice(0, 155)).trim();
              const h2Count = (bodyStr.match(/<h2\b/gi) || []).length;
              const hasInternalLink = /href=["']\/[^"']+["']/i.test(bodyStr);
              const checks = [
                { label: 'Title (30–70 chars)', ok: (form.title || '').trim().length >= 30 && (form.title || '').trim().length <= 75, pts: 20 },
                { label: 'Cover Alt text', ok: Boolean((form.coverAlt || '').trim()), pts: 15 },
                { label: 'Meta Desc (110–160 chars)', ok: metaDesc.length >= 110 && metaDesc.length <= 165, pts: 20 },
                { label: '2+ H2 sections', ok: h2Count >= 2, pts: 20 },
                { label: 'Internal link (/...)', ok: hasInternalLink, pts: 10 },
                { label: 'FAQs (Schema)', ok: (form.faqs || []).some((f) => f.q?.trim() && f.a?.trim()), pts: 15 },
              ];
              const seoScore = checks.reduce((sum, c) => sum + (c.ok ? c.pts : 0), 0);
              const missing = checks.filter((c) => !c.ok).map((c) => c.label);

              return (
                <div className="rounded-2xl p-3.5 sm:p-4 bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs font-semibold text-white">Live SEO Score</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                          seoScore >= 85
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                            : seoScore >= 60
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-400/30'
                        }`}
                      >
                        {seoScore}/100
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {wordCount} words • {h2Count} H2
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">
                      {missing.length > 0 ? `Improve: ${missing.join(' • ')}` : 'All on-page SEO & schema checks passed!'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const fallbackDesc = (form.excerpt || plainBody).slice(0, 155).trim();
                      setForm((prev) => ({
                        ...prev,
                        coverAlt: prev.coverAlt || (prev.title ? `${prev.title} — guide illustration` : ''),
                        seoTitle: prev.seoTitle || (prev.title ? prev.title.slice(0, 60) : ''),
                        seoDescription: prev.seoDescription || fallbackDesc,
                        excerpt: prev.excerpt || fallbackDesc,
                      }));
                      onNotify?.({ type: 'success', text: 'Auto-filled SEO Meta Title, Description & Cover Alt.' });
                    }}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 hover:bg-blue-500/25 text-xs font-medium text-blue-300 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Auto-Optimize SEO
                  </button>
                </div>
              );
            })()}

            {/* PUBLISHING DETAILS */}
            <div className="rounded-2xl bg-white/[0.02] border border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setPublishingOpen((o) => !o)}
                className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
              >
                <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-white">
                  {publishingOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  Publishing details
                  <span className="font-normal text-xs text-slate-400">
                    category, summary, author — required
                  </span>
                </span>
              </button>

              {publishingOpen && (
                <div className="px-4 pb-5 sm:px-5 space-y-4 border-t border-white/10 pt-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Category <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      list="blog-category-suggestions"
                      value={form.category}
                      onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                      placeholder="AI & Automation"
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <datalist id="blog-category-suggestions">
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Shown as the eyebrow above the title. Reusing an existing category groups the article with its siblings.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Summary <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={form.excerpt}
                      onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                      placeholder="Taken from your opening paragraph automatically — type here only to overrule it."
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      The card on /blog, and the paragraph Google shows. Taken from your opening paragraph automatically — type here only to overrule it.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Author
                    </label>
                    <input
                      type="text"
                      value={form.author}
                      onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                      placeholder="Avinash Gour"
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Shown in the article&apos;s byline. Leave blank to use the site owner&apos;s name.
                    </p>
                  </div>

                  <label className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/15 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.featured)}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, featured: e.target.checked }))
                      }
                      className="mt-0.5 w-4 h-4 accent-blue-600 rounded"
                    />
                    <div>
                      <div className="text-xs font-semibold text-white">Featured article</div>
                      <div className="text-[11px] text-slate-400">
                        Pinned to the top of the blog page.
                      </div>
                    </div>
                  </label>
                </div>
              )}
            </div>

            {/* CALL TO ACTION */}
            <div className="rounded-2xl bg-white/[0.02] border border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setCtaOpen((o) => !o)}
                className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
              >
                <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-white">
                  {ctaOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  Call to action
                  <span className="font-normal text-xs text-slate-400">
                    the band at the foot of the article — optional
                  </span>
                </span>
              </button>

              {ctaOpen && (
                <div className="px-4 pb-5 sm:px-5 space-y-4 border-t border-white/10 pt-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Heading
                    </label>
                    <input
                      type="text"
                      value={form.ctaHeading || ''}
                      onChange={(e) => setForm((prev) => ({ ...prev, ctaHeading: e.target.value }))}
                      placeholder='e.g. "Work with me"'
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      e.g. &ldquo;Work with me&rdquo;. Leave every field here blank and the article simply ends after its FAQs.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Supporting line
                    </label>
                    <textarea
                      rows={3}
                      value={form.ctaText || ''}
                      onChange={(e) => setForm((prev) => ({ ...prev, ctaText: e.target.value }))}
                      placeholder="One or two sentences on what the reader gets by clicking..."
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      One or two sentences on what the reader gets by clicking.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Button label
                    </label>
                    <input
                      type="text"
                      value={form.ctaButtonLabel || ''}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, ctaButtonLabel: e.target.value }))
                      }
                      placeholder='e.g. "Get in touch"'
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      What the button says, e.g. &ldquo;Get in touch&rdquo;. Name the action, not the destination.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Button link
                    </label>
                    <input
                      type="text"
                      value={form.ctaButtonUrl || ''}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, ctaButtonUrl: e.target.value }))
                      }
                      placeholder="/contact"
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      A path on this site, starting with a slash — /contact, /ai-map. External addresses are rejected.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* SEARCH LISTING */}
            <div className="rounded-2xl bg-white/[0.02] border border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setSearchOpen((o) => !o)}
                className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
              >
                <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-white">
                  {searchOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  Search listing
                  <span className="font-normal text-xs text-slate-400">
                    how this article reads in Google — optional
                  </span>
                </span>
              </button>

              {searchOpen && (
                <div className="px-4 pb-5 sm:px-5 space-y-4 border-t border-white/10 pt-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-200">Meta title</label>
                      <span className="text-[11px] font-mono text-slate-400">
                        {(form.seoTitle || '').length}/60
                      </span>
                    </div>
                    <input
                      type="text"
                      value={form.seoTitle}
                      onChange={(e) => setForm((prev) => ({ ...prev, seoTitle: e.target.value }))}
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      The blue headline in Google. Aim for 50–60 characters; past that it is cut off mid-word. Leave blank to use the article title.
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-200">Meta description</label>
                      <span className="text-[11px] font-mono text-slate-400">
                        {(form.seoDescription || '').length}/160
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      value={form.seoDescription}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, seoDescription: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      The grey paragraph under it. Aim for 150–160 characters. Leave blank to use the Summary above. Write it for somebody deciding whether to click — a list of keywords gets rewritten by Google.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Meta keywords
                    </label>
                    <textarea
                      rows={2}
                      value={form.metaKeywordsText || ''}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, metaKeywordsText: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      One per line. Optional — the visible Keywords above are what links articles together.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Canonical URL
                    </label>
                    <input
                      type="text"
                      value={form.canonicalUrl || ''}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, canonicalUrl: e.target.value }))
                      }
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Leave blank. Only set this if the article is a duplicate of another page on the site, and then to that page&apos;s path — it hands your search ranking to whatever it points at.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* ADVANCED */}
            <div className="rounded-2xl bg-white/[0.02] border border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setAdvancedOpen((o) => !o)}
                className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between text-left hover:bg-white/[0.02] cursor-pointer"
              >
                <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-white">
                  {advancedOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  Advanced
                  <span className="font-normal text-xs text-slate-400">
                    web address, dates, reading time — all filled in for you
                  </span>
                </span>
              </button>

              {advancedOpen && (
                <div className="px-4 pb-5 sm:px-5 space-y-4 border-t border-white/10 pt-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Web address <span className="text-rose-400">*</span>
                    </label>
                    <div className="flex items-center rounded-full bg-white/[0.03] border border-white/15 overflow-hidden">
                      <span className="px-4 py-2 text-xs font-mono text-slate-400 border-r border-white/10 bg-white/[0.02]">
                        /blog/
                      </span>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            slug: slugify(e.target.value),
                            slugManuallyEdited: true,
                          }))
                        }
                        placeholder="your-article-slug"
                        className="flex-1 px-3 py-2 bg-transparent text-xs sm:text-sm text-white focus:outline-none"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      The article lives at /blog/&lt;this&gt;. Changing it on a published article breaks every link and search result already pointing at the old address.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Reading time (minutes)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={form.readTimeOverride || autoReadMinutes}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, readTimeOverride: e.target.value }))
                      }
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Worked out from the body automatically. Type a number here only to overrule it.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Last updated
                    </label>
                    <input
                      type="date"
                      value={displayToIsoDate(form.updatedAtLabel)}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          updatedAtLabel: formatIsoToDisplay(e.target.value),
                        }))
                      }
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Shown as &ldquo;Updated ...&rdquo; on the page. Moved forward automatically whenever the article&apos;s content changes; set it by hand only to overrule that.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Published on
                    </label>
                    <input
                      type="date"
                      value={displayToIsoDate(form.publishedAt)}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          publishedAt: formatIsoToDisplay(e.target.value),
                        }))
                      }
                      className="w-full px-4 py-2 rounded-full bg-white/[0.03] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Orders the blog listing, newest first. Left blank, it is stamped the first time the article goes live.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* SMART PASTE & AUTO-FILL MODAL (rendered in document.body portal so it's always viewport-centered) */}
      {showSmartPaste &&
        typeof document !== 'undefined' &&
        createPortal(
          (() => {
            const previewParsed = pasteInput.trim() ? parseDocumentBlogPaste(pasteInput) : null;
            const isHtmlPaste = /<(h1|h2|h3|p|article|section|div|ul|ol|table)\b/i.test(pasteInput);
            return (
              <div
                onClick={(e) => {
                  if (e.target === e.currentTarget) setShowSmartPaste(false);
                }}
                className="fixed inset-0 z-[9999] overscroll-contain bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
              >
                <div className="glass-card rounded-3xl border border-white/15 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-3.5 shadow-2xl">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3 shrink-0">
                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-blue-400" />
                        Smart Paste &amp; Auto-Fill
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        1. Copy GPT Prompt or paste your blog &rarr; 2. Click Auto-Fill Document (Author stays fixed as Avinash Gour).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSmartPaste(false)}
                      className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Quick Action Bar */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(GPT_BLOG_FORMAT_PROMPT);
                        onNotify?.({ type: 'success', text: 'Exact ChatGPT / Gemini format prompt copied!' });
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 hover:bg-blue-500/25 text-xs font-medium text-blue-300 cursor-pointer"
                    >
                      1. Copy Exact GPT Prompt
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const clip = await navigator.clipboard.readText();
                          if (clip) setPasteInput(clip);
                        } catch {
                          onNotify?.({ type: 'error', text: 'Use Ctrl+V inside the box below to paste.' });
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/15 hover:border-blue-400/40 text-xs text-slate-200 cursor-pointer"
                    >
                      Paste from Clipboard
                    </button>
                    {pasteInput && (
                      <button
                        type="button"
                        onClick={() => setPasteInput('')}
                        className="px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/10 hover:text-rose-300 text-xs text-slate-400 cursor-pointer ml-auto"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Paste Input */}
                  <textarea
                    rows={7}
                    value={pasteInput}
                    onChange={(e) => setPasteInput(e.target.value)}
                    placeholder={`Paste ChatGPT / Gemini output or HTML here...\n\nTitle: Your Blog Title\nCategory: AI & Automation\nSummary: ...\nKeywords: ...\n\n# Article Body\nOpening paragraph...\n\n# FAQs\n**Q: Question?**\n**A:** Answer.`}
                    className="w-full h-40 sm:h-48 px-4 py-3 rounded-2xl bg-slate-950/70 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 font-mono resize-y"
                  />

                  {/* Live Detection Preview Pills */}
                  {pasteInput.trim() && (
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-mono text-slate-400 mr-1">Detected:</span>
                      {isHtmlPaste ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-mono text-emerald-300">
                          HTML Document ✓
                        </span>
                      ) : (
                        <>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${previewParsed?.title ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-white/[0.03] border-white/10 text-slate-500'}`}>
                            Title {previewParsed?.title ? '✓' : '—'}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${previewParsed?.bodyHtml ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-white/[0.03] border-white/10 text-slate-500'}`}>
                            Body {previewParsed?.bodyHtml ? '✓' : '—'}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${previewParsed?.faqs?.length ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-white/[0.03] border-white/10 text-slate-500'}`}>
                            FAQs ({previewParsed?.faqs?.length || 0})
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${previewParsed?.seoTitle || previewParsed?.seoDescription ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-white/[0.03] border-white/10 text-slate-500'}`}>
                            SEO Meta {previewParsed?.seoTitle || previewParsed?.seoDescription ? '✓' : '—'}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${previewParsed?.ctaHeading ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-white/[0.03] border-white/10 text-slate-500'}`}>
                            CTA {previewParsed?.ctaHeading ? '✓' : '—'}
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-end gap-2 shrink-0 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowSmartPaste(false)}
                      className="px-4 py-2 rounded-full bg-white/[0.04] border border-white/15 text-xs text-slate-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!pasteInput.trim()}
                      onClick={handleApplySmartPaste}
                      className="px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 cursor-pointer"
                    >
                      2. Auto-Fill Document
                    </button>
                  </div>
                </div>
              </div>
            );
          })(),
          document.body
        )}
    </div>
  );
};
