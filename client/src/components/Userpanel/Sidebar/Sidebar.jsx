import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  FaThLarge, 
  FaBook, 
  FaComments, 
  FaBriefcase, 
  FaCog, 
  FaSignOutAlt, 
  FaChevronLeft, 
  FaChevronRight 
} from 'react-icons/fa';
import './Sidebar.css';
import logo from '../../../assets/logo.png';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const toggleSidebar = () => setCollapsed(!collapsed);

  const navigate = useNavigate();

  const handleLogout = () => {
    // Example: remove token or user data
    localStorage.removeItem("token"); 
    localStorage.removeItem("user"); 
    navigate("/");
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="logo">
          <img src={logo} alt="Logo" className="logo-img" />
          {!collapsed && <span className="logo-text">DevHive</span>}
        </div>
        <div className="toggle-btn" onClick={toggleSidebar}>
          {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="sidebar-link">
          <FaThLarge /> {!collapsed && <span>Dashboard</span>}
        </NavLink>
        <NavLink to="/communityy" className="sidebar-link">
          <FaComments /> {!collapsed && <span>Community</span>}
        </NavLink>
        <NavLink to="/jobs" className="sidebar-link">
          <FaBriefcase /> {!collapsed && <span>Jobs</span>}
        </NavLink>
        <NavLink to="/settings" className="sidebar-link">
          <FaCog /> {!collapsed && <span>Settings</span>}
        </NavLink>
        <div className="sidebar-link" onClick={handleLogout} style={{ cursor: "pointer" }}>
          <FaSignOutAlt /> {!collapsed && <span>Logout</span>}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
