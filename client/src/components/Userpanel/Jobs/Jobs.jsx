import React, { useState, useEffect } from "react"; 
import axios from "axios";
import { Link } from "react-router-dom"; 
import { FaSearch, FaSortAlphaDown, FaMapMarkerAlt, FaClock } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import "./Jobs.css";

export default function Jobs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState(""); // ✅ A-Z / Z-A ke liye
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch jobs from backend
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await axios.get("http://localhost:8080/api/jobs");
        setJobs(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch jobs", err);
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  // 🔹 Search filter
  let filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 🔹 Alphabetical sorting
  if (sortOrder === "asc") {
    filteredJobs.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortOrder === "desc") {
    filteredJobs.sort((a, b) => b.title.localeCompare(a.title));
  }

  return (
    <section className="mh-jobs-section">
      <div className="mh-jobs-container">
        {/* Search + Filters */}
        <div className="jobs-filter-bar">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search Job Title"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <FaSearch className="search-icon" />
          </div>

         
          <div className="filter-button">
            <FaSortAlphaDown className="icon" />
            <select value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
              <option value="">Default</option>
              <option value="asc">A - Z</option>
              <option value="desc">Z - A</option>
            </select>
          </div>

          
        </div>

        {/* Jobs Grid */}
        <div className="mh-jobs-grid">
          {loading ? (
            <p>Loading jobs...</p>
          ) : filteredJobs.length > 0 ? (
            filteredJobs.map(job => (
              <div key={job._id} className="mh-job-card">
                <div className="mh-job-badge">{job.type}</div>
                <h3 className="mh-job-title">{job.title}</h3>
                <p className="mh-job-desc">{job.description}</p>
                {job.location && (
                  <p className="mh-job-location"><strong>Location:</strong> {job.location}</p>
                )}
                <div className="mh-job-divider"></div>
                
                <Link to={`/jobs/${job._id}`} className="mh-job-link">
                  View Job <FiArrowRight />
                </Link>
              </div>
            ))
          ) : (
            <p>No jobs found.</p>
          )}
        </div>
      </div>
    </section>
  );
}
