import React, { useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify'; // ✅ Include ToastContainer
import 'react-toastify/dist/ReactToastify.css';
import './Addjobs.css';

const AddJob = () => {
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobRequirements, setJobRequirements] = useState('');
  const [jobType, setJobType] = useState('');
  const [deadline, setDeadline] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    const parsedDeadline = new Date(deadline);
    if (isNaN(parsedDeadline.getTime())) {
      toast.error('❌ Invalid deadline date.');
      return;
    }

    const newJob = {
      title: jobTitle,
      description: jobDescription,
      requirements: jobRequirements,
      type: jobType,
      deadline: parsedDeadline.toISOString(),
    };

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('❌ Unauthorized! Admin not logged in.');
        return;
      }

      const response = await axios.post(
        'http://localhost:8080/api/admin/jobs/add',
        newJob,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        toast.success('✅ Job posted successfully!');
        setJobTitle('');
        setJobDescription('');
        setJobRequirements('');
        setJobType('');
        setDeadline('');
      } else {
        toast.error('❌ Failed to post job. Server responded with error.');
      }
    } catch (error) {
      toast.error('❌ Error posting job. Check console for details.');
      console.error('Job posting error:', error.response || error.message || error);
    }
  };

  return (
    <div className="form-container">
      <h1 className="form-heading">Add New Job</h1>
      <form onSubmit={handleSubmit} className="form-layout">
        <input
          type="text"
          placeholder="Job Title"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
          className="form-input"
          required
        />

        <textarea
          placeholder="Job Description"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          className="form-textarea"
          rows="4"
          required
        />

        <textarea
          placeholder="Job Requirements"
          value={jobRequirements}
          onChange={(e) => setJobRequirements(e.target.value)}
          className="form-textarea"
          rows="4"
          required
        />

        <select
          value={jobType}
          onChange={(e) => setJobType(e.target.value)}
          className="form-select"
          required
        >
          <option value="">Select Job Type</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
        </select>

        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="form-input"
          required
        />

        <button type="submit" className="form-button">
          Post Job
        </button>
      </form>

      {/* ✅ Toast notifications container */}
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </div>
  );
};

export default AddJob;
