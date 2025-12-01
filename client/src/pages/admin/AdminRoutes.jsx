import React from "react";
import { Routes, Route } from "react-router-dom";

import AdminLayout from "../../components/admin/AdminLayout/AdminLayout";
import AdminDashboard from "../../components/admin/AdminDashboard/AdminDashboard";
import AllUsers from "../../components/admin/AllUsers/AllUsers";
import AllCourses from "../../components/admin/AllCourses/Allcourses";
import AddCourse from "../../components/admin/AddCourse/AddCourse";
import AdminProfile from "../../components/admin/AdminProfile/AdminProfile";
import AdminAccountSettings from "../../components/admin/AdminViewProfile/AdminViewProfile";
import AddJob from "../../components/admin/Addjobs/Addjobs";
import AllJobs from "../../components/admin/Alljobs/Alljobs";
import AddBlog from "../../components/admin/AddBlogs/AddBlogs";
import AllBlogs from "../../components/admin/AllBlogs/AllBlogs";
import AddLesson from "../../components/admin/AddLesson/AddLesson";
import AllLesson from "../../components/admin/AllLesson/AllLessons";
import EditLesson from "../../components/admin/AllLesson/EditLesson";
import Allprojects from "../../components/admin/AllProjects/AllProjects";
import Editblogs from "../../components/admin/AddBlogs/EditBlogs";
import Editcourse from "../../components/admin/AddCourse/EditCourse";
import Application from "../../components/admin/Applications/ApplicationsList";
import ProjectSubmissions from "../../components/admin/ProjectSubmissions/ProjectSubmissions";

export default function AdminRoutes() {
  return (
    <AdminLayout>
      <Routes>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AllUsers />} />
        <Route path="courses" element={<AllCourses />} />
        <Route path="add-course" element={<AddCourse />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="settings" element={<AdminAccountSettings />} />
        <Route path="addjob" element={<AddJob />} />
        <Route path="alljob" element={<AllJobs />} />
        <Route path="addblogs" element={<AddBlog />} />
        <Route path="allblogs" element={<AllBlogs />} />
        <Route path="addlesson" element={<AddLesson />} />
        <Route path="alllesson" element={<AllLesson />} />
        <Route path="edit-lesson/:id" element={<EditLesson />} />
        <Route path="allprojects" element={<Allprojects />} />
        <Route path="project-submissions" element={<ProjectSubmissions />} />
        <Route path="edit-blogs/:id" element={<Editblogs />} />
        <Route path="courses/:id/edit" element={<Editcourse />} />
        <Route path="applications" element={<Application />} />
      </Routes>
    </AdminLayout>
  );
}
