// AddLesson.jsx — JSON submit (URLs only), flat modules, any video preview
import React, { useEffect, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "./AddLesson.css";
import axios from "axios";

const API_BASE = "http://localhost:8080";
const LESSONS_BASE = `${API_BASE}/api/lessons`;        // ✅ matches app.use("/lessons", lessonRoutes)
const COURSES_BASE = `${API_BASE}/admin/courses`;

function uid(i) { return `s${i + 1}`; }

// flat course.modules[] -> list
function normalizeModulesFromCourse(course) {
  if (!course || !Array.isArray(course.modules)) return [];
  return course.modules.map((m) => ({
    id: m._id,
    name: m.name,
    level: m.level,
    label: `${m.name} (${m.level})`,
  }));
}

// YouTube vs direct video
const detectVideo = (url) => {
  if (!url) return { kind: "none", src: "" };
  const u = url.trim();
  const ytWatch = u.match(/youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/i);
  const ytShare = u.match(/youtu\.be\/([a-zA-Z0-9_-]+)/i);
  if (ytWatch) return { kind: "youtube", src: `https://www.youtube.com/embed/${ytWatch[1]}` };
  if (ytShare) return { kind: "youtube", src: `https://www.youtube.com/embed/${ytShare[1]}` };
  return { kind: "video", src: u };
};

export default function AddLesson() {
  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    courseId: "",
    moduleId: "",
    order: 1,
    heading: "",
    notes: "",
    video: "", // URL (optional)
    sections: [
      {
        clientId: uid(0),
        content: "",
        codeSnippet: "",
        image: "", // URL (optional)
      },
    ],
  });

  // load courses
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await axios.get(COURSES_BASE);
        const arr = Array.isArray(res.data) ? res.data : (res.data?.items || []);
        setCourses(arr);
      } catch (e) {
        console.error(e);
        alert("Failed to load courses");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // on course change → modules
  useEffect(() => {
    if (!formData.courseId) {
      setModules([]);
      setFormData((p) => ({ ...p, moduleId: "" }));
      return;
    }
    const selected = courses.find((c) => (c._id || c.id) === formData.courseId) || null;
    setModules(normalizeModulesFromCourse(selected));
    setFormData((p) => ({ ...p, moduleId: "" }));
  }, [formData.courseId, courses]);

  // basic input
  const onBasicChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "order" ? Number(value) : value,
    }));
  };

  // section helpers
  const setSection = (idx, patch) => {
    setFormData((prev) => {
      const next = [...prev.sections];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, sections: next };
    });
  };
  const addSection = () => {
    setFormData((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        { clientId: uid(prev.sections.length), content: "", codeSnippet: "", image: "" },
      ],
    }));
  };
  const deleteSection = (idx) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
  };

  // submit (JSON only)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.courseId || !formData.moduleId || !formData.heading.trim()) {
      alert("courseId, moduleId, and heading are required.");
      return;
    }

    const payload = {
      courseId: formData.courseId,
      moduleId: formData.moduleId,          // module subdoc ObjectId (string)
      order: formData.order ?? 0,
      heading: formData.heading.trim(),
      video: (formData.video || "").trim(), // URL (optional)
      notes: formData.notes || "",
      sections: (formData.sections || []).map((s) => ({
        content: s.content || "",
        codeSnippet: s.codeSnippet || "",
        image: (s.image || "").trim(),      // URL (optional)
      })),
    };

    try {
      setSaving(true);
      await axios.post(`${LESSONS_BASE}/add`, payload, {
        headers: { "Content-Type": "application/json" },
      });
      alert("✅ Lesson saved successfully!");

      // reset
      setFormData({
        courseId: "",
        moduleId: "",
        order: 1,
        heading: "",
        notes: "",
        video: "",
        sections: [{ clientId: uid(0), content: "", codeSnippet: "", image: "" }],
      });
      setModules([]);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Request failed";
      console.error("Save lesson error:", err?.response || err);
      alert("❌ " + msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="lesson-form-container">
      <h2>Add New Lesson</h2>

      {loading ? (
        <p>Loading…</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <label>Course</label>
          <select name="courseId" value={formData.courseId} onChange={onBasicChange} required>
            <option value="">-- Select Course --</option>
            {courses.map((c) => (
              <option key={c._id || c.id} value={c._id || c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <label>Module</label>
          <select
            name="moduleId"
            value={formData.moduleId}
            onChange={onBasicChange}
            required
            disabled={!modules.length}
          >
            <option value="">-- Select Module --</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <label>Order</label>
          <input type="number" name="order" min={1} value={formData.order} onChange={onBasicChange} />

          <label>Heading</label>
          <input type="text" name="heading" value={formData.heading} onChange={onBasicChange} />

          <label>Video URL (optional)</label>
          <input
            type="url"
            name="video"
            value={formData.video}
            placeholder="https://youtu.be/... or https://cdn.example.com/video.mp4"
            onChange={onBasicChange}
          />
          {formData.video?.trim() && (() => {
            const v = detectVideo(formData.video);
            if (v.kind === "youtube") {
              return (
                <iframe
                  width="100%"
                  height="360"
                  src={v.src}
                  title="Video"
                  allowFullScreen
                  style={{ border: 0, marginTop: 8 }}
                />
              );
            }
            if (v.kind === "video") {
              return (
                <video
                  src={v.src}
                  controls
                  width="100%"
                  height="360"
                  style={{ marginTop: 8, background: "#000" }}
                />
              );
            }
            return null;
          })()}

          <h3>Sections</h3>
          {formData.sections.map((s, idx) => (
            <div key={s.clientId} className="section-block">
              <div className="section-meta">
                <strong>Section #{idx + 1}</strong> <small>(id: {s.clientId})</small>
              </div>

              <label>Content (optional)</label>
              <ReactQuill
                value={s.content}
                onChange={(v) => setSection(idx, { content: v })}
              />

              <label>Code Snippet (optional)</label>
              <textarea
                value={s.codeSnippet}
                onChange={(e) => setSection(idx, { codeSnippet: e.target.value })}
              />

              <label>Image URL (optional)</label>
              <input
                type="url"
                placeholder="https://example.com/image.png"
                value={s.image}
                onChange={(e) => setSection(idx, { image: e.target.value })}
              />
              {s.image?.trim() && (
                <img
                  src={s.image.trim()}
                  alt="Preview"
                  width="150"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                  style={{ marginTop: 8 }}
                />
              )}

              {formData.sections.length > 1 && (
                <button type="button" onClick={() => deleteSection(idx)} className="danger">
                  Delete Section
                </button>
              )}
            </div>
          ))}

          <button type="button" className="add-section-btn" onClick={addSection}>
            + Add Section
          </button>

          <label>Notes (optional)</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={onBasicChange}
          />

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Lesson"}
          </button>
        </form>
      )}
    </div>
  );
}
