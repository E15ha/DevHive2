import React, { useEffect, useState } from "react";
import "./courses.css";
import { FaStar } from "react-icons/fa";
import axios from "axios";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");

  // Fetch courses from backend
 useEffect(() => {
  axios
    .get("http://localhost:8080/admin/courses")
    .then((res) => {
      setCourses(res.data);
      setFiltered(res.data);
    })
    .catch((err) => {
      console.log("Failed to fetch courses:", err);
    });
}, []);


  // Apply category filter
  const applyFilter = (category) => {
    setActiveFilter(category);

    if (category === "All") {
      setFiltered(courses);
    } else {
      const data = courses.filter((c) =>
        c.title.toLowerCase().includes(category.toLowerCase()) ||
        c.description.toLowerCase().includes(category.toLowerCase())
      );
      setFiltered(data);
    }
  };

  return (
    <section className="courses-section">
      <div className="courses-header">
        <div className="left-header">
          <span className="tag">Course List</span>
          <h2 className="courses-title">
            Perfect Online Courses<br />to Boost Your Career
          </h2>
        </div>

        {/* FILTER OPTIONS */}
        <div className="courses-filters">
          <span
            className={activeFilter === "All" ? "active" : ""}
            onClick={() => applyFilter("All")}
          >
            See All
          </span>

          <span
            className={activeFilter === "HTML" ? "active" : ""}
            onClick={() => applyFilter("html")}
          >
            HTML
          </span>

          <span
            className={activeFilter === "CSS" ? "active" : ""}
            onClick={() => applyFilter("css")}
          >
            CSS
          </span>

          <span
            className={activeFilter === "JavaScript" ? "active" : ""}
            onClick={() => applyFilter("javascript")}
          >
            JavaScript
          </span>

          <span
            className={activeFilter === "React" ? "active" : ""}
            onClick={() => applyFilter("react")}
          >
            React
          </span>
        </div>
      </div>

      <div className="course-grid">
        {filtered.map((course) => (
          <div className="course-card" key={course._id}>
            <img src={course.imageUrl} alt={course.title} />

            <div className="COURSE-tag">{course.level}</div>

            <div className="course-details">
              <div className="course-meta">
                <span>{course.modules?.length || 0} Modules</span>
                <span>{course.modules?.reduce((a, m) => a + (m.projects?.length || 0), 0)} Projects</span>
              </div>

              <h3>{course.title}</h3>
              <p className="course-desc">{course.description.slice(0, 80)}...</p>

              <div className="price">
                <span className="free">Free</span>
              </div>

              <div className="insstructor">
                <span>DevHive Team</span>
                <span className="stars">
                  <FaStar /> 4.8
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Courses;
