import React, { useMemo } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import "./SkillTest.css"; // Reusing the same CSS

/* --- Helper Functions (Moved here from SkillTest) --- */
function toProperLevel(v) {
  const t = String(v || "").trim().toLowerCase();
  if (t === "beginner") return "Beginner";
  if (t === "intermediate") return "Intermediate";
  if (t === "advanced") return "Advanced";
  return "Beginner";
}

function aggregateByModule(details = []) {
  const counts = new Map();
  for (const d of details) {
    const mod = String(d.module || "Unknown").trim();
    const lvl = toProperLevel(d.evaluatedLevel ?? d.innerLevel);
    const c = counts.get(mod) || { Beginner: 0, Intermediate: 0, Advanced: 0 };
    c[lvl] = (c[lvl] || 0) + 1;
    counts.set(mod, c);
  }
  return Array.from(counts.entries()).map(([module, c]) => {
    const majority = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
    return { module, level: majority };
  });
}

const SkillResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = location;

  // Process the data passed from EvaluatingScreen
  const result = useMemo(() => {
    if (!state || !state.apiData) return null;

    const { apiData, level } = state;
    const perQuestion = apiData.details || [];
    const modules = aggregateByModule(perQuestion);
    
    // Calculate next steps logic
    const nextLearningPath = modules.map((m) => {
      const evaluated = m.level;
      let toLearn = [];
      if (evaluated === "Beginner") toLearn = ["Beginner", "Intermediate", "Advanced"];
      else if (evaluated === "Intermediate") toLearn = ["Intermediate", "Advanced"];
      else toLearn = ["Advanced"];
      return {
        module: m.module,
        evaluatedLevel: evaluated,
        nextLearningPath: toLearn,
      };
    });

    return {
      overallLevel: level, // Uses the level passed from previous screen
      modules,
      details: perQuestion,
      nextLearningPath,
    };
  }, [state]);

  // If accessed directly without state, go back to dashboard
  if (!result) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="skill-test">
      <div className="result-container">
        <div
          className="approval-pending-card"
          style={{
            textAlign: "center",
            padding: "40px 20px",
            backgroundColor: "#ffffff",
            borderRadius: "12px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            marginTop: "40px"
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>⏳</div>
          <h2 style={{ color: "#2c3e50", marginBottom: "20px" }}>
            Assessment Submitted for Review
          </h2>

          <div
            style={{
              backgroundColor: "#fff3cd",
              border: "1px solid #ffeeba",
              borderRadius: "8px",
              padding: "20px",
              maxWidth: "600px",
              margin: "0 auto 30px",
              textAlign: "left",
              color: "#856404",
            }}
          >
            <h3 style={{ marginTop: 0, color: "#856404", fontSize: "1.2rem" }}>
              🔒 Action Required: Admin Approval
            </h3>
            <p style={{ lineHeight: "1.6", margin: "10px 0" }}>
              Thank you for completing the <strong>{result.overallLevel}</strong> assessment.
              Your code has been successfully recorded and sent to our administrators.
            </p>
            <ul style={{ paddingLeft: "20px", margin: "15px 0" }}>
              <li style={{ marginBottom: "8px" }}>
                Your results are currently <strong>pending approval</strong>.
              </li>
              <li style={{ marginBottom: "8px" }}>
                You <strong>cannot download your certificate</strong> or access
                the next course until an admin verifies your project.
              </li>
              <li>Please check your dashboard later for status updates.</li>
            </ul>
          </div>

          <h4 style={{ opacity: 0.7, marginBottom: "20px" }}>
            Provisional Status: {result.overallLevel}
          </h4>

          <button
            className="btn primary"
            style={{ padding: "12px 24px", fontSize: "1rem" }}
            onClick={() => navigate("/dashboard", { replace: true })}
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default SkillResult;