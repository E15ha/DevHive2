import React, { useState, useRef, useEffect } from "react";
import AdminSidebar from "../AdminSidebar/AdminSidebar";
import "./AdminLayout.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft, FaArrowRight, FaUser, FaSignOutAlt } from "react-icons/fa";

const API_BASE = "http://localhost:8080";

function normalizeAdmin(d = {}) {
  return {
    firstName: d.firstName ?? "",
    lastName: d.lastName ?? "",
    email: d.email ?? "",
    profilePic: d.profilePic ?? "",
    profilePicUrl: d.profilePicUrl ?? "", // backend se absolute url aa sakta
  };
}

const AdminLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(
    normalizeAdmin({
      firstName: "",
      lastName: "",
      email: "",
      profilePic: "",
      profilePicUrl: "",
    })
  );

  const toggleSidebar = () => setCollapsed((v) => !v);
  const toggleDropdown = () => setDropdownOpen((v) => !v);

  // close dropdown on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  // ✅ Fetch admin data (ignore cancellation)
  useEffect(() => {
    const ctrl = new AbortController();
    const token = localStorage.getItem("token");
    if (!token) return;

    axios
      .get(`${API_BASE}/api/admin/profile/me`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: ctrl.signal,
      })
      .then((res) => setAdmin(normalizeAdmin(res.data)))
      .catch((err) => {
        // Ignore aborted requests (StrictMode double-invoke etc.)
        if (axios.isCancel?.(err) || err?.code === "ERR_CANCELED") return;

        const status = err?.response?.status;
        console.error(
          "Failed to load admin info:",
          status,
          err?.response?.data || err.message
        );
        if (status === 401 || status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      });

    return () => ctrl.abort();
  }, [navigate]);

  const avatarSrc =
    admin.profilePicUrl ||
    (admin.profilePic ? `${API_BASE}/${admin.profilePic}` : "");

  return (
    <div className="admin-layout">
      <div className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}>
        <AdminSidebar collapsed={collapsed} />
      </div>

      <div className="main-content">
        <header className="Admin-header">
          <button
            className="Sidebar-trigger"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <FaArrowRight /> : <FaArrowLeft />}
          </button>

          <div className="admin-title">DevHive Admin</div>

          <div className="admin-welcome" ref={dropdownRef}>
            <span>
              Welcome, {admin.firstName} {admin.lastName}
            </span>

            <div
              className="admin-avatar"
              onClick={toggleDropdown}
              role="button"
              tabIndex={0}
            >
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={`${admin.firstName || "Admin"} avatar`}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <span>{(admin.firstName || "A").charAt(0)}</span>
              )}
            </div>

            {dropdownOpen && (
              <div className="admin-dropdown">
                <div className="admin-info">
                  <strong>
                    {admin.firstName} {admin.lastName}
                  </strong>
                  <small>{admin.email}</small>
                </div>
                <ul className="dropdown-list">
                  <li onClick={() => navigate("/admin/settings")}>
                    <FaUser style={{ marginRight: 6 }} /> View Profile
                  </li>
                  <li
                    className="logout"
                    onClick={() => {
                      localStorage.removeItem("token");
                      navigate("/");
                    }}
                  >
                    <FaSignOutAlt style={{ marginRight: 6 }} /> Sign Out
                  </li>
                </ul>
              </div>
            )}
          </div>
        </header>

        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
