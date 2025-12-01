// components/AddCourse.jsx
import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { FiPlus, FiTrash2, FiImage, FiClock, FiBookOpen, FiX, FiLayers } from "react-icons/fi";
import "react-toastify/dist/ReactToastify.css";
import "./AddCourse.css";

/* ---------- TagInput ---------- */
const TagInput = ({ values, onChange, placeholder = "Type and press Enter", maxLen = 60 }) => {
  const [draft, setDraft] = useState("");
  const commit = () => {
    const v = draft.trim();
    if (!v) return;
    if (v.length > maxLen) return;
    if (values.includes(v)) { setDraft(""); return; }
    onChange([...values, v]);
    setDraft("");
  };
  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); commit(); }
    else if (e.key === "Backspace" && !draft && values.length) {
      onChange(values.slice(0, -1));
    }
  };
  const removeAt = (i) => onChange(values.filter((_, idx) => idx !== i));
  return (
    <div className="tag-input">
      {values.map((t, i) => (
        <span key={i} className="tag">
          {t}
          <button type="button" className="tag-x" onClick={() => removeAt(i)} aria-label="remove">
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
/* ---------- /TagInput ---------- */

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const emptyProject = () => ({
  name: "",
  description: "",
  duration: "",
  topics: [],
  imageFile: null,
  imagePreview: "",
});

const emptyModule = (moduleLevel = "Beginner") => ({
  name: "",
  description: "",
  level: moduleLevel,
  imageFile: null,
  imagePreview: "",
  topics: [],
  projects: [emptyProject()],
});

const AddCourse = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseLevel, setCourseLevel] = useState("Beginner"); // OVERALL COURSE LEVEL
  const [coverImage, setCoverImage] = useState(null);

  // flat modules (no levels[])
  const [modules, setModules] = useState([emptyModule("Beginner")]);

  const setModuleField = (mi, patch) => {
    setModules((prev) => {
      const next = [...prev];
      next[mi] = { ...next[mi], ...patch };
      return next;
    });
  };

  const addModule = () => setModules((prev) => [...prev, emptyModule(courseLevel)]);
  const removeModule = (mi) =>
    setModules((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== mi) : prev));

  const onModuleImage = (mi, file) => {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setModuleField(mi, { imageFile: file, imagePreview: preview });
  };

  const setProjectField = (mi, pi, patch) => {
    setModules((prev) => {
      const next = [...prev];
      const projs = [...next[mi].projects];
      projs[pi] = { ...projs[pi], ...patch };
      next[mi] = { ...next[mi], projects: projs };
      return next;
    });
  };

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

  const onProjectImage = (mi, pi, file) => {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setProjectField(mi, pi, { imageFile: file, imagePreview: preview });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("description", description.trim());
      fd.append("level", courseLevel);
      if (coverImage) fd.append("image", coverImage);

      // clean modules payload
      const cleanModules = modules.map((m) => ({
        name: m.name.trim(),
        description: m.description.trim(),
        level: m.level,
        image: "",
        topics: (m.topics || []).map((t) => t.trim()).filter(Boolean),
        projects: (m.projects || []).map((p) => ({
          name: p.name.trim(),
          description: p.description.trim(),
          duration: p.duration.trim(),
          topics: (p.topics || []).map((t) => t.trim()).filter(Boolean),
          image: "",
        })),
      }));

      fd.append("modules", JSON.stringify(cleanModules));

      // attach images with flat fieldnames
      modules.forEach((m, mi) => {
        if (m.imageFile) fd.append(`module_${mi}_image`, m.imageFile);
        (m.projects || []).forEach((p, pi) => {
          if (p.imageFile) fd.append(`module_${mi}_project_${pi}_image`, p.imageFile);
        });
      });

      const res = await axios.post("http://localhost:8080/admin/courses", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Course added successfully!");

      // reset
      setTitle("");
      setDescription("");
      setCourseLevel("Beginner");
      setCoverImage(null);
      setModules([emptyModule("Beginner")]);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Failed to add course!");
    }
  };

  return (
    <div className="add-course-container">
      <form onSubmit={handleSubmit} className="add-course-form">
        <h2>Add New Course</h2>

        <label className="label">Course Title</label>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />

        <label className="label">Course Description</label>
        <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} required />

        <div className="row two">
          <div>
            <label className="label">Course Level</label>
            <select className="input" value={courseLevel} onChange={(e) => setCourseLevel(e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Course Cover Image</label>
            <label className="file-label">
              <FiImage /> Choose Image
              <input type="file" accept="image/*" onChange={(e) => setCoverImage(e.target.files?.[0] || null)} />
            </label>
          </div>
        </div>

        <h3 className="section-title"><FiLayers /> Modules</h3>

        {modules.map((m, mi) => (
          <div key={mi} className="module-block">
            <div className="module-badge">
              <span className="badge">{mi + 1}</span>
              {modules.length > 1 && (
                <button type="button" className="icon-btn-danger" onClick={() => removeModule(mi)} title="Delete module">
                  <FiTrash2 />
                </button>
              )}
            </div>

            <label className="label">Module Name</label>
            <input className="input" value={m.name} onChange={(e) => setModuleField(mi, { name: e.target.value })} required />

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
                <select className="input" value={m.level} onChange={(e) => setModuleField(mi, { level: e.target.value })}>
                  {LEVELS.map((l) => (<option key={l} value={l}>{l}</option>))}
                </select>
              </div>
            </div>

            <label className="label">Module Image</label>
            <div className="row">
              <label className="file-label">
                <FiImage /> Upload
                <input type="file" accept="image/*" onChange={(e) => onModuleImage(mi, e.target.files?.[0])} />
              </label>
              {m.imagePreview && <img className="thumb" src={m.imagePreview} alt="module" />}
            </div>

            <h4 className="small-title">Topics</h4>
            <TagInput
              values={m.topics || []}
              onChange={(arr) => setModuleField(mi, { topics: arr })}
              placeholder="Add topic…"
            />

            <h4 className="small-title">Projects</h4>
            {(m.projects || []).map((p, pi) => (
              <div key={pi} className="project-block">
                <div className="project-head">
                  <span className="badge">{pi + 1}</span>
                  <button type="button" className="icon-btn-danger" onClick={() => removeProject(mi, pi)} title="Delete project">
                    <FiTrash2 />
                  </button>
                </div>

                <label className="label">Project Name</label>
                <input className="input" value={p.name} onChange={(e) => setProjectField(mi, pi, { name: e.target.value })} />

                <label className="label">Project Description</label>
                <textarea className="input" value={p.description} onChange={(e) => setProjectField(mi, pi, { description: e.target.value })} />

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
                      <FiImage /> Upload
                      <input type="file" accept="image/*" onChange={(e) => onProjectImage(mi, pi, e.target.files?.[0])} />
                    </label>
                  </div>
                  {p.imagePreview && <img className="thumb" src={p.imagePreview} alt="project" />}
                </div>

                <h5 className="small-title with-icon-title">
                  <FiBookOpen /> <span>Project Topics</span>
                </h5>
                <TagInput
                  values={p.topics || []}
                  onChange={(arr) => setProjectField(mi, pi, { topics: arr })}
                  placeholder="Add project topic…"
                />
              </div>
            ))}

            <button type="button" className="btn-orange btn-wide" onClick={() => addProject(mi)}>
              + Add Project
            </button>
          </div>
        ))}

        <div className="row">
          <button type="button" className="btnn-orange" onClick={addModule}>
            <FiPlus style={{ marginRight: 6 }} /> Add Another Module
          </button>
        </div>

        <button type="submit" className="btn-orange btn-wide">Save Course</button>
      </form>
    </div>
  );
};

export default AddCourse;
