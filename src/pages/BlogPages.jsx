import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  Eye,
  Lightbulb,
  Quote,
  Search,
  Share2,
  Sparkles,
  Tag,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  BLOG_CATEGORIES,
  buildImageSrcSet,
  extractImageFromLine,
  fetchBlogBySlug,
  fetchPublishedBlogs,
  optimizeImageUrl,
} from '../data/blogData';
import { useBlogSeo } from '../components/SeoHead';
import { emitEngagementHint } from '../utils/tracker';
import { markdownToHtml, splitBodyHtmlForRender } from '../utils/blogHtml';

export const BlogCover = ({
  src,
  alt,
  category,
  className = '',
  priority = false,
  fitMode = 'cover',
  onImageClick,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 420px',
}) => {
  const isInstantLocal =
    String(src || '').startsWith('/') || String(src || '').startsWith('data:');
  const [imgError, setImgError] = useState(false);
  const [loaded, setLoaded] = useState(isInstantLocal);
  const [isPortraitLike, setIsPortraitLike] = useState(false);

  const optimizedSrc = useMemo(
    () => optimizeImageUrl(src, priority ? 1280 : 900, 82),
    [src, priority]
  );
  const srcSet = useMemo(() => buildImageSrcSet(src), [src]);

  useEffect(() => {
    setImgError(false);
    setLoaded(isInstantLocal);
    setIsPortraitLike(false);
    if (!isInstantLocal && src) {
      const timer = setTimeout(() => setLoaded(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [src, isInstantLocal]);

  const handleImgLoad = (e) => {
    setLoaded(true);
    if (fitMode === 'smart') {
      const { naturalWidth, naturalHeight } = e.currentTarget || {};
      if (naturalWidth > 0 && naturalHeight > 0) {
        const ratio = naturalWidth / naturalHeight;
        setIsPortraitLike(ratio < 1.12);
      }
    }
  };

  if (src && !imgError) {
    const useAmbientContain =
      fitMode === 'contain' || (fitMode === 'smart' && isPortraitLike);

    return (
      <div
        onClick={onImageClick ? () => onImageClick(optimizedSrc, alt) : undefined}
        className={`relative w-full h-full bg-[#0B1220] overflow-hidden group/img ${
          onImageClick ? 'cursor-zoom-in' : ''
        }`}
      >
        {!loaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1220] via-[#16233B] to-[#0B1220] animate-pulse z-20" />
        )}
        {useAmbientContain ? (
          <>
            <img
              src={optimizedSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-40 brightness-75 pointer-events-none"
            />
            <div className="relative z-10 w-full h-full flex items-center justify-center p-2 sm:p-3">
              <img
                src={optimizedSrc}
                srcSet={srcSet}
                sizes={sizes}
                alt={alt || 'Blog image'}
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                fetchPriority={priority ? 'high' : 'auto'}
                onLoad={handleImgLoad}
                onError={() => setImgError(true)}
                className={`max-w-full max-h-full w-auto h-auto object-contain rounded-xl shadow-2xl ${className}`}
              />
            </div>
          </>
        ) : (
          <img
            src={optimizedSrc}
            srcSet={srcSet}
            sizes={sizes}
            alt={alt || 'Blog cover'}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            fetchPriority={priority ? 'high' : 'auto'}
            onLoad={handleImgLoad}
            onError={() => setImgError(true)}
            className={`relative z-10 w-full h-full object-cover object-center ${className}`}
          />
        )}
        {onImageClick && (
          <span className="pointer-events-none absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 border border-white/15 text-[10px] font-mono text-white opacity-0 group-hover/img:opacity-100 transition-opacity backdrop-blur-md">
            <ZoomIn className="w-3 h-3 text-cyan-300" />
            Zoom
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br from-[#0B1F33] via-[#0F1B3A] to-[#0A1020] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden ${className}`}
    >
      <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-cyan-500/20 blur-2xl" />
      <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-blue-600/20 blur-2xl" />
      <Sparkles className="w-8 h-8 text-cyan-400 mb-3 relative z-10" />
      <span className="text-xs font-mono uppercase tracking-widest text-cyan-300 relative z-10">
        {category || 'Infotive Insights'}
      </span>
    </div>
  );
};

/**
 * Turns markdown links [label](url) and raw URLs (https://..., http://..., www....)
 * into clickable links safely using React elements.
 */
const renderRichText = (text) => {
  const str = String(text ?? '');
  if (!str) return null;

  const pattern = /(\[[^\]]+\]\((?:https?:\/\/|\/)[^\s)]+\)|https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/gi;
  const parts = str.split(pattern);

  return parts.map((part, i) => {
    if (!part) return null;

    // [label](url)
    const mdMatch = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)$/i);
    if (mdMatch) {
      const [, label, href] = mdMatch;
      if (href.startsWith('/')) {
        return (
          <Link
            key={i}
            to={href}
            className="text-cyan-400 underline decoration-cyan-400/50 underline-offset-4 hover:text-cyan-300 font-medium"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyan-400 underline decoration-cyan-400/50 underline-offset-4 hover:text-cyan-300 font-medium break-words"
        >
          {label}
        </a>
      );
    }

    // Raw URL https://... or www....
    if (/^(https?:\/\/|www\.)/i.test(part)) {
      const cleanUrl = part.replace(/[.,;:!?)]+$/, '');
      const trailing = part.slice(cleanUrl.length);
      const href = cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`;
      return (
        <span key={i}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 underline decoration-cyan-400/50 underline-offset-4 hover:text-cyan-300 font-medium break-all"
          >
            {cleanUrl}
          </a>
          {trailing}
        </span>
      );
    }

    return part;
  });
};

/**
 * Renders body text while auto-converting any pasted Markdown image ![alt](url)
 * or standalone image URL lines into responsive, properly framed visual cards
 * so external image URLs never break or clutter the blog layout.
 */
const renderBodyBlocks = (
  text,
  {
    category = '',
    paragraphClassName = 'text-slate-300 text-[16px] sm:text-[17px] leading-[1.9]',
    onImageClick,
  } = {}
) => {
  const raw = String(text ?? '');
  if (!raw.trim()) return null;

  const lines = raw.split('\n');
  const blocks = [];
  let textLines = [];
  let imageBatch = [];

  const flushText = () => {
    const joined = textLines.join('\n').trim();
    if (joined) {
      joined
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .forEach((para) => blocks.push({ type: 'text', para }));
    }
    textLines = [];
  };

  const flushImages = () => {
    if (imageBatch.length > 0) {
      blocks.push({ type: 'images', items: imageBatch });
      imageBatch = [];
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushImages();
      textLines.push('');
      continue;
    }
    const imgMatch = extractImageFromLine(trimmed);
    if (imgMatch) {
      flushText();
      imageBatch.push(imgMatch);
    } else {
      flushImages();
      textLines.push(line);
    }
  }
  flushImages();
  flushText();

  return blocks.map((blk, bIdx) => {
    if (blk.type === 'text') {
      return (
        <p key={`txt-${bIdx}`} className={paragraphClassName}>
          {renderRichText(blk.para)}
        </p>
      );
    }
    const items = blk.items;
    const isMulti = items.length > 1;
    const isOddMulti = isMulti && items.length % 2 === 1;
    return (
      <div
        key={`imgs-${bIdx}`}
        className={isMulti ? 'grid sm:grid-cols-2 gap-4 py-2' : 'py-2'}
      >
        {items.map((imgItem, iIdx) => {
          const spanFull = isOddMulti && iIdx === 0;
          return (
            <figure
              key={iIdx}
              className={`space-y-2 ${spanFull ? 'sm:col-span-2' : ''}`}
            >
              <div
                className={`${
                  isMulti && !spanFull
                    ? 'h-48 sm:h-56'
                    : 'h-56 sm:h-72 lg:h-[340px]'
                } w-full rounded-2xl overflow-hidden border border-white/10 shadow-xl`}
              >
                <BlogCover
                  src={imgItem.url}
                  alt={imgItem.alt || 'Article visual'}
                  category={category}
                  fitMode="smart"
                  onImageClick={onImageClick}
                  sizes={
                    isMulti && !spanFull
                      ? '(max-width: 768px) 100vw, 480px'
                      : '(max-width: 1024px) 100vw, 900px'
                  }
                />
              </div>
              {imgItem.alt && (
                <figcaption className="text-xs font-mono text-slate-400 text-center">
                  {imgItem.alt}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    );
  });
};

/**
 * Fixed reusable article template.
 * Used on BOTH /blog/:slug and the Admin Panel's Live Preview
 * so every uploaded blog has the exact same consistent UI.
 */
export const BlogDetailTemplate = ({ blog, previewMode = false, relatedBlogs = [] }) => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [activeId, setActiveId] = useState('blog-intro');
  const [readPct, setReadPct] = useState(0);
  const [zoomedImg, setZoomedImg] = useState(null);

  useEffect(() => {
    if (!zoomedImg) return;
    const onEsc = (e) => {
      if (e.key === 'Escape') setZoomedImg(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [zoomedImg]);

  const openLightbox = (url, alt = '') => {
    if (!url) return;
    setZoomedImg({ url, alt });
  };

  useEffect(() => {
    if (previewMode) return;
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total > 0) {
        setReadPct(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
      }
      const targets = Array.from(
        document.querySelectorAll('[id^="blog-intro"], [id^="blog-sec-"], [id^="blog-doc-sec-"], [id="blog-faqs"], [id="blog-conclusion"]')
      );
      let current = targets[0]?.id || 'blog-intro';
      for (const el of targets) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160) {
          current = el.id;
        }
      }
      setActiveId(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [previewMode, blog.slug]);

  const copyCode = async (code, idx) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeIdx(idx);
      setTimeout(() => setCopiedCodeIdx(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/blog/${blog.slug || ''}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      if (!previewMode) emitEngagementHint('blogShare', blog.slug || blog.title);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const tags = Array.isArray(blog.tags)
    ? blog.tags
    : String(blog.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  const takeaways = Array.isArray(blog.keyTakeaways)
    ? blog.keyTakeaways.filter((k) => String(k || '').trim())
    : [];

  const sections = Array.isArray(blog.sections)
    ? blog.sections.filter(
        (s) =>
          (s.heading || '').trim() ||
          (s.body || '').trim() ||
          (Array.isArray(s.subSections) && s.subSections.some((sub) => (sub?.heading || sub?.body || '').trim())) ||
          (s.table && (s.table.headers?.length > 0 || s.table.rows?.length > 0)) ||
          (s.quote || '').trim() ||
          (s.image || '').trim() ||
          (Array.isArray(s.extraImages) && s.extraImages.some((img) => (img?.url || '').trim())) ||
          Boolean(s.relatedLink?.url && String(s.relatedLink.url).trim()) ||
          (s.callout || '').trim() ||
          (s.code || '').trim() ||
          (Array.isArray(s.metrics) && s.metrics.some((m) => (m?.label || m?.value || '').trim())) ||
          (Array.isArray(s.bulletPoints) && s.bulletPoints.some((b) => b.trim()))
      )
    : [];

  const rawIntro = String(blog.introduction || '').trim();
  const introHasHeadings =
    /(?:^|\n)\s*#{1,3}\s+\S/.test(rawIntro) || /<h[1-3]\b/i.test(rawIntro);
  const rawDocHtml =
    blog.bodyHtml && String(blog.bodyHtml).trim()
      ? String(blog.bodyHtml).trim()
      : sections.length === 0 && introHasHeadings
      ? /<h[1-3]\b/i.test(rawIntro)
        ? rawIntro
        : markdownToHtml(rawIntro)
      : '';
  const hasDocHtml = Boolean(rawDocHtml);
  const docParsed = useMemo(
    () => (hasDocHtml ? splitBodyHtmlForRender(rawDocHtml) : { mainHtml: '', conclusionHtml: '', tocSections: [] }),
    [hasDocHtml, rawDocHtml]
  );
  const tocList =
    hasDocHtml && docParsed.tocSections.length > 0 ? docParsed.tocSections : sections;

  const faqs = Array.isArray(blog.faqs)
    ? blog.faqs.filter((f) => (f?.q || '').trim() && (f?.a || '').trim())
    : [];

  const internalLinks = Array.isArray(blog.internalLinks)
    ? blog.internalLinks.filter((l) => (l?.label || '').trim() && (l?.url || '').trim())
    : [];

  const sources = Array.isArray(blog.sources)
    ? blog.sources.map((s) => String(s || '').trim()).filter(Boolean)
    : String(blog.sources || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

  const updatedLabel =
    blog.updatedAtLabel && String(blog.updatedAtLabel).trim()
      ? String(blog.updatedAtLabel).trim()
      : blog.updatedAt && !Number.isNaN(Date.parse(blog.updatedAt))
      ? new Date(blog.updatedAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : '';

  return (
    <article className={previewMode ? 'space-y-8 min-w-0' : 'pt-28 sm:pt-32 pb-24 overflow-x-clip'}>
      <div className={previewMode ? 'space-y-8 min-w-0' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12 min-w-0'}>
        {/* Top Navigation */}
        {!previewMode && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-cyan-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Blog
            </Link>
            <div className="text-xs font-mono text-slate-500">
              <Link to="/" className="hover:text-white">Home</Link>
              <span className="mx-1.5">›</span>
              <Link to="/blog" className="hover:text-white">Blog</Link>
              <span className="mx-1.5">›</span>
              <span className="text-cyan-400">{blog.category || 'Article'}</span>
            </div>
          </div>
        )}

        {/* Header Meta & Title */}
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
              {blog.category || 'AI & Automation'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              Published {blog.publishedAt || 'Draft'}
              {updatedLabel && updatedLabel !== blog.publishedAt ? ` • Updated ${updatedLabel}` : ''}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              {blog.readTime || '5 min read'}
            </span>
            {typeof blog.views === 'number' && !previewMode && (
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                {blog.views} views
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.18] break-words">
            {blog.title || 'Your Blog Title Appears Here'}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
            {blog.excerpt
              ? renderRichText(blog.excerpt)
              : 'Write a concise summary explaining what the reader will learn from this article.'}
          </p>

          {/* Author Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-display font-bold text-sm shadow-lg shadow-cyan-500/20">
                {(blog.author || 'AG')
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <div className="text-sm font-semibold text-white">
                  {blog.author || 'Avinash Gour'}
                </div>
                <div className="text-xs text-slate-400">
                  {blog.authorRole || 'Founder & CEO, Infotive Solutions'}
                </div>
              </div>
            </div>

            {!previewMode && (
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10 hover:border-cyan-400/50 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Link Copied
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                    Share Article
                  </>
                )}
              </button>
            )}
          </div>

          {/* Top SEO Keywords / Topic Pills (matches search-optimized editorial layout) */}
          {tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mr-0.5">
                Topics:
              </span>
              {tags.map((kw) =>
                previewMode ? (
                  <span
                    key={kw}
                    className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200"
                  >
                    {kw}
                  </span>
                ) : (
                  <Link
                    key={kw}
                    to={`/blog?tag=${encodeURIComponent(kw)}`}
                    className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 hover:border-cyan-400/50 hover:bg-cyan-500/10 text-xs font-medium text-slate-200 hover:text-cyan-300 transition-colors"
                  >
                    {kw}
                  </Link>
                )
              )}
            </div>
          )}
        </header>

        {/* Fixed Cover Image (Balanced Adaptive Editorial Frame) */}
        <div className="h-56 sm:h-72 lg:h-[380px] w-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
          <BlogCover
            src={blog.coverImage}
            alt={blog.coverAlt || blog.title}
            category={blog.category}
            priority
            fitMode="smart"
            onImageClick={openLightbox}
            sizes="(max-width: 1024px) 100vw, 1024px"
          />
        </div>

        {/* Google Featured Snippet / Quick Answer Box */}
        {blog.quickAnswer && (
          <div className="rounded-2xl p-5 sm:p-6 border border-cyan-500/30 bg-cyan-500/[0.05] space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-widest text-cyan-300 font-semibold">
              Quick Answer
            </div>
            <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
              {renderRichText(blog.quickAnswer)}
            </p>
          </div>
        )}

        {/* 2-Column Body: Main Content (Left) + Sticky Table of Contents (Right) */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* RIGHT SIDEBAR: Auto-Generated Sticky Table of Contents */}
          {(blog.introduction ||
            docParsed.tocSections.length > 0 ||
            Boolean(docParsed.conclusionHtml) ||
            sections.some((s) => (s.heading || '').trim()) ||
            faqs.length > 0 ||
            blog.conclusion) && (
            <aside className="lg:col-span-4 lg:order-2 lg:sticky lg:top-24 lg:self-start min-w-0 w-full">
              <nav
                aria-label="Table of Contents"
                className="glass-card rounded-2xl border border-cyan-500/20 bg-white/[0.02] p-4 sm:p-5 space-y-3 shadow-xl"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                      <BookOpen className="w-3.5 h-3.5" />
                      Table of Contents
                    </div>
                    {!previewMode && (
                      <span className="text-[11px] font-mono text-slate-400">
                        {readPct}% read
                      </span>
                    )}
                  </div>
                  {!previewMode && (
                    <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-200"
                        style={{ width: `${readPct}%` }}
                      />
                    </div>
                  )}
                </div>

                <ol className="space-y-0.5 border-l border-white/10 pl-2.5">
                  {blog.introduction && (
                    <li>
                      <a
                        href="#blog-intro"
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById('blog-intro')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`flex items-baseline gap-2 px-2.5 py-1 rounded-lg text-[13px] transition-all font-medium ${
                          activeId === 'blog-intro'
                            ? 'bg-cyan-500/15 text-cyan-300 border-l-2 border-cyan-400 -ml-[11px] pl-[9px]'
                            : 'text-slate-300 hover:text-cyan-300 hover:bg-white/[0.03]'
                        }`}
                      >
                        <span className="font-mono text-[11px] text-cyan-400">00</span>
                        <span>Introduction</span>
                      </a>
                    </li>
                  )}

                  {tocList.map((s, idx) => {
                    if (!(s.heading || '').trim()) return null;
                    const secTargetId =
                      hasDocHtml && docParsed.tocSections.length > 0 ? s.id : `blog-sec-${idx}`;
                    const isSectionActive =
                      activeId === secTargetId ||
                      activeId.startsWith(`${secTargetId}-sub-`);
                    const hasSubs =
                      Array.isArray(s.subSections) &&
                      s.subSections.some((sub) => (sub?.heading || '').trim());

                    return (
                      <li key={idx} className="space-y-0.5">
                        <a
                          href={`#${secTargetId}`}
                          onClick={(e) => {
                            e.preventDefault();
                            document
                              .getElementById(secTargetId)
                              ?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={`flex items-baseline gap-2 px-2.5 py-1 rounded-lg text-[13px] transition-all font-medium ${
                            isSectionActive
                              ? 'bg-cyan-500/15 text-cyan-300 border-l-2 border-cyan-400 -ml-[11px] pl-[9px]'
                              : 'text-slate-200 hover:text-cyan-300 hover:bg-white/[0.03]'
                          }`}
                        >
                          <span className="font-mono text-[11px] text-cyan-400 shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="leading-snug line-clamp-1">{s.heading}</span>
                        </a>
                        {hasSubs && (isSectionActive || tocList.length <= 6) && (
                          <ul className="pl-6 space-y-0.5">
                            {s.subSections.map((sub, subIdx) =>
                              (sub?.heading || '').trim() ? (
                                <li key={subIdx}>
                                  <a
                                    href={`#${hasDocHtml && docParsed.tocSections.length > 0 ? sub.id : `blog-sec-${idx}-sub-${subIdx}`}`}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      document
                                        .getElementById(
                                          hasDocHtml && docParsed.tocSections.length > 0
                                            ? sub.id
                                            : `blog-sec-${idx}-sub-${subIdx}`
                                        )
                                        ?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className={`text-[11px] transition-colors block py-0.5 px-2 rounded-md line-clamp-1 ${
                                      activeId ===
                                      (hasDocHtml && docParsed.tocSections.length > 0
                                        ? sub.id
                                        : `blog-sec-${idx}-sub-${subIdx}`)
                                        ? 'text-cyan-300 bg-cyan-500/10'
                                        : 'text-slate-400 hover:text-cyan-300'
                                    }`}
                                  >
                                    • {sub.heading}
                                  </a>
                                </li>
                              ) : null
                            )}
                          </ul>
                        )}
                      </li>
                    );
                  })}

                  {faqs.length > 0 && (
                    <li>
                      <a
                        href="#blog-faqs"
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById('blog-faqs')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`flex items-baseline gap-2 px-2.5 py-1 rounded-lg text-[13px] transition-all font-medium ${
                          activeId === 'blog-faqs'
                            ? 'bg-cyan-500/15 text-cyan-300 border-l-2 border-cyan-400 -ml-[11px] pl-[9px]'
                            : 'text-slate-200 hover:text-cyan-300 hover:bg-white/[0.03]'
                        }`}
                      >
                        <span className="font-mono text-[11px] text-cyan-400">?</span>
                        <span>Frequently Asked Questions</span>
                      </a>
                    </li>
                  )}

                  {(blog.conclusion || docParsed.conclusionHtml) && (
                    <li>
                      <a
                        href="#blog-conclusion"
                        onClick={(e) => {
                          e.preventDefault();
                          document
                            .getElementById('blog-conclusion')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`flex items-baseline gap-2 px-2.5 py-1 rounded-lg text-[13px] transition-all font-medium ${
                          activeId === 'blog-conclusion'
                            ? 'bg-cyan-500/15 text-cyan-300 border-l-2 border-cyan-400 -ml-[11px] pl-[9px]'
                            : 'text-slate-200 hover:text-cyan-300 hover:bg-white/[0.03]'
                        }`}
                      >
                        <span className="font-mono text-[11px] text-cyan-400">✓</span>
                        <span>Conclusion</span>
                      </a>
                    </li>
                  )}
                </ol>

                {!previewMode && (
                  <div className="pt-2 border-t border-white/10">
                    <Link
                      to="/contact"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                    >
                      Book Strategy Call <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </nav>
            </aside>
          )}

          {/* LEFT MAIN ARTICLE COLUMN */}
          <div
            className={
              blog.introduction ||
              docParsed.tocSections.length > 0 ||
              Boolean(docParsed.conclusionHtml) ||
              sections.some((s) => (s.heading || '').trim()) ||
              faqs.length > 0 ||
              blog.conclusion
                ? 'lg:col-span-8 lg:order-1 space-y-10 min-w-0 w-full'
                : 'lg:col-span-12 space-y-10 min-w-0 w-full'
            }
          >
            {/* 2. Introduction (legacy structured articles only — doc HTML already starts with intro) */}
            {!hasDocHtml && blog.introduction && (
              <div
                id="blog-intro"
                className="border-l-2 border-cyan-400/60 pl-5 sm:pl-6 space-y-4 scroll-mt-28"
              >
                {renderBodyBlocks(blog.introduction, {
                  category: blog.category,
                  paragraphClassName: 'text-slate-200 text-[16px] sm:text-[18px] leading-[1.85] font-normal',
                  onImageClick: openLightbox,
                })}
              </div>
            )}

            {/* Key Takeaways Box */}
            {takeaways.length > 0 && (
              <div className="glass-card rounded-2xl p-6 sm:p-7 border border-cyan-500/25 bg-cyan-500/[0.03] space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
                  <Sparkles className="w-4 h-4" />
                  Key Takeaways
                </div>
                <ul className="space-y-2.5">
                  {takeaways.map((point, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                      <span className="mt-1.5 w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                      <span>{renderRichText(point)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

        {/* Structured Content Sections OR Single Document HTML */}
        {hasDocHtml ? (
          <div id="blog-intro" className="space-y-8 scroll-mt-28">
            <div
              onClick={(e) => {
                const anchor = e.target.closest('a');
                if (anchor) {
                  const href = anchor.getAttribute('href') || '';
                  if (href.startsWith('/')) {
                    e.preventDefault();
                    if (!previewMode) {
                      navigate(href);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                    return;
                  }
                }
                const img = e.target.closest('img');
                if (img) openLightbox(img.getAttribute('src'), img.getAttribute('alt'));
              }}
              className="blog-doc-render text-slate-300 text-[16px] sm:text-[17px] leading-[1.9] space-y-4 [&_h2]:font-display [&_h2]:text-xl [&_h2]:sm:text-2xl [&_h2]:lg:text-3xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:pt-6 [&_h2]:pb-2 [&_h2]:border-b [&_h2]:border-white/10 [&_h2]:scroll-mt-28 [&_h3]:font-display [&_h3]:text-lg [&_h3]:sm:text-xl [&_h3]:font-semibold [&_h3]:text-cyan-200 [&_h3]:pt-3 [&_h3]:scroll-mt-28 [&_p]:leading-[1.9] [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 [&_blockquote]:glass-card [&_blockquote]:rounded-2xl [&_blockquote]:p-5 [&_blockquote]:border-l-4 [&_blockquote]:border-cyan-400 [&_blockquote]:italic [&_blockquote]:text-slate-200 [&_a]:text-cyan-300 [&_a]:underline [&_a:hover]:text-cyan-200 [&_img]:rounded-2xl [&_img]:border [&_img]:border-white/10 [&_img]:my-4 [&_img]:cursor-zoom-in [&_table]:block [&_table]:overflow-x-auto [&_table]:max-w-full [&_table]:border-collapse [&_table]:my-5 [&_table]:rounded-xl [&_table]:overflow-hidden [&_th]:bg-white/[0.06] [&_th]:border [&_th]:border-white/15 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:text-white [&_td]:border [&_td]:border-white/10 [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_pre]:bg-slate-950/90 [&_pre]:border [&_pre]:border-white/10 [&_pre]:rounded-xl [&_pre]:p-4 [&_pre]:text-xs [&_pre]:font-mono [&_pre]:overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: docParsed.mainHtml }}
            />
            {docParsed.conclusionHtml && (
              <section
                id="blog-conclusion"
                className="glass-card rounded-2xl p-6 sm:p-7 border border-cyan-400/25 bg-gradient-to-br from-cyan-500/[0.06] to-blue-600/[0.04] space-y-3 scroll-mt-28"
              >
                <div className="text-xs font-mono uppercase tracking-widest text-cyan-300">
                  Conclusion
                </div>
                <div
                  className="text-slate-200 text-[15px] sm:text-[16px] leading-[1.85] space-y-3 [&_a]:text-cyan-300 [&_a]:underline"
                  dangerouslySetInnerHTML={{ __html: docParsed.conclusionHtml }}
                />
              </section>
            )}
          </div>
        ) : (
        <div className="space-y-10">
          {sections.length === 0 ? (
            <div className="glass-card rounded-2xl p-6 border border-white/10 text-sm text-slate-400 italic">
              Add content sections in the editor to preview your structured article layout here.
            </div>
          ) : (
            sections.map((section, idx) => (
              <section
                key={idx}
                id={`blog-sec-${idx}`}
                className={`space-y-4 scroll-mt-28 ${
                  idx < sections.length - 1 ? 'pb-8 border-b border-white/[0.06]' : ''
                }`}
              >
                {section.heading && (
                  <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-white flex items-start sm:items-center gap-3 min-w-0 break-words">
                    <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-xs font-mono text-cyan-300 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 break-words">{section.heading}</span>
                  </h2>
                )}

                {section.body &&
                  renderBodyBlocks(section.body, {
                    category: blog.category,
                    paragraphClassName: 'text-slate-300 text-[16px] sm:text-[17px] leading-[1.9]',
                    onImageClick: openLightbox,
                  })}

                {/* H3 Subsections */}
                {Array.isArray(section.subSections) &&
                  section.subSections.length > 0 && (
                    <div className="space-y-5 pt-2">
                      {section.subSections.map((sub, subIdx) => (
                        <div
                          key={subIdx}
                          id={`blog-sec-${idx}-sub-${subIdx}`}
                          className="pl-4 sm:pl-5 border-l-2 border-cyan-500/30 space-y-2 scroll-mt-28"
                        >
                          {sub.heading && (
                            <h3 className="font-display text-lg sm:text-xl font-semibold text-white">
                              {sub.heading}
                            </h3>
                          )}
                          {sub.body &&
                            renderBodyBlocks(sub.body, {
                              category: blog.category,
                              paragraphClassName: 'text-slate-300 text-[15px] sm:text-base leading-[1.8]',
                              onImageClick: openLightbox,
                            })}
                        </div>
                      ))}
                    </div>
                  )}

                {/* Comparison / Timeline / Budget Table */}
                {section.table &&
                  (section.table.headers?.length > 0 || section.table.rows?.length > 0) && (
                    <div className="glass-card rounded-2xl border border-white/10 overflow-hidden my-2 w-full max-w-full min-w-0">
                      {section.table.title && (
                        <div className="px-4 sm:px-5 py-3 border-b border-white/10 bg-white/[0.02] text-xs font-mono uppercase tracking-wider text-cyan-300">
                          {section.table.title}
                        </div>
                      )}
                      <div className="overflow-x-auto max-w-full">
                        <table className="w-full text-left border-collapse text-xs sm:text-sm">
                          {section.table.headers?.length > 0 && (
                            <thead>
                              <tr className="bg-cyan-500/10 border-b border-white/10">
                                {section.table.headers.map((h, hIdx) => (
                                  <th
                                    key={hIdx}
                                    className="px-3 sm:px-4 py-2.5 sm:py-3 font-display font-semibold text-cyan-300 text-[11px] sm:text-xs uppercase tracking-wider sm:whitespace-nowrap"
                                  >
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                          )}
                          <tbody className="divide-y divide-white/[0.06]">
                            {(section.table.rows || []).map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="hover:bg-white/[0.02] transition-colors"
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-3 text-slate-200 ${
                                      cIdx === 0 ? 'font-medium text-white' : 'text-slate-300'
                                    }`}
                                  >
                                    {renderRichText(cell)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                {Array.isArray(section.bulletPoints) && section.bulletPoints.length > 0 && (
                  <ul className="space-y-2.5 pl-1 pt-1">
                    {section.bulletPoints.map((bp, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-200 leading-relaxed"
                      >
                        <Check className="w-4 h-4 text-cyan-400 mt-1 shrink-0" />
                        <span>{renderRichText(bp)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.quote && (
                  <blockquote className="glass-card rounded-2xl p-6 border-l-4 border-cyan-400 bg-white/[0.02] my-2">
                    <Quote className="w-5 h-5 text-cyan-400/70 mb-2" />
                    <p className="text-base sm:text-lg text-white font-medium leading-relaxed">
                      {renderRichText(section.quote)}
                    </p>
                  </blockquote>
                )}

                {/* Inline Section Image + Extra Photos Gallery */}
                {(section.image ||
                  (Array.isArray(section.extraImages) &&
                    section.extraImages.some((img) => img?.url?.trim()))) && (() => {
                  const allSectionImgs = [
                    ...(section.image
                      ? [
                          {
                            url: section.image,
                            alt: section.imageAlt || section.imageCaption || section.heading || 'Section visual',
                            caption: section.imageCaption || '',
                          },
                        ]
                      : []),
                    ...(Array.isArray(section.extraImages) ? section.extraImages : []).filter((img) =>
                      String(img?.url || '').trim()
                    ),
                  ];
                  const isOddMulti =
                    allSectionImgs.length > 1 && allSectionImgs.length % 2 === 1;
                  return (
                    <div
                      className={
                        allSectionImgs.length > 1
                          ? 'grid sm:grid-cols-2 gap-4 pt-2'
                          : 'pt-2'
                      }
                    >
                      {allSectionImgs.map((imgItem, imgIdx) => {
                        const spanFull = isOddMulti && imgIdx === 0;
                        return (
                          <figure
                            key={imgIdx}
                            className={`space-y-2 ${spanFull ? 'sm:col-span-2' : ''}`}
                          >
                            <div
                              className={`${
                                allSectionImgs.length > 1 && !spanFull
                                  ? 'h-48 sm:h-56'
                                  : 'h-56 sm:h-72 lg:h-[340px]'
                              } w-full rounded-2xl overflow-hidden border border-white/10 shadow-xl`}
                            >
                              <BlogCover
                                src={imgItem.url}
                                alt={imgItem.alt || imgItem.caption || section.heading || 'Article visual'}
                                category={blog.category}
                                fitMode="smart"
                                onImageClick={openLightbox}
                                sizes={
                                  allSectionImgs.length > 1 && !spanFull
                                    ? '(max-width: 768px) 100vw, 480px'
                                    : '(max-width: 1024px) 100vw, 960px'
                                }
                              />
                            </div>
                            {imgItem.caption && (
                              <figcaption className="text-xs font-mono text-slate-400 text-center">
                                {imgItem.caption}
                              </figcaption>
                            )}
                          </figure>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* Mid-Article Inline "Related Blog / Page" Internal Link Banner */}
                {section.relatedLink?.url && section.relatedLink?.label && (
                  <div className="rounded-xl bg-cyan-500/[0.06] border border-cyan-500/25 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="min-w-0">
                      <span className="font-mono uppercase tracking-wider text-cyan-400 text-[11px] mr-2">
                        Related Read:
                      </span>
                      {String(section.relatedLink.url).startsWith('/') ? (
                        <Link
                          to={section.relatedLink.url}
                          className="font-semibold text-white hover:text-cyan-300 underline decoration-cyan-400/50 underline-offset-4"
                        >
                          {section.relatedLink.label}
                        </Link>
                      ) : (
                        <a
                          href={section.relatedLink.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-white hover:text-cyan-300 underline decoration-cyan-400/50 underline-offset-4"
                        >
                          {section.relatedLink.label}
                        </a>
                      )}
                    </div>
                    <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0" />
                  </div>
                )}

                {/* Metrics / Results Row */}
                {Array.isArray(section.metrics) && section.metrics.length > 0 && (
                  <div className="grid sm:grid-cols-3 gap-4 pt-2">
                    {section.metrics.map((m, mIdx) => (
                      <div
                        key={mIdx}
                        className="glass-card rounded-2xl p-5 border border-cyan-500/20 bg-cyan-500/[0.03]"
                      >
                        <div className="font-display text-2xl sm:text-3xl font-bold text-cyan-300">
                          {m.value}
                        </div>
                        <div className="text-xs font-mono text-slate-400 mt-1">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pro Tip / Callout Box */}
                {section.callout && (
                  <div className="rounded-2xl p-5 sm:p-6 bg-amber-500/[0.06] border border-amber-400/25 flex items-start gap-3.5">
                    <Lightbulb className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                        Pro Tip
                      </div>
                      <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                        {renderRichText(section.callout)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Code / Workflow Block */}
                {section.code && (
                  <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#050810] w-full max-w-full min-w-0">
                    <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-300">
                        <Code2 className="w-3.5 h-3.5" />
                        Snippet / Config
                      </span>
                      <button
                        type="button"
                        onClick={() => copyCode(section.code, idx)}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-300 hover:text-cyan-300 cursor-pointer"
                      >
                        {copiedCodeIdx === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 text-xs sm:text-[13px] font-mono text-slate-200 overflow-x-auto leading-relaxed">
                      <code>{section.code}</code>
                    </pre>
                  </div>
                )}
              </section>
            ))
          )}
        </div>
        )}

        {/* FAQ Accordion */}
        {faqs.length > 0 && (
          <div id="blog-faqs" className="space-y-4 pt-4 scroll-mt-28">
            <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Frequently Asked Questions
            </div>
            <div className="space-y-3">
              {faqs.map((faq, fIdx) => {
                const isOpen = openFaq === fIdx;
                return (
                  <div
                    key={fIdx}
                    className="glass-card rounded-2xl border border-white/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (!isOpen && !previewMode && faq.q) {
                          emitEngagementHint('faqOpen', faq.q);
                        }
                        setOpenFaq(isOpen ? -1 : fIdx);
                      }}
                      className="w-full p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-white/[0.02]"
                    >
                      <span className="font-display text-base font-semibold text-white">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3">
                        {renderRichText(faq.a)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 8. Conclusion Summary */}
        {blog.conclusion && (
          <div id="blog-conclusion" className="glass-card rounded-2xl p-6 sm:p-8 border border-white/10 space-y-3 scroll-mt-28">
            <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Conclusion
            </div>
            {renderBodyBlocks(blog.conclusion, {
              category: blog.category,
              paragraphClassName: 'text-slate-200 text-[16px] sm:text-[17px] leading-[1.85]',
              onImageClick: openLightbox,
            })}
          </div>
        )}

        {/* E-E-A-T Sources & Citations */}
        {sources.length > 0 && (
          <div className="rounded-2xl p-5 border border-white/10 bg-white/[0.02] space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
              Sources &amp; References
            </div>
            <ul className="space-y-1 text-xs sm:text-sm text-slate-300">
              {sources.map((src, sIdx) => (
                <li key={sIdx} className="leading-relaxed">
                  • {renderRichText(src)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Custom Call to Action Band (from Document Editor) */}
        {(blog.ctaHeading || blog.ctaText || blog.ctaButtonLabel) && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-blue-500/25 bg-gradient-to-br from-blue-600/10 via-cyan-500/5 to-transparent space-y-4">
            {blog.ctaHeading && (
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                {blog.ctaHeading}
              </h3>
            )}
            {blog.ctaText && (
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {blog.ctaText}
              </p>
            )}
            {blog.ctaButtonLabel && (
              <Link
                to={
                  blog.ctaButtonUrl && String(blog.ctaButtonUrl).startsWith('/')
                    ? blog.ctaButtonUrl
                    : '/contact'
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-colors"
              >
                {blog.ctaButtonLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}

        {/* Related Resources & Internal Links */}
        {internalLinks.length > 0 && (
          <div className="glass-card rounded-2xl p-6 border border-cyan-500/20 bg-cyan-500/[0.02] space-y-4">
            <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Recommended Reading &amp; Related Pages
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {internalLinks.map((lnk, i) => {
                const isInternal = String(lnk.url || '').startsWith('/');
                const content = (
                  <>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors truncate">
                        {lnk.label}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 truncate">
                        {lnk.url}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </>
                );
                const cls =
                  'flex items-center justify-between gap-3 rounded-xl bg-[#05070B]/70 border border-white/10 hover:border-cyan-400/40 px-4 py-3 transition-colors group';
                return isInternal ? (
                  <Link key={i} to={lnk.url} className={cls}>
                    {content}
                  </Link>
                ) : (
                  <a
                    key={i}
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cls}
                  >
                    {content}
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-white/10">
            <Tag className="w-4 h-4 text-slate-500 mr-1" />
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-slate-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Author Bio Card */}
        <div className="glass-card rounded-2xl p-6 sm:p-7 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-display font-bold text-lg shrink-0 shadow-lg shadow-cyan-500/20">
            {(blog.author || 'AG')
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
              Written By
            </div>
            <div className="font-display text-lg font-bold text-white">
              {blog.author || 'Avinash Gour'}
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {blog.authorBio ||
                `${blog.authorRole || 'Founder & CEO, Infotive Solutions'} — Architecting autonomous AI agents, high-converting Webflow/MERN websites, digital marketing funnels, and video production systems for global brands.`}
            </p>
          </div>
        </div>

        {/* Fixed Bottom CTA Card */}
        <div className="glass-card rounded-3xl p-8 sm:p-10 border border-cyan-500/25 text-center space-y-4">
          <span className="inline-block text-[11px] font-mono uppercase tracking-widest text-cyan-400">
            Infotive Solutions • Next Step
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {blog.ctaHeading || 'Want this system built for your business?'}
          </h3>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
            {blog.ctaText ||
              'Talk with Avinash Gour & the Infotive Solutions team to automate workflows, launch high-converting websites, or scale growth.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold shadow-lg shadow-cyan-500/20 hover:opacity-95 transition-opacity"
            >
              Book Strategy Call <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/ai-map"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/[0.05] border border-white/15 hover:border-cyan-400/50 text-white text-sm font-medium transition-colors"
            >
              Get Free Growth Plan
            </Link>
          </div>
          </div>
        </div>
        </div>

        {/* Related Articles */}
        {!previewMode && relatedBlogs.length > 0 && (
          <div className="pt-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold text-white">More Articles</h3>
              <Link
                to="/blog"
                className="text-xs font-mono text-cyan-400 hover:underline inline-flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedBlogs.map((item) => (
                <Link
                  key={item._id || item.slug}
                  to={`/blog/${item.slug}`}
                  className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col border border-white/10 group"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <BlogCover
                      src={item.coverImage}
                      alt={item.title}
                      category={item.category}
                      className="group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <span className="text-[11px] font-mono text-cyan-400">
                        {item.category}
                      </span>
                      <h4 className="font-display text-base font-bold text-white leading-snug line-clamp-2">
                        {item.title}
                      </h4>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between pt-2 border-t border-white/5">
                      <span>{item.publishedAt}</span>
                      <span>{item.readTime}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
        {/* Sources & References end -> Lightbox modal below */}
        {zoomedImg && (
          <div
            onClick={() => setZoomedImg(null)}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setZoomedImg(null)}
              className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 cursor-pointer"
              aria-label="Close image preview"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={zoomedImg.url}
              alt={zoomedImg.alt || 'Expanded article visual'}
              onClick={(e) => e.stopPropagation()}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[84vh] w-auto h-auto rounded-2xl shadow-2xl border border-white/10 object-contain"
            />
            {zoomedImg.alt && (
              <p className="mt-3 text-xs sm:text-sm font-mono text-slate-300 text-center max-w-2xl">
                {zoomedImg.alt}
              </p>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export const BlogPage = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('tag') || searchParams.get('q') || '';
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const q = searchParams.get('tag') || searchParams.get('q') || '';
    if (q) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    const q = search.trim();
    if (q.length < 3) return;
    const timer = setTimeout(() => {
      emitEngagementHint('blogSearch', q);
    }, 900);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      fetchPublishedBlogs(force).then(({ blogs: list }) => {
        if (active) {
          setBlogs(list);
          setLoading(false);
        }
      });
    };
    load(false);

    const onSameTabUpdate = () => load(false);
    const onCrossTabUpdate = () => load(true);
    window.addEventListener('ag-blogs-updated', onSameTabUpdate);

    let bc = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('ag_blogs_sync');
        bc.onmessage = onCrossTabUpdate;
      }
    } catch {
      // ignore
    }

    return () => {
      active = false;
      window.removeEventListener('ag-blogs-updated', onSameTabUpdate);
      if (bc) bc.close();
    };
  }, []);

  const categories = useMemo(() => {
    const used = new Set(blogs.map((b) => b.category).filter(Boolean));
    return ['All', ...BLOG_CATEGORIES.filter((c) => used.has(c)), ...Array.from(used).filter((c) => !BLOG_CATEGORIES.includes(c))];
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      const catMatch = category === 'All' || b.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        (b.title || '').toLowerCase().includes(q) ||
        (b.excerpt || '').toLowerCase().includes(q) ||
        (b.category || '').toLowerCase().includes(q) ||
        (b.tags || []).some((t) => String(t).toLowerCase().includes(q))
      );
    });
  }, [blogs, search, category]);

  const showFeaturedHero = !search.trim() && category === 'All' && filtered.length > 0;
  const featured = showFeaturedHero
    ? filtered.find((b) => b.featured) || filtered[0]
    : null;
  const gridBlogs = showFeaturedHero
    ? filtered.filter((b) => b._id !== featured?._id)
    : filtered;

  return (
    <div className="pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Balanced 2-Column Hero Header */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 lg:p-10 border border-white/10 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="grid lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="hero-rise hero-delay-1 lg:col-span-7 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-xs font-mono text-slate-400">
                  <Link to="/" className="hover:text-white">Home</Link> › Learn ›{' '}
                  <span className="text-cyan-400">Blog</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
                  <BookOpen className="w-3 h-3" />
                  Avinash Gour • Infotive Solutions
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.15]">
                Practical Notes on{' '}
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  AI &amp; Business Systems
                </span>
              </h1>

              <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-2xl">
                Clear, step-by-step guides on AI agents, workflow automation, web development, and digital growth—written from what our team actually builds for clients.
              </p>
            </div>

            <div className="hero-rise hero-delay-3 lg:col-span-5 min-w-0">
              <div className="rounded-2xl bg-[#05070B]/70 border border-white/10 p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
                    <div className="font-display text-2xl font-bold text-white">
                      {blogs.length}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      Published Guides
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
                    <div className="font-display text-2xl font-bold text-cyan-400">
                      {Math.max(0, categories.length - 1)}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      Active Topics
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-400 leading-relaxed">
                  Covers AI Agents, n8n/Make Workflows, Webflow/MERN, and Performance Marketing.
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    to="/ai-map"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                  >
                    Free Growth Plan <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/use-cases"
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-cyan-400/40 text-xs font-medium text-slate-200 transition-colors"
                  >
                    Use Cases
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="glass-card rounded-2xl p-3 sm:p-4 border border-white/10 flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles, topics, or tags..."
              className="w-full bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                    : 'bg-white/[0.03] text-slate-400 border border-white/10 hover:text-white hover:border-white/25'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-card rounded-3xl h-80 animate-pulse border border-white/5" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 border border-white/10 text-center space-y-4">
            <BookOpen className="w-10 h-10 text-cyan-400/70 mx-auto" />
            <h2 className="font-display text-xl font-bold text-white">
              {blogs.length === 0 ? 'No articles published yet' : 'No matching articles found'}
            </h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              {blogs.length === 0
                ? 'New playbooks and field guides are on the way. Meanwhile, explore our live AI demos and industry use cases.'
                : 'Try clearing your search or choosing another category.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {blogs.length === 0 ? (
                <Link
                  to="/use-cases"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white"
                >
                  Explore AI Use Cases <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                  }}
                  className="px-5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs font-medium text-white hover:border-cyan-400/40 cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Featured Hero Article */}
            {featured && (
              <Link
                to={`/blog/${featured.slug}`}
                className="glass-card glass-card-hover rounded-2xl overflow-hidden border border-white/10 hover:border-cyan-400/40 transition-colors grid lg:grid-cols-12 group"
              >
                <div className="lg:col-span-5 h-52 lg:h-[265px] overflow-hidden">
                  <BlogCover
                    src={featured.coverImage}
                    alt={featured.title}
                    category={featured.category}
                    priority
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between space-y-4 min-w-0">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono">
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                        Featured
                      </span>
                      <span className="text-slate-400">{featured.category}</span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400">{featured.readTime}</span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug line-clamp-2 group-hover:text-cyan-300 transition-colors">
                      {featured.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-2">
                      {featured.excerpt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <div className="text-xs flex items-center gap-2">
                      <span className="font-semibold text-white">{featured.author || 'Avinash Gour'}</span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400 font-mono text-[11px]">{featured.publishedAt}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 group-hover:translate-x-1 transition-transform">
                      Read Article <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Uniform 3-Column Grid */}
            {gridBlogs.length > 0 && (
              <div
                key={`${category}-${search}`}
                className="animate-tab-swap grid md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {gridBlogs.map((post) => (
                  <Link
                    key={post._id || post.slug}
                    to={`/blog/${post.slug}`}
                    className="glass-card glass-card-hover rounded-3xl overflow-hidden border border-white/10 hover:border-cyan-400/40 transition-colors flex flex-col group"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <BlogCover
                        src={post.coverImage}
                        alt={post.title}
                        category={post.category}
                        className="group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
                            {post.category}
                          </span>
                          <span className="text-slate-400">{post.readTime}</span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-white leading-snug group-hover:text-cyan-300 transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs">
                        <span className="font-mono text-slate-400 text-[11px]">
                          {post.publishedAt}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-cyan-400">
                          Read <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="glass-card rounded-3xl p-8 sm:p-10 border border-cyan-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
              Work with Infotive Solutions
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Ready to automate your growth pipeline?
            </h2>
            <p className="text-sm text-slate-400 max-w-xl">
              Book a strategy call with Avinash Gour&apos;s team or request a custom Free Growth Plan tailored to your workflow.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold"
            >
              Book Strategy Call →
            </Link>
            <Link
              to="/ai-map"
              className="px-6 py-3 rounded-full bg-white/[0.05] border border-white/15 text-white text-sm font-medium hover:border-cyan-400/50"
            >
              Free Growth Plan
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BlogDetailPage = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useBlogSeo(blog);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([fetchBlogBySlug(slug), fetchPublishedBlogs()]).then(
      ([{ blog: found }, { blogs: all }]) => {
        if (!active) return;
        setBlog(found);
        setRelated(
          all.filter((b) => b.slug !== slug && b._id !== found?._id).slice(0, 3)
        );
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-32 pb-24 max-w-4xl mx-auto px-4 space-y-6">
        <div className="h-8 w-40 rounded-lg bg-white/5 animate-pulse" />
        <div className="h-14 w-full rounded-xl bg-white/5 animate-pulse" />
        <div className="aspect-[16/9] w-full rounded-3xl bg-white/5 animate-pulse" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="pt-36 pb-24 max-w-2xl mx-auto px-4 text-center space-y-5">
        <h1 className="font-display text-3xl font-bold text-white">Article not found</h1>
        <p className="text-sm text-slate-400">
          This article may have been moved, drafted, or deleted.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>
      </div>
    );
  }

  return <BlogDetailTemplate blog={blog} relatedBlogs={related} />;
};
