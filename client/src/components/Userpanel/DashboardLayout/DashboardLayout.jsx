import React from 'react';
import Sidebar from '../Sidebar/Sidebar';
import { Outlet } from 'react-router-dom';
import './DashboardLayout.css';

const DashboardLayout = ({ title = "Dashboard" }) => {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-content">
        <header className="page-header">
          <h1 className="Page-title">{title}</h1>
        </header>
        <section className="page-body">
          <Outlet /> 
        </section>
      </div>
    </div>
  );
};

export default DashboardLayout;
