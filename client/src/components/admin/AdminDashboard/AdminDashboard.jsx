import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './AdminDashboard.css';
import { useNavigate } from 'react-router-dom';

// ✅ Import icons
import { FaUsers, FaBook, FaGraduationCap, FaCheck } from 'react-icons/fa';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    activeStudents: 0,
    courseCompletions: 0,
  });
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:8080/api/admin/dashboard-stats', {
          headers: { Authorization: `Bearer ${token}` },
        });

        setStats(res.data.stats);
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      }
    };

    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:8080/api/admin/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(res.data);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchStats();
    fetchUsers();
  }, []);

  const statCards = [
    { title: "Total Users", value: stats.totalUsers, icon: <FaUsers />, color: "bg-blue" },
    { title: "Total Courses", value: stats.totalCourses, icon: <FaBook />, color: "bg-green" },
    { title: "Active Students", value: stats.activeStudents, icon: <FaGraduationCap />, color: "bg-purple" },
    { title: "Course Completions", value: stats.courseCompletions, icon: <FaCheck />, color: "bg-orange" },
  ];

  return (
    <div className="dashboard-page">
      <h1 className="page-title">Welcome to DevHive Admin</h1>

      <div className="dashboard-cards">
        {statCards.map((stat, index) => (
          <div className="stat-card-row" key={index}>
            <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>
            <div className="stat-content">
              <h3>{stat.title}</h3>
              <div className="stat-value">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-widgets">
        <div className="card quick-actions-card">
          <h2 className="section-title">Quick Actions</h2>
          <button className="quick-btn orange" onClick={() => navigate('/admin/courses/add')}>
            <div className="quick-title">Add New Course</div>
            <div className="quick-desc">Create a new coding course</div>
          </button>
          <button className="quick-btn blue" onClick={() => navigate('/admin/users')}>
            <div className="quick-title">View All Users</div>
            <div className="quick-desc">Manage user accounts</div>
          </button>
          <button className="quick-btn green" onClick={() => navigate('/admin/courses')}>
            <div className="quick-title">Course Analytics</div>
            <div className="quick-desc">View course performance</div>
          </button>
        </div>

       <div className="card users-card">
  <h2 className="section-title">Recent Logins</h2>
  <div className="user-list">
    {users.length === 0 ? (
      <p>No users found.</p>
    ) : (
      users.slice(0, 5).map((user, i) => ( // only 4 latest users
        <div className="user-item" key={i}>
          <p>{user.name} - {user.email}</p>
        </div>
      ))
    )}
  </div>
</div>

      </div>
    </div>
  );
};

export default Dashboard;
