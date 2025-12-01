// EditCourse.jsx  (DROP-IN REPLACE)
// Works with: POST/PUT /admin/courses  (flat modules + course level)

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import {
  FiPlus, FiTrash2, FiImage, FiClock, FiBookOpen, FiX,
  FiSave, FiArrowLeft, FiLayers
} from "react-icons/fi";
import "react-toastify/dist/ReactToastify.css";
import "./AddCourse.css";

const API_BASE = "http://localhost:8080";
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

/* ========= TagInput ========= */
const TagInput = ({ values, onChange, placeholder = "Type and press Enter" }) => {
  const [draft, setDraft] = useState("");
  const commit = () => {
    const v = (draft || "").trim();
    if (!v) return;
    if ((values || []).includes(v)) { setDraft(""); return; }
    onChange([...(values || []), v]);
    setDraft("");
  };
  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); commit(); }
    else if (e.key === "Backspace" && !draft && (values || []).length) {
      onChange(values.slice(0, -1));
    }
  };
  return (
    <div className="tag-input">
      {(values || []).map((t, i) => (
        <span key={i} className="tag">
          {t}
          <button type="button" className="tag-x" onClick={() => onChange(values.filter((_, idx) => idx !== i))}>
            <FiX size={14} />
          </button>
        </span>
      ))}
      <input
        className="tag-draft"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commit}
        placeholder={placeholder}
      />
    </div>
  );
};
/* ========= /TagInput ========= */

const emptyProject = () => ({
  name: "", description: "", duration: "", topics: [],
  imageFile: null, imagePath: "", imagePreview: ""
});

const emptyModule = (lvl = "Beginner") => ({
  name: "", description: "", level: lvl, topics: [],
  imageFile: null, imagePath: "", imagePreview: "",
  projects: [emptyProject()]
});

export default function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [courseLevel, setCourseLevel] = useState("Beginner");
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [coverImagePreview, setCoverImagePreview] = useState("");

  const [modules, setModules] = useState([emptyModule("Beginner")]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /* ------------------- Load existing course ------------------- */
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE}/admin/courses/${id}`);
        const c = res.data || {};
        setTitle(c.title || "");
        setDescription(c.description || "");
        setCourseLevel(c.level || "Beginner");

        // course cover: controller returns image (public path) and imageUrl (absolute) for course
        const coverUrl = c.imageUrl || (c.image ? `${API_BASE}${c.image}` : "");
        setCoverImagePreview(coverUrl);

        // modules: controller returns modules[].image as public path. Build previews.
        const mapped = (c.modules || []).map((m) => ({
          name: m.name || "",
          description: m.description || "",
          level: m.level || "Beginner",
          topics: m.topics || [],
          imageFile: null,
          imagePath: m.image || "",
          imagePreview: m.image ? `${API_BASE}${m.image}` : "",
          projects: (m.projects || []).map((p) => ({
            name: p.name || "",
            description: p.description || "",
            duration: p.duration || "",
            topics: p.topics || [],
            imageFile: null,
            imagePath: p.image || "",
            imagePreview: p.image ? `${API_BASE}${p.image}` : "",
          })),
        }));
        setModules(mapped.length ? mapped : [emptyModule(c.level || "Beginner")]);
      } catch (e) {
        console.error(e);
        toast.error("❌ Failed to load course");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  /* ------------------- Helpers ------------------- */
  const setModuleField = (mi, patch) => {
    setModules((prev) => {
      const next = [...prev];
      next[mi] = { ...next[mi], ...patch };
      return next;
    });
  };

  const setProjectField = (mi, pi, patch) => {
    setModules((prev) => {
      const next = [...prev];
      const projs = [...next[mi].projects];
      projs[pi] = { ...projs[pi], ...patch };
      next[mi].projects = projs;
      return next;
    });
  };

  const addModule = () => setModules((prev) => [...prev, emptyModule(courseLevel)]);
  const removeModule = (mi) =>
    setModules((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== mi) : prev));

  const addProject = (mi) =>
    setModules((prev) => {
      const next = [...prev];
      next[mi].projects = [...next[mi].projects, emptyProject()];
      return next;
    });

  const removeProject = (mi, pi) =>
    setModules((prev) => {
      const next = [...prev];
      const projs = [...next[mi].projects];
      projs.splice(pi, 1);
      next[mi].projects = projs.length ? projs : [emptyProject()];
      return next;
    });

  const onCoverImage = (file) => {
    if (!file) return;
    setCoverImageFile(file);
    setCoverImagePreview(URL.createObjectURL(file));
  };

  const onModuleImage = (mi, file) => {
    if (!file) return;
    setModuleField(mi, { imageFile: file, imagePreview: URL.createObjectURL(file) });
  };

  const onProjectImage = (mi, pi, file) => {
    if (!file) return;
    setProjectField(mi, pi, { imageFile: file, imagePreview: URL.createObjectURL(file) });
  };

  /* ------------------- Submit ------------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("description", description.trim());
      fd.append("level", courseLevel);
      if (coverImageFile) fd.append("image", coverImageFile);

      // clean modules payload for JSON field
      const cleanModules = modules.map((m) => ({
        name: m.name.trim(),
        description: m.description.trim(),
        level: m.level,
        image: m.imageFile ? "" : (m.imagePath || ""), // keep old path if no new upload
        topics: (m.topics || []).map((t) => t.trim()).filter(Boolean),
        projects: (m.projects || []).map((p) => ({
          name: p.name.trim(),
          description: p.description.trim(),
          duration: p.duration.trim(),
          topics: (p.topics || []).map((t) => t.trim()).filter(Boolean),
          image: p.imageFile ? "" : (p.imagePath || ""),
        })),
      }));
      fd.append("modules", JSON.stringify(cleanModules));

      // append new images following backend fieldnames
      modules.forEach((m, mi) => {
        if (m.imageFile) fd.append(`module_${mi}_image`, m.imageFile);
        (m.projects || []).forEach((p, pi) => {
          if (p.imageFile) fd.append(`module_${mi}_project_${pi}_image`, p.imageFile);
        });
      });

      await axios.put(`${API_BASE}/admin/courses/${id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("✅ Course updated successfully!");
      setTimeout(() => navigate("/admin/courses"), 800);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "❌ Failed to update course");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading…</p>;

  return (
    <div className="add-course-container">
      <form onSubmit={handleSubmit} className="add-course-form">
        <button type="button" className="btn-orange" onClick={() => navigate(-1)}>
          <FiArrowLeft style={{ marginRight: 6 }} /> Back
        </button>
        <h2>Edit Course</h2>

        <label className="label">Course Title</label>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />

        <label className="label">Course Description</label>
        <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} required />

        <div className="row two">
          <div>
            <label className="label">Course Level</label>
            <select className="input" value={courseLevel} onChange={(e) => setCourseLevel(e.target.value)}>
              {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Cover Image</label>
            <label className="file-label">
              <FiImage /> {coverImagePreview ? "Replace" : "Upload"}
              <input type="file" accept="image/*" onChange={(e) => onCoverImage(e.target.files?.[0])} />
            </label>
            {coverImagePreview && <img className="thumb" src={coverImagePreview} alt="cover" />}
          </div>
        </div>

        <h3 className="section-title"><FiLayers /> Modules</h3>
        {modules.map((m, mi) => (
          <div key={mi} className="module-block">
            <div className="module-badge">
              <span className="badge">{mi + 1}</span>
              {modules.length > 1 && (
                <button
                  type="button"
                  className="icon-btn-danger"
                  onClick={() => removeModule(mi)}
                  title="Delete module"
                >
                  <FiTrash2 />
                </button>
              )}
            </div>

            <label className="label">Module Name</label>
            <input
              className="input"
              value={m.name}
              onChange={(e) => setModuleField(mi, { name: e.target.value })}
              required
            />

            <div className="row two">
              <div>
                <label className="label">Module Description</label>
                <textarea
                  className="input"
                  value={m.description}
                  onChange={(e) => setModuleField(mi, { description: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Module Level</label>
                <select
                  className="input"
                  value={m.level}
                  onChange={(e) => setModuleField(mi, { level: e.target.value })}
                >
                  {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <label className="label">Module Image</label>
            <div className="row">
              <label className="file-label">
                <FiImage /> {m.imagePreview ? "Replace" : "Upload"}
                <input type="file" accept="image/*" onChange={(e) => onModuleImage(mi, e.target.files?.[0])} />
              </label>
              {m.imagePreview && <img className="thumb" src={m.imagePreview} alt="module" />}
            </div>

            <h4 className="small-title">Topics</h4>
            <TagInput
              values={m.topics}
              onChange={(arr) => setModuleField(mi, { topics: arr })}
              placeholder="Add topic…"
            />

            <h4 className="small-title">Projects</h4>
            {(m.projects || []).map((p, pi) => (
              <div key={pi} className="project-block">
                <div className="project-head">
                  <span className="badge">{pi + 1}</span>
                  <button
                    type="button"
                    className="icon-btn-danger"
                    onClick={() => removeProject(mi, pi)}
                    title="Delete project"
                  >
                    <FiTrash2 />
                  </button>
                </div>

                <label className="label">Project Name</label>
                <input
                  className="input"
                  value={p.name}
                  onChange={(e) => setProjectField(mi, pi, { name: e.target.value })}
                />

                <label className="label">Project Description</label>
                <textarea
                  className="input"
                  value={p.description}
                  onChange={(e) => setProjectField(mi, pi, { description: e.target.value })}
                />

                <div className="row two">
                  <div className="with-icon">
                    <FiClock />
                    <input
                      className="input"
                      value={p.duration}
                      onChange={(e) => setProjectField(mi, pi, { duration: e.target.value })}
                      placeholder="Duration (e.g., 2 weeks)"
                    />
                  </div>
                  <div>
                    <label className="label">Project Image</label>
                    <label className="file-label">
                      <FiImage /> {p.imagePreview ? "Replace" : "Upload"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => onProjectImage(mi, pi, e.target.files?.[0])}
                      />
                    </label>
                  </div>
                  {p.imagePreview && <img className="thumb" src={p.imagePreview} alt="proj" />}
                </div>

                <h5 className="small-title with-icon-title">
                  <FiBookOpen /> <span>Project Topics</span>
                </h5>
                <TagInput
                  values={p.topics}
                  onChange={(arr) => setProjectField(mi, pi, { topics: arr })}
                  placeholder="Add project topic…"
                />
              </div>
            ))}

            <button type="button" className="btn-orange btn-wide" onClick={() => addProject(mi)}>
              <FiPlus style={{ marginRight: 6 }} /> Add Project
            </button>
          </div>
        ))}

        <div className="row">
          <button type="button" className="btn-orange" onClick={addModule}>
            <FiPlus style={{ marginRight: 6 }} /> Add Another Module
          </button>
        </div>

        <button type="submit" className="btn-orange btn-wide" disabled={saving}>
          <FiSave style={{ marginRight: 6 }} /> {saving ? "Saving…" : "Save Changes"}
        </button>
      </form>

      <ToastContainer position="top-center" autoClose={2000} />
    </div>
  );
}
