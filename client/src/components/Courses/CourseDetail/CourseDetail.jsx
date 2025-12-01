import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchCourseById } from "../Coursecard/courseApi";
import "./CourseDetail.css";

const THEME = "#ff6a00";

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const data = await fetchCourseById(id);
        if (!ignore) setCourse(data);
      } catch {
        if (!ignore) setErr("Couldn't load course.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => (ignore = true);
  }, [id]);

  if (loading) return <section className="cd wrap">Loading…</section>;
  if (err || !course) return <section className="cd wrap">{err || "Not found"}</section>;

  // ✅ Group modules by level
  const groupedLevels = {};
  (course.modules || []).forEach((m) => {
    if (!groupedLevels[m.level]) groupedLevels[m.level] = [];
    groupedLevels[m.level].push(m);
  });

  // ✅ Collect topics from all modules
  const topics = Array.from(
    new Set((course.modules || []).flatMap((m) => m.topics || []))
  );

  return (
    <section className="cd wrap">
      {/* ===== TOP SECTION ===== */}
      <header className="cd-top">
        <div className="cd-info">
          <h1 className="cd-title">{course.title}</h1>
          <p className="cd-desc">{course.description}</p>

          
        </div>

        {course.imageUrl && (
          <div className="cd-hero">
            <img src={course.imageUrl} alt={course.title} />
          </div>
        )}
      </header>

      {/* ===== LEVELS + MODULES ===== */}
      <section className="cd-levels">
        {Object.entries(groupedLevels).map(([lvl, mods], li) => (
          <div key={li} className="level-block">
            <h2 className="level-title" style={{ color: THEME }}>
              {lvl} Level
            </h2>

            <div className="cd-mods">
              {mods.map((m, mi) => (
                <article className="mod-card" key={mi}>
                  <div className="mod-head">
                    <span className="mod-num" style={{ background: THEME }}>
                      {String(mi + 1).padStart(2, "0")}
                    </span>

                    <div className="mod-main">
                      <h3 className="mod-title">{m.name || `Module ${mi + 1}`}</h3>
                      {m.description && <p className="mod-desc">{m.description}</p>}

                      {/* ✅ show module topics here */}
                      {Array.isArray(m.topics) && m.topics.length > 0 && (
                        <div className="mod-topics">
                          {m.topics.map((topic, ti) => (
                            <span key={ti} className="topic-chip">
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {(m.projects || []).length > 0 && (
                    <>
                      <h4 className="proj-heading">Projects</h4>
                      <ul className="proj-list">
                        {m.projects.map((p, pj) => (
                          <li key={pj} className="proj-item">
                            <div>{p.name || `Project ${pj + 1}`}</div>

                            {/* ✅ optional: show project topics too */}
                            {Array.isArray(p.topics) && p.topics.length > 0 && (
                              <div className="proj-topics">
                                {p.topics.map((t, ti) => (
                                  <span key={ti} className="topic-chip">{t}</span>
                                ))}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <footer className="cd-foot">
        <Link to="/course" className="back" style={{ color: THEME }}>
          ← Back to Courses
        </Link>
      </footer>
    </section>
  );
}
