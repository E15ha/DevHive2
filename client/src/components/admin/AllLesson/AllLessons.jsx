// src/pages/Admin/AllLessons.jsx

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrash } from "react-icons/fa";
import axios from "axios";
import "./AllLessons.css";

const API_BASE =
  import.meta?.env?.VITE_API_BASE?.replace(/\/+$/, "") ||
  "http://localhost:8080";
const LESSONS_BASE = `${API_BASE}/api/lessons`;
const COURSES_BASE = `${API_BASE}/admin/courses`;

export default function AllLessons() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");
  const navigate = useNavigate();

  const getId = (v) => (v && typeof v === "object" ? v._id : v);

  const courseTitleById = useMemo(() => {
    const m = new Map();
    (courses || []).forEach((c) => m.set(String(c._id || c.id), c.title));
    return m;
  }, [courses]);

  const getCourseById = (cid) =>
    (courses || []).find((c) => String(c._id || c.id) === String(cid));

  // module info: returns { name, level }
  const getModuleInfo = (cId, mId) => {
    if (!cId || !mId) return { name: "—", level: "—" };
    const course = getCourseById(cId);
    if (!course) return { name: "—", level: "—" };
    const mid = String(mId);

    let mod = null;

    if (Array.isArray(course.modules)) {
      mod = course.modules.find((m) => String(m._id) === mid);
    } else if (Array.isArray(course.levels)) {
      for (const lvl of course.levels) {
        const found = (lvl.modules || []).find((m) => String(m._id) === mid);
        if (found) {
          mod = found;
          break;
        }
      }
    }

    return {
      name: mod?.name || "—",
      level: mod?.level || "—",
    };
  };

  useEffect(() => {
    (async () => {
      try {
        setErrMsg("");
        const res = await axios.get(COURSES_BASE);
        const arr = Array.isArray(res.data) ? res.data : res.data?.items || [];
        setCourses(arr);
      } catch (e) {
        const msg =
          e?.response?.data?.message || e.message || "Failed to load courses";
        console.error("Failed to load courses:", msg);
        setErrMsg(msg);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        setErrMsg("");
        const url = courseId
          ? `${LESSONS_BASE}/by-course/${courseId}`
          : `${LESSONS_BASE}`;
        const res = await axios.get(url);
        const data = Array.isArray(res.data)
          ? res.data
          : res.data?.results || [];
        setLessons(data || []);
      } catch (e) {
        const msg =
          e?.response?.data?.message || e.message || "Failed to fetch lessons";
        console.error("Failed to fetch lessons:", msg);
        setLessons([]);
        setErrMsg(msg);
      } finally {
        setLoading(false);
      }
    })();
  }, [courseId]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lesson?")) return;
    try {
      await axios.delete(`${LESSONS_BASE}/${id}`);
      setLessons((prev) => prev.filter((l) => l._id !== id));
    } catch (e) {
      const msg =
        e?.response?.data?.message || e.message || "Failed to delete lesson";
      console.error("Delete error:", msg);
      alert(msg);
    }
  };

  const handleEdit = (id) => navigate(`/admin/edit-lesson/${id}`);

  const getCourseTitleDisplay = (lesson) => {
    if (
      lesson?.courseId &&
      typeof lesson.courseId === "object" &&
      lesson.courseId.title
    ) {
      return lesson.courseId.title;
    }
    return courseTitleById.get(String(getId(lesson.courseId))) || "—";
  };

  return (
    <div className="all-lessons-container">
      <div className="toolbar">
        <h2>All Lessons</h2>

        <select
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          style={{ marginLeft: "auto", minWidth: 260 }}
        >
          <option value="">All lessons</option>
          {courses.map((c) => (
            <option key={c._id || c.id} value={c._id || c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      {errMsg && !loading && <div className="error-banner">{errMsg}</div>}

      {loading ? (
        <p>Loading lessons...</p>
      ) : (
        <table className="lesson-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Heading</th>
              <th>Course</th>
              <th>Module</th>
              <th>Level</th> {/* ✅ new column */}
              <th style={{ width: 100 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lessons.length ? (
              lessons.map((l) => {
                const cid = getId(l.courseId);
                const moduleInfo = getModuleInfo(cid, l.moduleId);
                return (
                  <tr key={l._id}>
                    <td>{l.order}</td>
                    <td>{l.heading}</td>
                    <td>{getCourseTitleDisplay(l)}</td>
                    <td>{moduleInfo.name}</td>
                    <td className={
  moduleInfo.level
    ? `level-${moduleInfo.level.toLowerCase()}`
    : ''
}>
  {moduleInfo.level || '—'}
</td>

                    <td className="actions">
                      <FaEdit
                        className="icon-btn edit-icon"
                        title="Edit"
                        onClick={() => handleEdit(l._id)}
                      />
                      <FaTrash
                        className="icon-btn delete-icon"
                        title="Delete"
                        onClick={() => handleDelete(l._id)}
                      />
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No lessons found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
