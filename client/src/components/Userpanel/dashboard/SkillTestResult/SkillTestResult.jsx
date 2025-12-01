import React, { useMemo } from "react";
import "./SkillTestResult.css";
import { useNavigate } from "react-router-dom";
import AnimatedBee from "../../../../assets/dashboard/animatedbee.png";

// --- helpers ---
const toTitle = (s) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s;

const normLevel = (val) => {
  const t = String(val || "")
    .trim()
    .toLowerCase();
  if (t === "beginner") return "Beginner";
  if (t === "intermediate") return "Intermediate";
  if (t === "advanced") return "Advanced";
  return null;
};

// detect if details look like per-module shape only
const isPerModuleShape = (arr) =>
  Array.isArray(arr) &&
  arr.length > 0 &&
  arr.every(
    (d) =>
      typeof d === "object" &&
      d &&
      "module" in d &&
      "innerLevel" in d &&
      !("prompt" in d || "evaluatedLevel" in d)
  );

export default function SkillTestResult({
  moduleLevel,
  courseLevel,
  details = [],
}) {
  const navigate = useNavigate();

  // 1️⃣ Handle Start Learning
  const handleStartLearning = () => {
    navigate("/tutorial", {
      state: {
        courseLevel,
        moduleLevel,
      },
    });
  };

  // 2️⃣ Build module rows (either direct per-module or aggregated)
  const moduleRows = useMemo(() => {
  if (!Array.isArray(details) || details.length === 0) return [];

  // Always treat details as per-question results
  const levelRank = { beginner: 1, intermediate: 2, advanced: 3 };

  const byMod = details.reduce((m, d) => {
    const mod = String(d.module || "Unknown").trim().toUpperCase();
    const lvl = normLevel(d.evaluatedLevel ?? d.innerLevel) || "Beginner";

    (m[mod] ||= []).push(lvl);
    return m;
  }, {});

  return Object.entries(byMod).map(([mod, lvls]) => {
    const finalLvl = lvls.reduce((highest, lvl) =>
      levelRank[lvl.toLowerCase()] > levelRank[highest.toLowerCase()]
        ? lvl
        : highest
    );

    return { mod, level: finalLvl };
  });
}, [details]);


  // 3️⃣ Calculate overall level (prop or majority)
  const overall = useMemo(() => {
    // We prefer the level passed from the dashboard component (which reads from DB)
    const provided = normLevel(moduleLevel || courseLevel); // Fallback to courseLevel if moduleLevel is empty
    if (provided) return provided;

    if (!moduleRows.length) return "—";
    const tally = moduleRows.reduce((m, r) => {
      m[r.level] = (m[r.level] || 0) + 1;
      return m;
    }, {});
    // Fallback to module level majority
    return Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0];
  }, [moduleLevel, courseLevel, moduleRows]);

return (
  <div className="skill-result-card">

    <div className="skill-result-header">Your Skill Evaluation Result</div>

    <p className="sr-subline">
  <strong>Welcome back</strong> , continue growing your skills with DevHive.
</p>


    <div className="skill-result-content">

      <button className="skill-result-btn" onClick={handleStartLearning}>
        Start Learning →
      </button>

      {/* Bee */}
      <div className="skill-result-bee">
        <img src={AnimatedBee} alt="Bee" />
      </div>

    </div>
  </div>
);

}