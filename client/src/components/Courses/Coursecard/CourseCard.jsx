import React from "react";
import { normalizeCourseImage } from "./courseUtils";
import { Link } from "react-router-dom";

// Arrow icon for "Read More"
const ArrowIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ marginLeft: 6 }}>
    <path
      d="M13 5l7 7-7 7M5 12h14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CourseCard = ({ course }) => {
  if (!course) return null;

  const img = normalizeCourseImage(course);

  // Overall course level (string)
  const overallLevel = course.level ? course.level.trim() : "";

  // Nested levels array
  const nestedLevels = Array.from(
    new Set(
      (course.levels || [])
        .map((l) => (l?.name || "").trim())
        .filter(Boolean)
    )
  );

  // Build tags array (overall + nested)
  const levelTags = [];
  if (overallLevel) levelTags.push(overallLevel);
  nestedLevels.forEach((lvl) => {
    if (!levelTags.includes(lvl)) levelTags.push(lvl);
  });

  return (
    <article className="course-card">
      <div className="course-thumb">
        {img ? (
          <img
            src={img}
            alt={course.title || "Course Image"}
            className="course-image"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const fallback = document.createElement("div");
              fallback.className = "course-img-fallback";
              fallback.textContent = "DevHive";
              e.currentTarget.parentNode.appendChild(fallback);
            }}
          />
        ) : (
          <div className="course-img-fallback">DevHive</div>
        )}

        {/* Level tags */}
        <div className="course-tags">
          {levelTags.length > 0
            ? levelTags.map((ln, i) => (
                <span key={i} className="course-tag">
                  {ln}
                </span>
              ))
            : <span className="course-tag">Level</span>}
        </div>
      </div>

      <div className="course-details">
        <h3 className="course-title">{course.title}</h3>
        <p className="course-description">{course.description}</p>

        <div className="course-divider" />

        <div className="course-meta">
          <span>{course.instructor || "DevHive Team"}</span>
          <Link className="course-link" to={`/course/${course._id}`}>
            View Course <ArrowIcon />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default CourseCard;
