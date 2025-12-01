// src/layouts/DashboardLayout.jsx
import React from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import "./DashboardLayout.css";
import ChatUI from "../../dashboard/Chatgpt/Chatgpt.jsx"; 

export default function DashboardLayout({ children, title = "Learning Dashboard" }) {
  const navigate = useNavigate();

  return (
    <div className="dh-shell no-sidebar">
      {/* ✅ Only right content — sidebar completely removed */}
      <div className="dh-right">
        <header className="dh-topbar">
          <button className="dh-back-btn" onClick={() => navigate(-1)}>
            <FiArrowLeft size={20} />
          </button>
          <h1>{title}</h1>
        </header>

        <div className="dh-body">{children}</div>
        <ChatUI />
      </div>
    </div>
  );
}
