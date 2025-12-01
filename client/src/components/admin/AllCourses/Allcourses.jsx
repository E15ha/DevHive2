// AllCourses.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AllCourses.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaEdit, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:8080";

const AllCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE}/admin/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to fetch courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE}/admin/courses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("🗑 Course deleted successfully!");
      fetchCourses();
    } catch (err) {
      console.error(err);
      toast.error("❌ Could not delete course");
    }
  };

  const handleEditClick = (course) => {
    navigate(`/admin/courses/${course._id}/edit`);
  };

  // --- Helpers for backward compatibility (old levels[] data) ---
  const getCourseLevel = (c) => {
    // new flat shape
    if (c.level) return c.level;
    // old nested shape (pick unique names)
    if (Array.isArray(c.levels) && c.levels.length) {
      const unique = [...new Set(c.levels.map((l) => l?.name).filter(Boolean))];
      return unique.length ? unique.join(", ") : "—";
    }
    return "—";
  };

  const getModuleNames = (c) => {
    // new flat shape
    if (Array.isArray(c.modules) && c.modules.length) {
      return c.modules.map((m) => m?.name).filter(Boolean).join(", ") || "—";
    }
    // old nested shape
    if (Array.isArray(c.levels) && c.levels.length) {
      const names = c.levels.flatMap((lvl) => (lvl.modules || []).map((m) => m?.name));
      return names.filter(Boolean).join(", ") || "—";
    }
    return "—";
  };

  return (
    <div className="all-courses">
      <h2>All Registered Courses</h2>

      {loading ? (
        <p className="status-msg">Loading...</p>
      ) : courses.length === 0 ? (
        <p className="status-msg">No courses found.</p>
      ) : (
        <table className="course-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Modules</th>
              <th>Description</th>
              <th>Level</th> {/* ✅ overall course level */}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course._id}>
                <td>{course.title}</td>
                <td>{getModuleNames(course)}</td>
                <td>{course.description}</td>
                <td>{getCourseLevel(course)}</td> {/* ✅ now shows course.level */}
                <td className="actions">
                  <button
                    className="edit-btn"
                    onClick={() => handleEditClick(course)}
                    title="Edit course"
                  >
                    <FaEdit /> Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(course._id)}
                    title="Delete course"
                  >
                    <FaTrash /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ToastContainer position="top-center" autoClose={2000} />
    </div>
  );
};

export default AllCourses;
