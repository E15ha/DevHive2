// src/components/Courses/Coursecard/courseApi.js
import { buildImgUrl } from "./courseUtils";

// Generic fetch helper
async function apiFetch(path) {
  const API_BASE =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
    (typeof process !== "undefined" && process.env?.REACT_APP_API_BASE) ||
    "http://localhost:8080";

  const res = await fetch(`${API_BASE}${path}`);

  if (!res.ok) {
    const text = await res.text();
    console.error(`API Error ${res.status} on ${path}`, text);
    throw new Error(`HTTP ${res.status} on ${path}`);
  }

  const text = await res.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

// Fetch all courses
export async function fetchCourses() {
  const data = await apiFetch("/admin/courses"); // your backend route
  const list = Array.isArray(data) ? data : [];
  return list.map((c) => ({
    ...c,
    image: buildImgUrl(c.image), // converts image path to full URL
  }));
}
// Fetch single course by id
export async function fetchCourseById(id) {
  const data = await apiFetch(`/admin/courses/${id}`);
  if (!data) return null;

  // Normalize image and module images
  const image = buildImgUrl(data.image || data.imageUrl);
  const modules = (data.modules || []).map((m) => ({
    ...m,
    image: buildImgUrl(m.image),
    projects: (m.projects || []).map((p) => ({
      ...p,
      image: buildImgUrl(p.image),
    })),
  }));

  return { ...data, image, modules };
}
