import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import SkillTestResultCard from "./SkillTestResult/SkillTestResult";
import ProgressChart from "./ProgressChart/ProgressChart";
import UserProfile from "./UserProfile/UserProfile";
import TodoList from "./TodoList/TodoList";
import AssessmentCard from "./AssessmentCard/AssessmentCard";
import ChatUI from "./Chatgpt/Chatgpt"; 
import "./Dashboard.css";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ ZAROORI FIX: Auth Redirect Check
  useEffect(() => {
    const token = localStorage.getItem('token');
    // Agar token missing hai, toh foran login par redirect karein
    if (!token) {
      console.warn("Authentication token missing. Redirecting to login.");
      // replace: true zaroori hai taake browser history clear ho jaye
      navigate("/login", { replace: true });
    }
  }, [navigate]);
  // ✅ END ZAROORI FIX

  const [ready, setReady] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [result, setResult] = useState(null); // { overallLevel, details:[{module, innerLevel}] }

  const readFromStorage = useCallback(() => {
    const uid = localStorage.getItem("currentUserId") || "anon";

    // canonical keys
    const DONE_KEY = `assessment:completed:${uid}`;
    const RES_KEY = `assessment:result:${uid}`;

    const done = localStorage.getItem(DONE_KEY) === "true";
    let res = null;
    try {
      res = JSON.parse(localStorage.getItem(RES_KEY) || "null");
    } catch {}

    setCompleted(done && !!res);
    setResult(res);
    setReady(true);
  }, []);

  // initial hydrate + when route key changes
  useEffect(() => {
    readFromStorage();
  }, [readFromStorage, location.key]);

  // also refresh when window regains focus
  useEffect(() => {
    const onFocus = () => readFromStorage();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [readFromStorage]);

  // backend sync (handles fresh devices / cleared storage)
  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const token = localStorage.getItem("token");
        // Agar token nahin hai, toh fetch karne ki zaroorat nahin
        if (!token) return;
        
        const res = await fetch(`${API_BASE}/api/assessment/status`, {
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            "Cache-Control": "no-store",
          },
        });
        
        // Agar 401 aaye, toh redirect fetchWithAuth handle kar lega, warna local storage set karein
        if (res.status === 401) return; 

        if (!res.ok) return;
        const data = await res.json();
        console.log("Fetched assessment status:", data);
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

          const uid = localStorage.getItem("currentUserId") || "anon";
          localStorage.setItem(`assessment:completed:${uid}`, "true");
          localStorage.setItem(
            `assessment:result:${uid}`,
            JSON.stringify(normalized)
          );

          setCompleted(true);
          setResult(normalized);
          setReady(true);
        }
      } catch {
        /* ignore network errors; LS already covers normal flow */
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

  if (!ready) return null;

  return (
    <div className="dashboard-container">
      <div className="dashboard-grid">
        <div className="dashboard-main">
          {completed && result ? (
            <SkillTestResultCard
              moduleLevel={result.overallLevel}
              details={Array.isArray(result.details) ? result.details : []}
              onStartLearning={() => navigate("/learning")}
            />
          ) : (
            <AssessmentCard /> // shows "Start Assessment" until finished
          )}

          <ProgressChart />
        </div>

        <div className="dashboard-sidebar">
          <UserProfile />
          <TodoList />
        </div>
        <ChatUI />
      </div>
    </div>
  );
};

export default Dashboard;