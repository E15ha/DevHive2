import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// 🔹 Pages & Components
import Home from './pages/Home/Home.jsx';
import Login from './pages/Login.jsx';
import VerifyEmail from './components/login/VerifyEmail.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Signup from './components/login/Signup.jsx';
import Community from './pages/community/community.jsx';
import User from './pages/User/User.jsx';
import AdminRoutes from './pages/admin/AdminRoutes.jsx';
import MainSkillAssessment from './pages/Dashboard/MainSkillAssessment/MainSkillAssessment.jsx';
import ForgotPassword from './components/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Course from './pages/Course/Course.jsx';
import AboutUs from './pages/aboutus/aboutus.jsx';
import CourseDetail from './components/Courses/CourseDetail/CourseDetail.jsx';
import Blog from './pages/blogs/blogs.jsx';
import BlogDetail from './components/Blogs/BlogsDetails/BlogsDetails.jsx';
import AddLesson from './components/admin/AddLesson/AddLesson.jsx';
import Tutorial from './pages/TutorialPage/TutorialPage.jsx';
import JobApplicationForm from './components/Userpanel/Jobs/JobApplyForm/JobApplyForm.jsx';
import EvaluatingScreen from "./components/Userpanel/dashboard/EvaluatingScreen/EvaluatingScreen.jsx";

function App() {
  const location = useLocation();

  /* 🧠 Smart Navbar/Footer Hiding Logic */
  const path = location.pathname;

  const isAdminOrUserPanel =
    path.startsWith('/admin') ||
    path.startsWith('/user') ||
    path.startsWith('/tutorial');

  const hideNavbarRoutes = [
    '/dashboard',
    '/skill-assessment',
    '/settings',
    '/matched-courses',
    '/communityy',
    '/learn',
    
  ];

  const shouldHideNavbar =
    isAdminOrUserPanel ||
    hideNavbarRoutes.includes(path) ||
    path.startsWith('/jobs') ||
    path.startsWith('/apply') ||
    path.startsWith('/course/') ||
    path.startsWith('/modules/')||
    path.startsWith('/skill-assessment/evaluating');

  return (
    <>
      {/* ✅ Navbar (auto-hides on internal/user pages) */}
      {!shouldHideNavbar && <Navbar />}

      <Routes>
        {/* 🔹 Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/community" element={<Community />} />
        <Route path="/course" element={<Course />} />
        <Route path="/aboutus" element={<AboutUs />} />
        <Route path="/blogs" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogDetail />} />
        <Route path="/user" element={<User />} />
        <Route path="/course/:id" element={<CourseDetail />} />
        <Route path="/skill-assessment" element={<MainSkillAssessment />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/addlesson" element={<AddLesson />} />
        <Route path="/admin/courses/:id/addlesson" element={<AddLesson />} />
        <Route path="/tutorial/*" element={<Tutorial />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/apply/:jobId" element={<JobApplicationForm />} />
        <Route path="skill-assessment/evaluating" element={<EvaluatingScreen />} />

        {/* 🔹 Admin and User Panel Routes */}
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="/*" element={<User />} />
      </Routes>

      {/* ✅ Footer (also hides with Navbar) */}
      {!shouldHideNavbar && <Footer />}

      {/* 🔔 Toast Notifications */}
      <ToastContainer
        position="top-center"
        autoClose={2000}
        pauseOnHover={false}
        pauseOnFocusLoss={false}
        closeOnClick
        newestOnTop
        theme="colored"
        limit={3}
      />
    </>
  );
}

export default App;
