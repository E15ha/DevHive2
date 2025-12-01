// src/components/Userpanel/Tutorial/TutorialSidebar/TutorialSidebar.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import "./TutorialSidebar.css";
import devhiveLogo from "../../../../assets/logo.png";

export default function TutorialSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  // 🧭 Get course/module info from navigation state
  const { courseId, moduleId, currentModule = "HTML" } = location.state || {};

  const [topics, setTopics] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔄 Fetch lessons dynamically for this module
  useEffect(() => {
    const fetchLessons = async () => {
      try {
        if (!courseId || !moduleId) {
          console.warn("Missing courseId/moduleId in sidebar");
          setLoading(false);
          return;
        }

        const res = await fetch(
          `http://localhost:8080/lessons?courseId=${courseId}&moduleId=${moduleId}`
        );
        const data = await res.json();

        setTopics(
          data.map((lesson) => ({
            id: lesson._id,
            label: lesson.heading,
          }))
        );
        setActiveId(data[0]?._id || null);
      } catch (err) {
        console.error("Error fetching lessons for sidebar:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLessons();
  }, [courseId, moduleId]);

  if (loading) {
    return (
      <aside className="ts-wrap">
        <div className="ts-headrow">
          <button className="ts-back" onClick={() => navigate(-1)}>
            <FiArrowLeft size={20} />
          </button>
        </div>
        <div className="ts-brand">
          <img src={devhiveLogo} alt="DevHive Logo" className="ts-logo" />
          <div className="ts-title">DevHive</div>
          <div className="ts-sub">Loading lessons...</div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="ts-wrap">
      {/* Top Bar */}
      <div className="ts-headrow">
        <button className="ts-back" onClick={() => navigate(-1)}>
          <FiArrowLeft size={20} />
        </button>
      </div>

      {/* Brand / Module Header */}
      <div className="ts-brand">
        <img src={devhiveLogo} alt="DevHive Logo" className="ts-logo" />
        <div>
          <div className="ts-title">DevHive</div>
          <div className="ts-sub">
            {currentModule} • {topics.length}{" "}
            {topics.length === 1 ? "Lesson" : "Lessons"}
          </div>
        </div>
      </div>

      {/* Lessons List */}
      <nav className="ts-nav" aria-label="Chapters">
        {topics.length === 0 ? (
          <p className="ts-empty">No lessons found</p>
        ) : (
          topics.map((t) => (
            <button
              key={t.id}
              className={`ts-item ${activeId === t.id ? "is-active" : ""}`}
              onClick={() => {
                setActiveId(t.id);
                navigate("/tutorial", {
                  state: { courseId, moduleId, selectedLessonId: t.id },
                });
              }}
            >
              {t.label}
            </button>
          ))
        )}
      </nav>
    </aside>
  );
}
