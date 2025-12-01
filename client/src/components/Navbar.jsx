import React, { useState } from 'react';
import './Navbar.css';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <img src={logo} alt="DevHive Logo" className="logo" />
        <span className="logo-text">
          <span className="highlight">DEV</span>HIVE
        </span>
      </div>

      {/* Mobile Menu Icon */}
      <div className="menu-icon" onClick={() => setMenuOpen(!menuOpen)}>
        ☰
      </div>

      <ul className={`navbar-center ${menuOpen ? "active" : ""}`}>
        <li><Link to="/">Home</Link></li>
        <li><a href="/aboutus">About us</a></li>
        <li><a href="/course">Courses</a></li>
        <li><a href="/Blogs">Blogs</a></li>
        <li><Link to="/Community">Community</Link></li>
      </ul>

      <div className="navbar-right">
        <Link to="/signup" className="login-btn">Signup</Link>
        <Link to="/login" className="Start-btn">Get started</Link>
      </div>
    </nav>
  );
};

export default Navbar;
