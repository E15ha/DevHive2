import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ApplicationsList.css"; // <-- external CSS

export default function ApplicationsList() {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = () => {
    axios
      .get("http://localhost:8080/api/applications")
      .then((res) => setApplications(res.data))
      .catch((err) => console.error("Error fetching data:", err));
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:8080/api/applications/${id}`, {
        status: newStatus,
      });

      setApplications((prev) =>
        prev.map((app) =>
          app._id === id ? { ...app, status: newStatus } : app
        )
      );
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this application?")) return;

    try {
      await axios.delete(`http://localhost:8080/api/applications/${id}`);
      setApplications((prev) => prev.filter((app) => app._id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete application.");
    }
  };

  return (
    <div className="applications-wrapper">
      <div className="applications-container">
        <h2 className="applications-title">Job Applications</h2>

        <table className="applications-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Skills</th>
              <th>Education</th>
              <th>Resume</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {applications.map((app) => {
              const isDeleted = app.status === "Deleted";
              const isAccepted = app.status === "Accepted";
              const statusClass = app.status
                ? app.status.toLowerCase()
                : "pending";

              return (
                <tr
                  key={app._id}
                  className={
                    isDeleted
                      ? "row-disabled"
                      : isAccepted
                      ? "row-accepted"
                      : ""
                  }
                >
                  <td>{app.name}</td>
                  <td>{app.email}</td>

                  <td>
                    {Array.isArray(app.skills)
                      ? app.skills.join(", ")
                      : app.skills || "—"}
                  </td>

                  <td>
                    {app.education?.length > 0 ? (
                      app.education.map((e, index) => (
                        <div key={index} className="edu-item">
                          • <strong>{e.degree}</strong>{" "}
                          <small>({e.major})</small>
                        </div>
                      ))
                    ) : (
                      <span className="text-muted">No Education</span>
                    )}
                  </td>

                  <td>
                      {app.resume ? (
                        <a
                          href={`http://localhost:8080/uploads/resumes/${app.resume}`}
                          target="_blank" // ✅ This opens in a new tab ("next tape")
                          rel="noopener noreferrer"
                          className="resume-link"
                          title="View Resume in new tab"
                        >
                          View Resume
                        </a>
                      ) : (
                        <span className="text-muted">No File</span>
                      )}
                    </td>

                  <td>
                    <span className={`status-badge ${statusClass}`}>
                      {app.status || "Pending"}
                    </span>
                  </td>

                  <td>
                    <div className="button-group">
                      <button
                        className="btn-accept"
                        onClick={() => updateStatus(app._id, "Accepted")}
                        disabled={isDeleted || isAccepted}
                      >
                        Accept
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(app._id)}
                        disabled={isDeleted}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
