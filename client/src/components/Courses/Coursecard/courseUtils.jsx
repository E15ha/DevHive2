// src/components/Courses/Coursecard/courseUtils.js
export function buildImgUrl(path) {
  const API_BASE =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
    (typeof process !== "undefined" && process.env?.REACT_APP_API_BASE) ||
    "http://localhost:8080";

  if (!path) return "";

  let p = String(path).trim().replace(/\\/g, "/");

  if (/^https?:\/\//i.test(p) || /^data:image\//i.test(p)) return p;
  if (p.startsWith("./")) p = p.slice(1);

  const uploadsIdx = p.indexOf("/uploads/");
  if (uploadsIdx !== -1) {
    p = p.slice(uploadsIdx);
    return `${API_BASE}${p}`;
  }

  if (p.startsWith("uploads/")) return `${API_BASE}/${p}`;
  if (p.startsWith("/")) return `${API_BASE}${p}`;

  return `${API_BASE}/uploads/courses/${p}`;
}

// ✅ Export a normalize function
export function normalizeCourseImage(course) {
  if (!course?.image) return "";
  return buildImgUrl(course.image);
}
