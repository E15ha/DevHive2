// src/pages/Admin/EditLesson.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "../AddLesson/AddLesson.css";

const API_BASE =
  import.meta?.env?.VITE_API_BASE?.replace(/\/+$/, "") || "http://localhost:8080";
const LESSONS_BASE = `${API_BASE}/api/lessons`;
const COURSES_BASE = `${API_BASE}/api/admin/courses`;


const emptySection = () => ({ content: "", codeSnippet: "", image: "", _file: null, _preview: "" });

const EditLesson = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    courseId: "",
    moduleId: "",
    order: 1,
    heading: "",
    video: "",
    notes: "",
    sections: [emptySection()],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  const token = useMemo(() => localStorage.getItem("token") || "", []);

  // find course by id
  const getCourseById = (cid) =>
    (courses || []).find((c) => String(c._id || c.id) === String(cid));

  // flattened module options for selected course
  const moduleOptions = useMemo(() => {
    const c = getCourseById(formData.courseId);
    if (!c) return [];
    const out = [];
    // flat
    if (Array.isArray(c.modules)) {
      for (const m of c.modules) out.push({ _id: m._id, name: m.name || "Untitled" });
    }
    // nested
    if (Array.isArray(c.levels)) {
      for (const lvl of c.levels) {
        for (const m of lvl.modules || []) {
          out.push({
            _id: m._id,
            name: m.name || "Untitled",
          });
        }
      }
    }
    return out;
  }, [formData.courseId, courses]);

  // Fetch courses once
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(COURSES_BASE, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        const data = await res.json();
        const arr = Array.isArray(data) ? data : data?.items || [];
        setCourses(arr);
      } catch (e) {
        console.error("Courses load error:", e);
      }
    })();
  }, [token]);

  // Fetch existing lesson
  useEffect(() => {
    (async () => {
      setLoading(true);
      setErrMsg("");
      try {
        const res = await fetch(`${LESSONS_BASE}/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        if (!res.ok) {
          const t = await res.json().catch(() => ({}));
          throw new Error(t?.message || `HTTP ${res.status}`);
        }
        const data = await res.json();

        // Normalize courseId in case it is populated object
        const cid = typeof data.courseId === "object" ? data.courseId?._id : data.courseId;

        setFormData({
          courseId: cid || "",
          moduleId: data.moduleId || "",
          order: data.order || 1,
          heading: data.heading || "",
          video: data.video || "", // URL only (backend images-only filter, video kept as URL)
          notes: data.notes || "",
          sections:
            (data.sections || []).length
              ? data.sections.map((s) => ({
                  content: s.content || "",
                  codeSnippet: s.codeSnippet || "",
                  image: s.image || "",     // server path (e.g., /uploads/lessons/..)
                  _preview: s.imageUrl || "", // absolute preview
                  _file: null,
                }))
              : [emptySection()],
        });
      } catch (e) {
        console.error("Fetch lesson error:", e);
        setErrMsg(e.message || "Failed to load lesson");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // if course changes, also clear moduleId (to force fresh selection)
    if (name === "courseId") {
      setFormData((p) => ({ ...p, courseId: value, moduleId: "" }));
      return;
    }
    setFormData((p) => ({ ...p, [name]: value }));
  };

  // Update a section field
  const handleSectionChange = (index, field, value) => {
    setFormData((p) => {
      const sections = [...p.sections];
      sections[index] = { ...sections[index], [field]: value };
      return { ...p, sections };
    });
  };

  // Image file change for a section (creates preview)
  const handleSectionImageFile = (index, file) => {
    setFormData((p) => {
      const sections = [...p.sections];
      const next = { ...(sections[index] || emptySection()) };
      next._file = file || null;
      next.image = next.image || ""; // keep existing server path unless overridden later
      next._preview = file ? URL.createObjectURL(file) : next._preview;
      sections[index] = next;
      return { ...p, sections };
    });
  };

  const addSection = () => {
    setFormData((p) => ({ ...p, sections: [...p.sections, emptySection()] }));
  };

  const removeSection = (idx) => {
    setFormData((p) => {
      const secs = [...p.sections];
      secs.splice(idx, 1);
      return { ...p, sections: secs.length ? secs : [emptySection()] };
    });
  };

  const anyFiles = useMemo(
    () => formData.sections.some((s) => s?._file instanceof File),
    [formData.sections]
  );

  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  const submitJSON = async () => {
    const payload = {
      courseId: formData.courseId,
      moduleId: formData.moduleId,
      order: Number(formData.order) || 1,
      heading: formData.heading,
      video: formData.video, // URL
      notes: formData.notes,
      sections: formData.sections.map((s) => ({
        content: s.content,
        codeSnippet: s.codeSnippet,
        image: s.image, // keep server path or external URL
      })),
    };

    const res = await fetch(`${LESSONS_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeader },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const t = await res.json().catch(() => ({}));
      throw new Error(t?.message || `HTTP ${res.status}`);
    }
    return res.json();
  };

  const submitMultipart = async () => {
    // When we have any files, backend expects:
    // - sections as JSON string (without images)
    // - files named: section_<i>_image
    const fd = new FormData();
    fd.append("courseId", formData.courseId);
    fd.append("moduleId", formData.moduleId);
    fd.append("order", String(Number(formData.order) || 1));
    fd.append("heading", formData.heading);
    fd.append("video", formData.video || "");
    fd.append("notes", formData.notes || "");

    const sectionsForJSON = formData.sections.map((s) => ({
      content: s.content || "",
      codeSnippet: s.codeSnippet || "",
      image: s._file ? "" : (s.image || ""), // let file override; keep existing path if no file
    }));
    fd.append("sections", JSON.stringify(sectionsForJSON));

    formData.sections.forEach((s, i) => {
      if (s?._file instanceof File) {
        fd.append(`section_${i}_image`, s._file);
      }
    });

    const res = await fetch(`${LESSONS_BASE}/${id}`, {
      method: "PUT",
      headers: { ...authHeader }, // DO NOT set Content-Type; browser sets boundary
      body: fd,
    });
    if (!res.ok) {
      const t = await res.json().catch(() => ({}));
      throw new Error(t?.message || `HTTP ${res.status}`);
    }
    return res.json();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrMsg("");
    try {
      const data = await (anyFiles ? submitMultipart() : submitJSON());
      // optional: toast
      alert("✅ Lesson updated successfully!");
      navigate("/admin/all-lessons");
      return data;
    } catch (err) {
      console.error("Update error:", err);
      setErrMsg(err.message || "Failed to update lesson");
      alert(`❌ ${err.message || "Failed to update lesson"}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="lesson-form-container"><p>Loading lesson…</p></div>;
  }

  return (
    <div className="lesson-form-container">
      <h2 className="form-title">✏️ Edit Lesson</h2>

      {errMsg ? (
        <div className="error-banner" style={{ marginBottom: 12 }}>
          {errMsg}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="lesson-form">
        {/* Course */}
        <label>Select Course</label>
        <select
          name="courseId"
          value={formData.courseId}
          onChange={handleChange}
          required
        >
          <option value="">— Select course —</option>
          {courses.map((c) => (
            <option key={c._id || c.id} value={c._id || c.id}>
              {c.title}
            </option>
          ))}
        </select>

        {/* Module */}
        <label>Select Module</label>
        <select
          name="moduleId"
          value={formData.moduleId}
          onChange={handleChange}
          required
          disabled={!formData.courseId}
        >
          <option value="">— Select module —</option>
          {moduleOptions.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name}
            </option>
          ))}
        </select>

        {/* Order */}
        <label>Step Order</label>
        <input
          type="number"
          name="order"
          min={1}
          value={formData.order}
          onChange={handleChange}
          required
        />

        {/* Heading */}
        <label>Lesson Heading</label>
        <input
          type="text"
          name="heading"
          value={formData.heading}
          onChange={handleChange}
          required
        />

        {/* Sections */}
        <h3>Sections</h3>
        {formData.sections.map((section, idx) => (
          <div key={idx} className="section-block">
            <div className="section-head">
              <strong>Section {idx + 1}</strong>
              <button
                type="button"
                className="remove-section"
                onClick={() => removeSection(idx)}
                style={{ marginLeft: "auto" }}
              >
                Remove
              </button>
            </div>

            <label>Content</label>
            <ReactQuill
              theme="snow"
              value={section.content}
              onChange={(value) => handleSectionChange(idx, "content", value)}
            />

            <label>Code Snippet</label>
            <textarea
              value={section.codeSnippet}
              onChange={(e) => handleSectionChange(idx, "codeSnippet", e.target.value)}
              placeholder="Optional code…"
              rows={6}
            />

            <label>Image (URL)</label>
            <input
              type="text"
              value={section.image}
              onChange={(e) => handleSectionChange(idx, "image", e.target.value)}
              placeholder="Keep existing URL/path or paste new one"
            />

            <div className="image-file-row" style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div>
                <label style={{ display: "block" }}>Or Upload Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSectionImageFile(idx, e.target.files?.[0] || null)}
                />
                <small>Accepted: jpg, png, webp, gif (≤20MB)</small>
              </div>

              {/* Preview */}
              {(section._preview || section.image) && (
                <div className="img-preview" style={{ marginLeft: "auto" }}>
                  <img
                    src={section._preview || section.image}
                    alt={`section-${idx}`}
                    style={{ width: 120, height: 80, objectFit: "cover", borderRadius: 6, border: "1px solid #eee" }}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
        <button type="button" onClick={addSection} style={{ marginBottom: 16 }}>
          ➕ Add Section
        </button>

        {/* Video as URL */}
        <label>Video (URL, optional)</label>
        <input
          type="url"
          name="video"
          value={formData.video}
          onChange={handleChange}
          placeholder="https://youtube.com/... or direct URL"
        />

        {/* Notes */}
        <label>Notes (Optional)</label>
        <textarea
          name="notes"
          rows="3"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Any internal notes…"
        />

        <button type="submit" className="save-btn" disabled={saving}>
          {saving ? "Saving…" : "Update Lesson"}
        </button>
      </form>
    </div>
  );
};

export default EditLesson;
