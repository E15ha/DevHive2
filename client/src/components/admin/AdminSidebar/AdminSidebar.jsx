import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import "./AdminSidebar.css";
import LOGO from "../../../assets/logo.png";

// Import React Icons
import {
  FaTachometerAlt,
  FaUsers,
  FaBook,
  FaPlus,
  FaFileAlt,
  FaFolderOpen,
  FaBriefcase,
  FaNewspaper,
  FaSignOutAlt,
} from "react-icons/fa";

const menuItems = [
  { title: "Dashboard", url: "/admin/dashboard", icon: <FaTachometerAlt /> },
  { title: "All Users", url: "/admin/users", icon: <FaUsers /> },
  { title: "All Courses", url: "/admin/courses", icon: <FaBook /> },
  { title: "Add Course", url: "/admin/add-course", icon: <FaPlus /> },
  { title: "All Lessons", url: "/admin/alllesson", icon: <FaFileAlt /> },
  { title: "Add Lesson", url: "/admin/addlesson", icon: <FaPlus /> },
  { title: "All Projects", url: "/admin/allprojects", icon: <FaFolderOpen /> },
  {
    title: "Project Submissions",
    url: "/admin/project-submissions",
    icon: <FaFolderOpen />,
  },
  { title: "Jobs", url: "/admin/alljob", icon: <FaBriefcase /> },
  { title: "Add Job", url: "/admin/addjob", icon: <FaPlus /> },
  { title: "Blogs", url: "/admin/allblogs", icon: <FaNewspaper /> },
  { title: "Add Blog", url: "/admin/addblogs", icon: <FaPlus /> },

  // ✅ New menu for Applications
  { title: "Applications", url: "/admin/applications", icon: <FaFileAlt /> },
];

const AdminSidebar = ({ collapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    alert("Logged out successfully");
    navigate("/");
  };

  const isActive = (url) => location.pathname === url;

  return (
    <div className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="logo-wrapper">
        <div className="logo-box">
          <img src={LOGO} alt="Logo" className="logo-img" />
        </div>

        {!collapsed && (
          <>
            <div className="logo-separator"></div>
            <span className="logo-text">DevHive</span>
          </>
        )}
      </div>

      <nav className="menu">
        {menuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.url}
            className={`menu-link ${isActive(item.url) ? "active" : ""}`}
          >
            <span className="menu-icon">{item.icon}</span>
            {!collapsed && <span className="menu-title">{item.title}</span>}
          </NavLink>
        ))}

        <button className="menu-link logout" onClick={handleLogout}>
          <span className="menu-icon">
            <FaSignOutAlt />
          </span>
          {!collapsed && <span className="menu-title">Logout</span>}
        </button>
      </nav>
    </div>
  );
};

export default AdminSidebar;
