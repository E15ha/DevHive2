import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import SkillLevelCarousel from "../../../components/Userpanel/dashboard/SkillLevelCarousel/SkillLevelCarousel";
import SkillTest from "../../../components/Userpanel/dashboard/SkillTest/SkillTest";
import SkillTestResultCard from "../../../components/Userpanel/dashboard/SkillTestResult/SkillTestResult";

import fetchWithAuth from "../../../api/api";

import "./MainSkillAssessment.css";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080")
  .replace(/\/+$/, "");

const MainSkillAssessment = () => {
  const navigate = useNavigate();

  const [selectedLevel, setSelectedLevel] = useState("");
  const [completed, setCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ---------------------------
  // Fetch User Assessment Status
  // ---------------------------
  const fetchUserAssessment = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetchWithAuth(`${API_BASE}/api/assessment/status`, {
        method: "GET",
        headers: { "Cache-Control": "no-store" },
      });

      if (!res.ok) {
        setError("Failed to fetch user data");
        setLoading(false);
        return;
      }

      const assessmentData = await res.json();
      console.log("User assessment data:", assessmentData);

      if (assessmentData) {
        if (assessmentData.status === "completed") {
          const normalized = {
            overallLevel: assessmentData.level,
            details: Array.isArray(assessmentData.details)
  ? assessmentData.details
  : [],
          };

          setCompleted(true);
          setResult(normalized);
        } else {
          setCompleted(false);
          setResult(null);
        }
      } else {
        setCompleted(false);
        setResult(null);
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Run on mount
  useEffect(() => {
    fetchUserAssessment();
  }, []);

  // ---------------------------
  // Handlers
  // ---------------------------
  const handleLevelSelection = (level) => {
    setSelectedLevel(level);
  };

  const handleReset = () => {
    setSelectedLevel("");
    setCompleted(false);
    setResult(null);
  };

  const startLearning = () => {
    navigate("/user/courses");
  };

  // ---------------------------
  // Rendering
  // ---------------------------
  if (loading) {
    return (
      <div className="loading-container">
        <p>Loading your assessment...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p>{error}</p>
        <button className="btn primary" onClick={fetchUserAssessment}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="main-skill-assessment-wrapper">
      {completed ? (
        <SkillTestResultCard
          moduleLevel={result?.overallLevel || "—"}
          courseLevel={selectedLevel || result?.overallLevel || "—"}
          details={Array.isArray(result?.details) ? result.details : []}
          onStartLearning={startLearning}
        />
      ) : !selectedLevel ? (
        <SkillLevelCarousel onStartTest={handleLevelSelection} />
      ) : (
        <>
          <SkillTest key={selectedLevel} level={selectedLevel} />

          <div style={{ marginTop: 12 }}>
            <button className="btn secondary" onClick={handleReset}>
              ← Change Level
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default MainSkillAssessment;
