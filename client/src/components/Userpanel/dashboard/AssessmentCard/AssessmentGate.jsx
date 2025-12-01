import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AssessmentCard from "../AssessmentCard/AssessmentCard"; // adjust path if needed
import SkillTestResult from "../SkillTestResult/SkillTestResult";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

export default function AssessmentGate() {
  const navigate = useNavigate();

  // per-user LS keys
  const uid = localStorage.getItem("currentUserId") || "anon";

  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);

  // 2) Sync with backend (truth source)
  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/api/assessment/status`, {
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            "Cache-Control": "no-store",
          },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (ignore) return;

        if (data?.status === "completed") {
          const normalized = {
            overallLevel: data.level || "Beginner",
            details: Array.isArray(data.details)
              ? data.details.map((d) => ({
                  module: d.module,
                  innerLevel: d.innerLevel,
                }))
              : [],
          };
          setShowResult(true);
          setResult(normalized);

          // keep LS in sync so next load is instant
          localStorage.setItem(DONE_KEY, "true");
          localStorage.setItem(RES_KEY, JSON.stringify(normalized));
        }
      } catch {}
    })();
    return () => {
      ignore = true;
    };
  }, []);

  if (showResult && result) {
    return (
      <SkillTestResult
        overallLevel={result.overallLevel}
        details={result.details} // modules only
        onStartLearning={() => navigate("/learning")}
      />
    );
  }

  // default (not completed yet)
  return <AssessmentCard />;
}
