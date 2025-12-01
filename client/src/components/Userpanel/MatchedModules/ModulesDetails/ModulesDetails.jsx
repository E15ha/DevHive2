import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./ModulesDetails.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

export default function ModuleDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setErr("");

        const token = localStorage.getItem("token");
        const resp = await axios.get(`${API_BASE}/admin/modules/${id}`, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (!cancelled) setData(resp.data);
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          const status = e?.response?.status;
          setErr(
            status === 404
              ? "Module not found."
              : e?.response?.data?.message || "Failed to load module details."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <div className="md-container">Loading...</div>;
  if (err) return <div className="md-container error">{err}</div>;
  if (!data) return <div className="md-container">No data.</div>;

  const course = data?.course || {};
  const moduleObj = data?.module || {};

  return (
    <div className="md-container">

      {/* ===== Module: main heading ===== */}
      <h1 className="md-module-heading"> Module name: {moduleObj.name}</h1>


      {/* ===== Module details ===== */}
      <div className="md-module">
        {moduleObj.imageUrl && (
          <img
            src={moduleObj.imageUrl}
            alt={moduleObj.name || "Module"}
            className="md-module-img"
          />
        )}

        {moduleObj.description && (
          <p className="md-module-desc">{moduleObj.description}</p>
        )}

        {Array.isArray(moduleObj.topics) && moduleObj.topics.length > 0 && (
          <div className="md-topics">
            <h3>Topics Covered</h3>
            <ul>
              {moduleObj.topics.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* ===== Projects ===== */}
      {/* ===== Projects (image card + content card, side-by-side) ===== */}
{Array.isArray(moduleObj.projects) && moduleObj.projects.length > 0 && (
  <section className="md-projects">
    <h2>Projects</h2>

    <div className="md-project-split-list">
      {moduleObj.projects.map((p, idx) => (
        <article
          key={p.id}
          className={`md-project-split ${idx % 2 ? "is-odd" : ""}`}
          aria-label={p.name}
        >
          {/* LEFT: image card */}
          <div className="md-project-media-card">
            {p.imageUrl ? (
              <img
                src={p.imageUrl}
                alt={p.name}
                className="md-project-media"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="md-project-media-fallback">No image</div>
            )}
          </div>

          {/* RIGHT: content card */}
          <div className="md-project-content-card">
            <h3 className="md-project-title">{p.name}</h3>

            {p.description && (
              <p className="md-project-desc">{p.description}</p>
            )}

            {p.duration && (
              <span className="md-project-duration">⏱ {p.duration}</span>
            )}

            {Array.isArray(p.topics) && p.topics.length > 0 && (
              <>
                <h4 className="md-project-subheading">Topics Covered</h4>
                <ul className="md-project-topics">
                  {p.topics.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </article>
      ))}
    </div>
  </section>
)}
    </div>
  );
}
