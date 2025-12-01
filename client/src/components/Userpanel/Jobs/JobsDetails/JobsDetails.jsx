import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { FaMapMarkerAlt, FaClock, FaClock as FaTime, FaCheckCircle } from "react-icons/fa";
import "./JobsDetails.css";

export default function JobDetails() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch single job from backend
  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/jobs/${id}`);
        
        // 🛠️ Defensive check
        if (res.data && res.data._id) {
          setJob(res.data);
        } else if (res.data.job) {
          setJob(res.data.job); // in case backend sends { job: {...} }
        } else {
          setJob(null);
        }

        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch job details", err.response?.data || err.message);
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  if (loading) {
    return <h2 className="job-loading">Loading job details...</h2>;
  }

  if (!job) {
    return <h2 className="job-not-found">Job not found 🚫</h2>;
  }

  // ✅ Handle requirements (string or array)
  let requirements = [];
  if (Array.isArray(job.requirements)) {
    requirements = job.requirements;
  } else if (typeof job.requirements === "string") {
    requirements = job.requirements.split(",").map(r => r.trim());
  }

  return (
    <section className="job-details-section">
      <div className="job-details-container">

        {/* Title Left & Tag Right */}
        <div className="job-header">
          <h1 className="job-title">{job.title}</h1>
          <span className="job-type"><FaTime style={{marginRight:"6px"}} />{job.type}</span>
        </div>

        <p className="job-desc">{job.description}</p>

        <div className="job-meta">
          {job.location && (
            <p><FaMapMarkerAlt style={{color:"#007bff"}} /> <strong>Location:</strong> {job.location}</p>
          )}
          {job.deadline && (
            <p><FaClock style={{color:"#ff6b00"}} /> <strong>Deadline:</strong> {new Date(job.deadline).toLocaleDateString()}</p>
          )}
        </div>

        {requirements.length > 0 && (
          <div className="job-reqs">
            <h3>Requirements:</h3>
            <ul>
              {requirements.map((req, index) => (
                <li key={index}><FaCheckCircle style={{color:"#ff6b00"}} /> {req}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="job-actionss">
          <Link to="/jobs" className="back-btn">⬅ Back to Jobs</Link>
          <Link to={`/apply/${job._id}`} className="apply-btn">Apply Now</Link>
        </div>
      </div>
    </section>
  );
}
