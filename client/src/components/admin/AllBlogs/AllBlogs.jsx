import React, { useEffect, useState } from "react";
import "./AllBlogs.css";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

/* --- helpers --- */
const pickList = (data) =>
  Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : [];

const toISODate = (d) => {
  try {
    return d ? new Date(d).toLocaleDateString() : "—";
  } catch {
    return "—";
  }
};

export default function AllBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/api/blogs");
      const list = pickList(res?.data);
      setBlogs(list);
    } catch (err) {
      console.error(err?.response?.data || err.message);
      toast.error("❌ Failed to load blogs");
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this blog?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/blogs/${id}`);
      toast.success("🗑 Blog deleted successfully");
      fetchBlogs();
    } catch (err) {
      console.error(err?.response?.data || err.message);
      toast.error("❌ Failed to delete blog");
    }
  };

  const handleEdit = (blog) => {
  const blogId = blog._id || blog.id;
  if (!blogId) {
    toast.error("Invalid blog id");
    return;
  }
  navigate(`/admin/edit-blogs/${blog._id}`);// ✅ match karega
};


  return (
    <div className="all-blogs">
      <h2>All Blogs</h2>

      {loading ? (
        <p className="status-msg">Loading...</p>
      ) : (
        <table className="blog-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Sections</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {!Array.isArray(blogs) || blogs.length === 0 ? (
              <tr>
                <td colSpan="4" className="status-msg">
                  No blogs found.
                </td>
              </tr>
            ) : (
              blogs.map((blog) => (
                <tr key={blog._id || blog.id}>
                  <td className="truncate">{blog.title || "Untitled"}</td>
                  <td className="nowrap">{blog.sections?.length || 0}</td>
                  <td className="actions">
                    <button
                      className="edit-btn"
                      title="Edit"
                      onClick={() => handleEdit(blog)}
                    >
                      <FaEdit /> Edit
                    </button>
                    <button
                      className="delete-btn"
                      title="Delete"
                      onClick={() => handleDelete(blog._id || blog.id)}
                    >
                      <FaTrashAlt /> Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      <ToastContainer position="top-center" autoClose={2000} />
    </div>
  );
}
