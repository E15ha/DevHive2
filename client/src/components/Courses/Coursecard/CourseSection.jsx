import React, { useEffect, useState } from "react";
import { fetchCourses } from "./courseApi";
import CourseCard from "./CourseCard";
import "./Courses.css";

export default function CourseSection() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const data = await fetchCourses();
        if (!ignore) setCourses(data);
      } catch (e) {
        if (!ignore) setErr("Couldn't load courses.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => (ignore = true);
  }, []);

  return (
    <section className="courses-section"> {/* match your courses CSS section */}
      {err && <div className="error">{err}</div>}

      <div className="courses-grid">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="course-card skeleton">
                <div className="course-thumb skeleton-thumb"></div>
                <div className="course-details">
                  <div className="course-title skeleton-title"></div>
                  <div className="course-description skeleton-desc"></div>
                </div>
              </div>
            ))
          : courses.map((c) => <CourseCard key={c._id} course={c} />)}
      </div>
    </section>
  );
}
