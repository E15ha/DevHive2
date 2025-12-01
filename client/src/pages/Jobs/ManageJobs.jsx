import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AllJobs from './AllJobs'; // adjust path if needed
import { toast } from 'react-toastify';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/admin/jobs'); // adjust if your API is different
      setJobs(res.data.jobs || []); // make sure it matches your backend response
    } catch (error) {
      toast.error('Failed to load jobs');
      console.error('Error fetching jobs:', error);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:8080/api/admin/jobs/${id}`);
      toast.success('Job deleted successfully');
      fetchJobs(); // reload jobs
    } catch (error) {
      toast.error('Failed to delete job');
      console.error('Delete error:', error);
    }
  };

  const handleEdit = (job) => {
    toast.info(`Edit clicked for: ${job.title}`);
    // Implement edit logic later
  };

  return (
    <div>
      <AllJobs jobs={jobs} onEdit={handleEdit} onDelete={handleDelete} />
      
    </div>
  );
};

export default ManageJobs;
