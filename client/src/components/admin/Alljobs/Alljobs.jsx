import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Alljobs.css';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaEdit, FaTrash, FaCheck, FaTimes } from 'react-icons/fa';

const AllJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [editJob, setEditJob] = useState(null);
  const [updatedJob, setUpdatedJob] = useState({
    title: '',
    description: '',
    requirements: '',
    type: '',
    deadline: ''
  });

  const fetchJobs = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/jobs');
      setJobs(res.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Error fetching jobs');
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this job?');
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:8080/api/jobs/${id}`);
      toast.success('Job deleted successfully ✅');
      fetchJobs();
    } catch (err) {
      console.error('Delete failed', err);
      toast.error('Failed to delete job ❌');
    }
  };

  const handleEditClick = (job) => {
    setEditJob(job);
    setUpdatedJob({
      title: job.title,
      description: job.description,
      requirements: job.requirements,
      type: job.type,
      deadline: job.deadline.split('T')[0]
    });
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`http://localhost:8080/api/jobs/${editJob._id}`, updatedJob);
      toast.success('Job updated successfully ✅');
      setEditJob(null);
      fetchJobs();
    } catch (err) {
      console.error('Update failed', err);
      toast.error('Failed to update job ❌');
    }
  };

  return (
    <div className="job-table-container">
      <h1 className="job-table-heading">All Posted Jobs</h1>
      <ToastContainer />

      <table className="job-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>Requirements</th>
            <th>Type</th>
            <th>Deadline</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(jobs) && jobs.length > 0 ? (
            jobs.map((job, index) => (
              <tr key={index}>
                <td>{job.title}</td>
                <td>{job.description?.slice(0, 50)}...</td>
                <td>{job.requirements?.slice(0, 50)}...</td>
                <td>{job.type}</td>
                <td>{new Date(job.deadline).toLocaleDateString()}</td>
                <td className="job-actions">
                  <button className="edit-btn" onClick={() => handleEditClick(job)}>
                    <FaEdit />
                  </button>
                  <button className="delete-btn" onClick={() => handleDelete(job._id)}>
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                No jobs found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {editJob && (
        <div className="edit-modal">
          <h2>Edit Job</h2>
          <input
            type="text"
            placeholder="Title"
            value={updatedJob.title}
            onChange={(e) => setUpdatedJob({ ...updatedJob, title: e.target.value })}
          />
          <textarea
            placeholder="Description"
            value={updatedJob.description}
            onChange={(e) => setUpdatedJob({ ...updatedJob, description: e.target.value })}
          />
          <textarea
            placeholder="Requirements"
            value={updatedJob.requirements}
            onChange={(e) => setUpdatedJob({ ...updatedJob, requirements: e.target.value })}
          />
          <select
            value={updatedJob.type}
            onChange={(e) => setUpdatedJob({ ...updatedJob, type: e.target.value })}
          >
            <option value="">Select Type</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Internship">Internship</option>
          </select>
          <input
            type="date"
            value={updatedJob.deadline}
            onChange={(e) => setUpdatedJob({ ...updatedJob, deadline: e.target.value })}
          />
          <div className="edit-buttons">
            <button className="save-btn" onClick={handleUpdate}>
              <FaCheck />
            </button>
            <button className="cancel-btn" onClick={() => setEditJob(null)}>
              <FaTimes />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllJobs;
