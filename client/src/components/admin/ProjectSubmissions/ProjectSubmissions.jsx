// src/components/admin/ProjectSubmissions/ProjectSubmissions.jsx
import React, { useState, useEffect } from "react";
import "./ProjectSubmissions.css";

export default function ProjectSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [status, setStatus] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all"); // all, incomplete, approved, rejected

  useEffect(() => {
    fetchSubmissions();
  }, [filter]);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(
        /\/+$/,
        ""
      );
      const token = localStorage.getItem("token");

      let url = `${API_BASE}/api/project-submissions`;
      if (filter !== "all") {
        url += `?status=${filter}`;
      }

      const res = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      const data = await res.json();
      setSubmissions(data.data || []);
    } catch (err) {
      console.error("Error fetching submissions:", err);
      setError(err.message || "Failed to fetch submissions");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSubmission = (submission) => {
    setSelectedSubmission(submission);
    setStatus(submission.status);
    setFeedback(submission.feedback);
    setMessage("");
  };

const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    setIsUpdating(true);
    setMessage("");

    try {
      const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(
        /\/+$/,
        ""
      );
      const token = localStorage.getItem("token");

      // ✅ FIXED: Using the correct Backend Route
      const res = await fetch(
        `${API_BASE}/api/admin/project-review`, 
        {
          method: "POST", // Method must be POST as per AdminRouter
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: "include",
          // Body structure matches AdminController expectations
          body: JSON.stringify({ 
            submissionId: selectedSubmission._id, 
            status, 
            feedback 
          }),
        }
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      const data = await res.json();

      if (data.success) {
        setMessage("Status updated successfully!");
        fetchSubmissions(); // Refresh list
        
        // Update local state immediately for better UX
        setSelectedSubmission(prev => ({
            ...prev,
            status: status,
            feedback: feedback,
            reviewedAt: new Date().toISOString()
        }));
      } else {
        setMessage(data.message || "Failed to update status");
      }
    } catch (err) {
      console.error("Error updating status:", err);
      setMessage("Failed to update status. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };
  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "approved":
        return "ps-status-approved";
      case "rejected":
        return "ps-status-rejected";
      default:
        return "ps-status-incomplete";
    }
  };

  if (loading) {
    return <div className="ps-loading">Loading submissions...</div>;
  }

  if (error) {
    return <div className="ps-error">Error: {error}</div>;
  }

  return (
    <div className="ps-container">
      <div className="ps-header">
        <h1 className="ps-title">Project Submissions</h1>
        <div className="ps-filters">
          <button
            className={`ps-filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={`ps-filter-btn ${
              filter === "incomplete" ? "active" : ""
            }`}
            onClick={() => setFilter("incomplete")}
          >
            Pending
          </button>
          <button
            className={`ps-filter-btn ${filter === "approved" ? "active" : ""}`}
            onClick={() => setFilter("approved")}
          >
            Approved
          </button>
          <button
            className={`ps-filter-btn ${filter === "rejected" ? "active" : ""}`}
            onClick={() => setFilter("rejected")}
          >
            Rejected
          </button>
        </div>
      </div>

      <div className="ps-content">
        <div className="ps-submissions-list">
          <h2 className="ps-subtitle">All Submissions</h2>
          {submissions.length === 0 ? (
            <p className="ps-empty">No submissions found</p>
          ) : (
            <div className="ps-list">
              {submissions.map((submission) => (
                <div
                  key={submission._id}
                  className={`ps-item ${
                    selectedSubmission?._id === submission._id ? "active" : ""
                  }`}
                  onClick={() => handleSelectSubmission(submission)}
                >
                  <div className="ps-item-header">
                    <h3 className="ps-item-title">
                      {submission.projectDetails.name}
                    </h3>
                    <span
                      className={`ps-status ${getStatusClass(
                        submission.status
                      )}`}
                    >
                      {submission.status}
                    </span>
                  </div>
                  <p className="ps-item-user">
                    By: {submission.userId.name} ({submission.userId.email})
                  </p>
                  <p className="ps-item-module">
                    Module: {submission.moduleDetails.name}
                  </p>
                  <p className="ps-item-course">
                    Course: {submission.courseId.title}
                  </p>
                  <p className="ps-item-date">
                    Submitted: {formatDate(submission.submittedAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedSubmission && (
          <div className="ps-submission-details">
            <h2 className="ps-subtitle">Submission Details</h2>

            <div className="ps-details-card">
              <div className="ps-detail-row">
                <span className="ps-detail-label">Project:</span>
                <span className="ps-detail-value">
                  {selectedSubmission.projectDetails.name}
                </span>
              </div>
              <div className="ps-detail-row">
                <span className="ps-detail-label">Module:</span>
                <span className="ps-detail-value">
                  {selectedSubmission.moduleDetails.name}
                </span>
              </div>
              <div className="ps-detail-row">
                <span className="ps-detail-label">Course:</span>
                <span className="ps-detail-value">
                  {selectedSubmission.courseId.title}
                </span>
              </div>
              <div className="ps-detail-row">
                <span className="ps-detail-label">Student:</span>
                <span className="ps-detail-value">
                  {selectedSubmission.userId.name} (
                  {selectedSubmission.userId.email})
                </span>
              </div>
              <div className="ps-detail-row">
                <span className="ps-detail-label">Repository:</span>
                <a
                  href={selectedSubmission.repositoryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ps-repo-link"
                >
                  {selectedSubmission.repositoryLink}
                </a>
              </div>
              <div className="ps-detail-row">
                <span className="ps-detail-label">Submitted:</span>
                <span className="ps-detail-value">
                  {formatDate(selectedSubmission.submittedAt)}
                </span>
              </div>
              {selectedSubmission.reviewedAt && (
                <div className="ps-detail-row">
                  <span className="ps-detail-label">Reviewed:</span>
                  <span className="ps-detail-value">
                    {formatDate(selectedSubmission.reviewedAt)}
                  </span>
                </div>
              )}
            </div>

            <form className="ps-review-form" onSubmit={handleUpdateStatus}>
              <h3 className="ps-form-title">Review Submission</h3>

              <div className="ps-form-group">
                <label htmlFor="status" className="ps-form-label">
                  Status
                </label>
                <select
                  id="status"
                  className="ps-form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="incomplete">Incomplete</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div className="ps-form-group">
                <label htmlFor="feedback" className="ps-form-label">
                  Feedback
                </label>
                <textarea
                  id="feedback"
                  className="ps-form-textarea"
                  rows="4"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Provide feedback for the student..."
                ></textarea>
              </div>

              {message && (
                <div
                  className={`ps-message ${
                    message.includes("success") ? "ps-success" : "ps-error"
                  }`}
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="ps-submit-button"
                disabled={isUpdating}
              >
                {isUpdating ? "Updating..." : "Update Status"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
