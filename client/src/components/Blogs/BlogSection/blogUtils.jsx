// Small helpers to keep components clean

/** Build a short preview from backend fields or first section text */
export function makeExcerpt(blog, max = 160) {
  let text = blog?.excerpt || blog?.description || blog?.intro || "";

  if (!text && Array.isArray(blog?.sections) && blog.sections[0]) {
    const s0 = blog.sections[0];

    // section main text
    const firstText = stripTags(String(s0?.text || "")).trim();

    // subheadings could be array of objects: {title, text, ...}
    let fromSubs = "";
    if (Array.isArray(s0?.subheadings) && s0.subheadings.length) {
      const firstSub = s0.subheadings.find(Boolean) || {};
      const subTitle = String(firstSub?.title || "").trim();
      const subText = stripTags(String(firstSub?.text || "")).trim();
      fromSubs = (subText || subTitle || "").trim();
    }

    text = firstText || fromSubs || s0?.heading || "";
  }

  if (!text) text = "Explore the full article on DevHive.";

  const plain = stripTags(String(text)).replace(/\s+/g, " ").trim();
  return clamp(plain, max);
}

/** Rough read time using title + headings + subheadings (title+text) + section text */
export function estimateMinutes(blog, wpm = 200) {
  const sections = Array.isArray(blog?.sections) ? blog.sections : [];

  const parts = [
    blog?.title || "",
    ...(blog?.intro ? [blog.intro] : []),
    ...sections.flatMap((s) => {
      const chunk = [];
      if (s?.heading) chunk.push(s.heading);
      if (s?.text) chunk.push(stripTags(String(s.text)));
      if (Array.isArray(s?.subheadings)) {
        s.subheadings.forEach((sh) => {
          if (sh?.title) chunk.push(String(sh.title));
          if (sh?.text) chunk.push(stripTags(String(sh.text)));
        });
      }
      return chunk;
    }),
    ...(blog?.conclusion ? [stripTags(String(blog.conclusion))] : []),
  ];

  const text = parts.join(" ").replace(/\s+/g, " ").trim();
  const words = text ? text.split(/\s+/).filter((w) => w.length > 1).length : 0;
  const mins = Math.max(1, Math.min(60, Math.round(words / Math.max(120, wpm))));
  return mins;
}

/** URL-safe slug from title (diacritics → ASCII, single dashes, trimmed) */
export function slugify(s) {
  if (!s) return "";
  return String(s)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Prefer backend's absolute URL if available; else build from path/filename */
export function getMainImage(blog) {
  if (blog?.mainImageUrl) return blog.mainImageUrl;
  return buildImgUrl(blog?.mainImage);
}

/** Prefer absolute URL if available; else build from path or filename
 * Works for both sections and subheadings objects.
 */
export function getSectionImage(any) {
  if (!any) return "";
  // try common field names on sections & subheadings
  const cand =
    any.imageUrl ||
    any.image ||
    any.img ||
    any.photo ||
    any.picture ||
    any.thumbnail ||
    any.subImage ||
    any.media ||
    any.cover;

  if (cand) return buildImgUrl(cand);

  // fallback: pick first <img src="..."> from HTML/text
  const html = String(any.text || any.html || "").trim();
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (m && m[1]) return buildImgUrl(m[1]);

  return "";
}

// optional alias for clarity when you specifically deal with subheading objects
export const getSubheadingImage = getSectionImage;

/** Generic helper if you just have a path or absolute */
export function getAnyImage(pathOrUrl) {
  if (!pathOrUrl) return "";
  return /^https?:\/\//i.test(String(pathOrUrl))
    ? String(pathOrUrl)
    : buildImgUrl(pathOrUrl);
}

/**
 * Normalize blog image path to an absolute URL.
 * Handles:
 *  - absolute URLs (http/https) -> as-is
 *  - base64 data URLs -> as-is
 *  - "/uploads/...", "uploads/...", or just "filename.jpg"
 *  - Windows backslashes -> converted
 */
export function buildImgUrl(path) {
  const RAW_BASE =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
    (typeof process !== "undefined" && process.env?.REACT_APP_API_BASE) ||
    (typeof window !== "undefined" ? window.location.origin : "http://localhost:8080");
  const API_BASE = String(RAW_BASE || "").replace(/\/+$/, ""); // trim trailing slash

  if (!path) return "";

  let p = String(path).trim().replace(/\\/g, "/");

  // already absolute or base64
  if (/^https?:\/\//i.test(p) || /^data:image\//i.test(p)) return p;

  // remove leading "./"
  if (p.startsWith("./")) p = p.slice(1);

  // if path already contains '/uploads/' somewhere, keep from that point
  const uploadsIdx = p.indexOf("/uploads/");
  if (uploadsIdx !== -1) {
    p = p.slice(uploadsIdx);
    return `${API_BASE}${p}`;
  }

  // starts with 'uploads/' (no leading slash)
  if (p.startsWith("uploads/")) return `${API_BASE}/${p}`;

  // leading slash but not uploads (e.g. /images/x.jpg)
  if (p.startsWith("/")) return `${API_BASE}${p}`;

  // otherwise assume it's just a filename saved in DB
  return `${API_BASE}/uploads/blogs/${p}`;
}

/* ---------- extras (optional but handy) ---------- */

// Clamp with word-boundary preference; Unicode-safe
export function clamp(str, n) {
  const arr = [...String(str)]; // iterates by code points
  if (arr.length <= n) return arr.join("");
  const cut = arr.slice(0, n).join("");
  const space = cut.lastIndexOf(" ");
  return (space > 40 ? cut.slice(0, space) : cut) + "…";
}

// Strip all HTML tags (basic)
export function stripTags(html) {
  return String(html).replace(/<[^>]*>/g, "");
}

// If DOMPurify present, sanitize; else return as-is (useful for detail page)
export function safeHtml(html) {
  const h = String(html ?? "");
  try {
    const hasPurify = typeof window !== "undefined" && window.DOMPurify;
    return hasPurify ? window.DOMPurify.sanitize(h) : h;
  } catch {
    return h;
  }
}

// Format createdAt like “Sep 9, 2025”
export function formatDate(d) {
  if (!d) return "";
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(d));
  } catch {
    return "";
  }
}

// A generic shortener (chars) for UI labels etc.
export function shorten(s, n = 40) {
  const x = String(s || "");
  return x.length > n ? x.slice(0, n - 1) + "…" : x;
}
