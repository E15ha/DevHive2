import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AllProjects.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaEdit, FaTrash } from "react-icons/fa";

const AllProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // modal state
  const [editing, setEditing] = useState(null); // project object with indices
  const [form, setForm] = useState({ name: "", description: "", duration: "" });

  const fetchProjects = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get("http://localhost:8080/admin/projects", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProjects(res.data.results || res.data || []);
    } catch (err) {
      toast.error("❌ Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || "",
      description: p.description || "",
      duration: p.duration || "",
    });
  };

  const submitEdit = async () => {
    if (!editing) return;
    const token = localStorage.getItem("token");
    try {
      await axios.put(
        "http://localhost:8080/admin/projects",
        {
          courseId: editing.courseId,
          moduleIndex: editing.moduleIndex,
          projectIndex: editing.projectIndex,
          name: form.name,
          description: form.description,
          duration: form.duration,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("✅ Project updated");
      setEditing(null);
      fetchProjects();
    } catch (e) {
      toast.error("❌ Update failed");
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm("Delete this project?")) return;
    const token = localStorage.getItem("token");
    try {
      await axios.delete("http://localhost:8080/admin/projects", {
        headers: { Authorization: `Bearer ${token}` },
        data: {
          courseId: p.courseId,
          moduleIndex: p.moduleIndex,
          projectIndex: p.projectIndex,
        },
      });
      toast.success("🗑 Project deleted");
      fetchProjects();
    } catch (e) {
      toast.error("❌ Delete failed");
    }
  };

  return (
    <div className="all-projects">
      <h2>All Projects</h2>

      {loading ? (
        <p className="status-msg">Loading...</p>
      ) : projects.length === 0 ? (
        <p className="status-msg">No projects found.</p>
      ) : (
        <table className="project-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Duration</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((proj, i) => (
              <tr key={`${proj.courseId}-${proj.moduleIndex}-${proj.projectIndex}-${i}`}>
                <td className="nowrap">{proj.name || "—"}</td>
                <td className="truncate">{proj.description || "—"}</td>
                <td className="nowrap">{proj.duration || "—"}</td>
                <td className="actions">
                  <button className="edit-btn" onClick={() => openEdit(proj)}>
                    <FaEdit /> Edit
                  </button>
                  <button className="delete-btn" onClick={() => handleDelete(proj)}>
                    <FaTrash /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {editing && (
        <div className="edit-modal">
          <h3>Edit Project</h3>

          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Project name"
          />

          <input
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            placeholder="Duration (e.g., 2 weeks)"
          />

          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Description"
          />

          <div className="modal-actions">
            <button className="edit-btn" onClick={submitEdit}>
              <FaEdit /> Save
            </button>
            <button className="delete-btn" onClick={() => setEditing(null)}>
              <FaTrash /> Cancel
            </button>
          </div>
        </div>
      )}

      <ToastContainer position="top-center" autoClose={2000} />
    </div>
  );
};

export default AllProjects;
