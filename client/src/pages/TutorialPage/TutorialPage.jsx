// src/pages/TutorialPage.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";

import DashboardLayout from "../../components/Userpanel/Tutorial/DashboardLayout/DashboardLayout";
import TutorialCompiler from "../../components/Userpanel/Tutorial/TutorialCompiler/TutorialCompiler";
import TutorialContent from "../../components/Userpanel/Tutorial/TutorialContent/TutorialContent";
import TutorialSidebar from "../../components/Userpanel/Tutorial/TutorialSidebar/TutorialSidebar";

export default function TutorialPage() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <DashboardLayout
           
            sidebar={<TutorialSidebar />}
          >
            <>
              <TutorialContent />
             
            </>
          </DashboardLayout>
        }
      />

      {/* Other isolated routes if needed */}
      <Route path="/compiler" element={<TutorialCompiler />} />
      <Route path="/content" element={<TutorialContent />} />
      <Route path="/sidebar" element={<TutorialSidebar />} />
    </Routes>
  );
}
