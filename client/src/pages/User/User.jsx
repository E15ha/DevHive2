import React from 'react';
import { Routes, Route } from 'react-router-dom';

import DashboardLayout from '../../components/Userpanel/DashboardLayout/DashboardLayout.jsx';
import MatchedCourses from '../../components/Userpanel/MatchedModules/MatchedModules/MatchedModules.jsx';
import Settings from '../../components/Userpanel/Setting-user/Setting-user.jsx';
import Dashboard from '../../components/Userpanel/dashboard/dashboard.jsx';
import Communityy from '../../components/Userpanel/Communityy/Communityy.jsx';
import CourseDetails from '../../components/Userpanel/MatchedModules/ModulesDetails/ModulesDetails.jsx';
import JobApplyForm from '../../components/Userpanel/Jobs/JobApplyForm/JobApplyForm.jsx';
import SkillTestResultCard from '../../components/Userpanel/dashboard/SkillTestResult/SkillTestResult.jsx';
import Jobss from "../../components/Userpanel/Jobs/Jobs.jsx";
import JobsDetails from "../../components/Userpanel/Jobs/JobsDetails/JobsDetails.jsx";
import ApplicationsList from "../../components/admin/Applications/ApplicationsList.jsx";
import MatchedModules from "../../components/Userpanel/MatchedModules/MatchedModules/MatchedModules.jsx";
import ModulesDetails from "../../components/Userpanel/MatchedModules/ModulesDetails/ModulesDetails.jsx";
import JobApplicationForm from '../../components/Userpanel/Jobs/JobApplyForm/JobApplyForm.jsx';
export default function UserRoutes() {
  return (
    <Routes>
      {/* Parent route: DashboardLayout wraps all user pages */}
      <Route path="/" element={<DashboardLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        
        <Route path="matched-courses" element={<MatchedCourses />} />
        <Route path="settings" element={<Settings />} />
        <Route path="/jobs" element={<Jobss />} />
        <Route path="communityy" element={<Communityy />} />
          <Route path="learn" element={<SkillTestResultCard overallLevel="Intermediate" onStartLearning={() => { window.location.href = '/matched-courses'; }} />} />
         <Route path="/course/:id" element={<CourseDetails />} /> 
         <Route path="/jobs/:id" element={<JobsDetails />} />
         <Route path="/apply/:id" element={<JobApplyForm />} />
         <Route path="/admin/applications" element={<ApplicationsList />} />
          <Route path="/modules" element={<MatchedModules />} />
          <Route path="/modules/:id" element={<ModulesDetails />} />

          <Route path="/apply/:jobId" element={<JobApplicationForm />} />
      </Route>
    </Routes>
  );
}
