export const BLOG_CATEGORIES = [
  'AI & Automation',
  'Web Development',
  'Digital Marketing',
  'Video Production',
  'Case Notes',
  'Growth Strategy',
];

export const optimizeImageUrl = (url, width = 960, quality = 82) => {
  const raw = String(url || '').trim();
  if (!raw) return '';

  // Auto-convert Pexels photo webpage URL -> direct Pexels CDN image
  const pexelsPageMatch = raw.match(/pexels\.com\/photo\/[^/]*-(\d+)\/?/i);
  if (pexelsPageMatch && !raw.includes('images.pexels.com')) {
    const id = pexelsPageMatch[1];
    return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
  }

  // Auto-convert Google Drive share links -> direct lh3 image
  const driveMatch = raw.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveMatch) {
    return `https://lh3.googleusercontent.com/d/${driveMatch[1]}=w${width}`;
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
    if (!localStorage.getItem(SEED_CLEANED_KEY)) {
      const onlyReal = parsed.filter((b) => !String(b?._id || '').startsWith('seed-'));
      localStorage.setItem(LOCAL_BLOGS_KEY, JSON.stringify(onlyReal));
      localStorage.setItem(SEED_CLEANED_KEY, '1');
      return onlyReal;
    }
    return parsed;
  } catch {
    return [];
  }
};

const notifyBlogsChanged = () => {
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
  try {
    localStorage.setItem(LOCAL_BLOGS_KEY, JSON.stringify(blogs));
  } catch {
    // ignore storage errors
  }
  notifyBlogsChanged();
};

export const fetchPublishedBlogs = async () => {
  const localPublished = readLocalStore().filter((b) => b.status === 'published');
  try {
    const res = await fetch('/api/blogs');
    if (res.ok) {
      const data = await res.json();
      const serverBlogs = Array.isArray(data.blogs) ? data.blogs : [];
      if (serverBlogs.length > 0) {
        return { blogs: serverBlogs, source: data.storageMode || 'server' };
      }
      // If server has 0 blogs but user created local-mode blogs, show them
      if (localPublished.some((b) => String(b._id || '').startsWith('blog-'))) {
        return { blogs: localPublished, source: 'local' };
      }
      return { blogs: [], source: data.storageMode || 'server' };
    }
  } catch {
    // fallback below when backend is unreachable
  }
  return { blogs: localPublished, source: 'local' };
};

export const fetchAllBlogsAdmin = async () => {
  const token = getStoredToken();
  const localAll = readLocalStore();
  try {
    const res = await fetch('/api/blogs?all=true', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      const serverBlogs = Array.isArray(data.blogs) ? data.blogs : [];
      if (serverBlogs.length > 0) {
        writeLocalStore(serverBlogs);
        return { blogs: serverBlogs, source: data.storageMode || 'server' };
      }
      if (localAll.some((b) => String(b._id || '').startsWith('blog-'))) {
        return { blogs: localAll, source: 'local' };
      }
      writeLocalStore([]);
      return { blogs: [], source: data.storageMode || 'server' };
    }
    if (res.status === 401 && token && !token.startsWith('local-')) {
      return { blogs: [], unauthorized: true, source: 'server' };
    }
  } catch {
    // fallback below when backend is unreachable
  }
  return { blogs: localAll, source: 'local' };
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

export const adminLogin = async (email, password) => {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.token) {
      setStoredToken(data.token);
      return { ok: true, admin: data.admin, storageMode: data.storageMode || 'server' };
    }
    if (res.status === 401) {
      return { ok: false, error: data.error || 'Invalid email or password.' };
    }
  } catch {
    // allow local preview fallback only when backend server is unreachable
  }

  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (normalizedEmail === 'admin@infotivesolutions.com' && password === 'Admin@12345') {
    const localToken = `local-${Date.now()}`;
    setStoredToken(localToken);
    return {
      ok: true,
      admin: { email: normalizedEmail, name: 'Avinash Gour', role: 'Admin' },
      storageMode: 'local',
    };
  }
  return { ok: false, error: 'Invalid email or password.' };
};

export const verifyAdminSession = async () => {
  const token = getStoredToken();
  if (!token) return { valid: false };
  if (token.startsWith('local-')) {
    return {
      valid: true,
      admin: { email: 'admin@infotivesolutions.com', name: 'Avinash Gour', role: 'Admin' },
      storageMode: 'local',
    };
  }
  try {
    const res = await fetch('/api/admin/verify', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      return { valid: true, admin: data.admin, storageMode: data.storageMode || 'server' };
    }
    if (res.status === 401) {
      setStoredToken('');
      return { valid: false };
    }
  } catch {
    return { valid: false };
  }
  return { valid: false };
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
        const current = readLocalStore();
        const next = editingId
          ? current.map((b) => (b._id === editingId || b._id === saved._id ? saved : b))
          : [saved, ...current.filter((b) => b._id !== saved._id)];
        writeLocalStore(next);
        return { ok: true, blog: saved, storageMode: data.storageMode || 'server' };
      }
      const errData = await res.json().catch(() => ({}));
      return { ok: false, error: errData.error || 'Failed to save blog.' };
    } catch {
      // fall through to local save
    }
  }

  const current = readLocalStore();
  const now = new Date().toISOString();
  if (editingId) {
    let updated = null;
    const next = current.map((b) => {
      if (b._id === editingId) {
        updated = { ...b, ...payload, updatedAt: now };
        return updated;
      }
      return b;
    });
    if (!updated) {
      updated = { _id: editingId, ...payload, views: 0, createdAt: now, updatedAt: now };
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
    slug: uniqueSlug,
    views: 0,
    createdAt: now,
    updatedAt: now,
  };
  writeLocalStore([created, ...current]);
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
    } catch {
      // fall through to local delete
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
