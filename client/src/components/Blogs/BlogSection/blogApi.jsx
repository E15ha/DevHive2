// Blog API utils
export const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
  (typeof process !== "undefined" && process.env?.REACT_APP_API_BASE) ||
  (typeof window !== "undefined" ? window.location.origin : "");

// ✅ Guard trailing/leading slashes
const apiUrl = (path = "") => {
  const base = String(API_BASE || "").replace(/\/+$/, ""); // trim trailing slash
  const p = `/${String(path).replace(/^\/+/, "")}`;        // ensure single leading slash
  return `${base}${p}`;
};

// ✅ Normalize relative/filename to full URL
export function normalizeBlogImage(p) {
  if (!p) return "";
  let s = String(p).trim().replace(/\\/g, "/");
  if (/^https?:\/\//i.test(s)) return s;
  if (s.includes("/uploads/")) return `${API_BASE}${s}`;
  if (s.startsWith("uploads/")) return `${API_BASE}/${s}`;
  if (s.startsWith("/")) return `${API_BASE}${s}`;
  return `${API_BASE}/uploads/blogs/${s}`;
}

// ✅ Generic fetch wrapper (works with FormData or JSON)
export async function apiFetch(
  path,
  { method = "GET", body, headers, withCredentials = false, signal } = {}
) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const res = await fetch(apiUrl(path), {
    method,
    headers: {
      Accept: "application/json",
      ...(body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    credentials: withCredentials ? "include" : "same-origin",
    signal,
  });

  const raw = await res.text();
  if (!res.ok) {
    console.error(`API Error ${res.status} on ${path}`, raw);
    throw new Error(`HTTP ${res.status} on ${path}`);
  }
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return raw;
  }
}

// ✅ Normalize one blog object
const normalizeBlog = (b) => {
  const mainImage = b.mainImageUrl || normalizeBlogImage(b.mainImage || "");
  const sections = Array.isArray(b.sections)
    ? b.sections.map((s) => ({
        ...s,
        image: s.imageUrl || normalizeBlogImage(s.image || ""), // prefer absolute if present
      }))
    : [];
  return { ...b, mainImage, sections };
};

// ✅ Fetch blogs (supports filters/pagination) — ❌ tag हटा दिया
export async function fetchBlogs({
  page,
  limit,
  search,
  raw = false,
  withCredentials = false,
  signal,
} = {}) {
  const params = new URLSearchParams();
  if (page) params.set("page", String(page));
  if (limit) params.set("limit", String(limit));
  if (search) params.set("search", search);

  const qs = params.toString();
  const data = await apiFetch(`/api/blogs${qs ? `?${qs}` : ""}`, {
    withCredentials,
    signal,
  });

  if (Array.isArray(data)) {
    const results = data.map(normalizeBlog);
    return raw
      ? { page: 1, limit: results.length, total: results.length, results }
      : results;
  }

  if (data && Array.isArray(data.results)) {
    const results = data.results.map(normalizeBlog);
    return raw ? { ...data, results } : results;
  }

  return raw ? { page: 1, limit: 0, total: 0, results: [] } : [];
}

// ✅ Fetch single blog by ID
export async function fetchBlogById(id, { withCredentials = false, signal } = {}) {
  const data = await apiFetch(`/api/blogs/${id}`, { withCredentials, signal });
  return normalizeBlog(data || {});
}

// ✅ Fetch single blog by slug
export async function fetchBlogBySlug(slug, { withCredentials = false, signal } = {}) {
  const data = await apiFetch(`/api/blogs/slug/${encodeURIComponent(slug)}`, {
    withCredentials,
    signal,
  });
  return normalizeBlog(data || {});
}
