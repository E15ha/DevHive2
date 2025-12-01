// src/components/Userpanel/tutorial/TutorialContent/TutorialContent.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./TutorialContent.css";
import fetchWithAuth from "../../../../api/api"; 
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function TutorialContent() {
  const navigate = useNavigate();
  // ✅ API_BASE sirf yahan define hoga
  const API_BASE = "http://localhost:8080";

  // Get current user data from localStorage
  const uid = localStorage.getItem("currentUserId") || "anon";
  const userEmail = localStorage.getItem("currentUserEmail") || "anon";

  const [courses, setCourses] = useState([]);
  // ... (baaki saari states waisi hi rahengi) ..
  
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSidePanel, setShowSidePanel] = useState(false);
  const [submissionId, setSubmissionId] = useState(null);
  const [repositoryLink, setRepositoryLink] = useState("");
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [submissionFeedback, setSubmissionFeedback] = useState("");
  const [projectStatus, setProjectStatus] = useState("locked"); // locked, active, late, completed
const [projectDeadline, setProjectDeadline] = useState(null);
const [extensionRequest, setExtensionRequest] = useState("none");
const [isStartingProject, setIsStartingProject] = useState(false);
const [isRequestingExtension, setIsRequestingExtension] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [moduleCertificateUrl, setModuleCertificateUrl] = useState(null);
  const [moduleSuccessMessage, setModuleSuccessMessage] = useState("");
  const [completedLessons, setCompletedLessons] = useState([]);
  const [completedProjects, setCompletedProjects] = useState([]);
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const [progressMessage, setProgressMessage] = useState("");
  const [allCourseProgress, setAllCourseProgress] = useState({
    lessons: [],
    projects: [],
  });
  const [moduleProgress, setModuleProgress] = useState([]);
// ✅ Force Refresh Progress when Project is Approved
  useEffect(() => {
    if (submissionStatus === "approved") {
      fetchCourseProgress();
      fetchModuleProgress(); // Force module progress re-calc
    }
  }, [submissionStatus]);
  // Fetch courses, modules, and lessons based on user's assessment
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!userEmail || userEmail === "anon") {
          setError("User not authenticated");
          setLoading(false);
          return;
        }
        
        // ❌ Yahan se API_BASE Hata diya
        // const token = localStorage.getItem("token"); // fetchWithAuth khud karega
        

        const res = await fetchWithAuth(
          `${API_BASE}/api/lessons/courses-for-user?email=${encodeURIComponent(
            userEmail
          )}`
          // Headers aur credentials khud lag jaayeinge
        );

        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

        const data = await res.json();
        console.log("DATA RECEIVED FROM BACKEND:", data);
        setCourses(data.courses || []);
      } catch (err) {
        console.error("Error fetching courses:", err);
        if (err.message !== 'User not authenticated') {
          setError(err.message || "Failed to fetch courses");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [userEmail]);

  // Fetch project submission when a project is selected
  useEffect(() => {
    if (selectedProject && selectedModule && selectedCourse) {
      fetchProjectSubmission();
    }
  }, [selectedProject, selectedModule, selectedCourse]);

  // Fetch progress when a course or module is selected
  useEffect(() => {
    if (selectedCourse) {
      fetchCourseProgress();
      fetchModuleStatuses(); // ✅ 4. CALL new function
    }
  }, [selectedCourse]); // ✅ 4. CALL new function

  useEffect(() => {
    if (selectedModule) {
      fetchModuleProgress();
    }
  }, [selectedModule]);
  // ✅ Sync Project Status from Progress Data
useEffect(() => {
  if (selectedProject && allCourseProgress.projects) {
    // Find the progress record for this specific project
    const progress = allCourseProgress.projects.find(
      (p) => p.projectId === selectedProject._id
    );

    if (progress) {
      setProjectStatus(progress.status || "locked");
      setProjectDeadline(progress.deadline ? new Date(progress.deadline) : null);
      setExtensionRequest(progress.extensionRequest || "none");
      
      // Also update submission status if available
      if (progress.status === "completed") setSubmissionStatus("approved");
      else if (progress.status === "submitted") setSubmissionStatus("pending");
    } else {
      // No progress found = Not Started
      setProjectStatus("locked");
      setProjectDeadline(null);
      setExtensionRequest("none");
    }
  }
}, [selectedProject, allCourseProgress]);
  useEffect(() => {
    // ❌ Yahan se API_BASE Hata diya
    const token = localStorage.getItem("token"); // Yeh check zaroori hai

    if (!token || (!selectedLesson && !selectedProject)) {
      return; // Interval start nahin hoga
    }

    // Ping karne wala helper function
    const sendActivityPing = () => {
      if (!localStorage.getItem("token")) {
        console.warn("User logged out, stopping activity ping.");
        clearInterval(intervalId); // User logout ho gaya hai, interval stop karein
        return;
      }

      console.log("... 🐝 Sending activity ping ..."); // Debugging ke liye
      
      // ✅ 'fetch' ko 'fetchWithAuth' se replace karein
      fetchWithAuth(`${API_BASE}/api/activity/ping`, {
        method: "POST",
      }).catch((err) => {
        if (err.message !== 'User not authenticated') {
          console.error("Activity ping failed:", err);
        }
      });
    };

    sendActivityPing();
    const intervalId = setInterval(sendActivityPing, 60000); 

    return () => {
      console.log("Clearing activity ping interval.");
      clearInterval(intervalId);
    };
    
  }, [selectedLesson, selectedProject]); // Yeh effect har baar run hoga jab lesson ya project change hoga


  const fetchCourseProgress = async () => {
    try {
      // ❌ Yahan se API_BASE Hata diya
      // const token = localStorage.getItem("token"); // fetchWithAuth khud karega

      const res = await fetchWithAuth(
        `${API_BASE}/api/lesson-progress/course/${selectedCourse._id}`
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      const data = await res.json();

      setAllCourseProgress({
        lessons: data.data || [],
        projects: [],
      });

      setCompletedLessons(data.data || []);

      const projectPromises = selectedCourse.modules.map((module) =>
        fetchWithAuth(`${API_BASE}/api/project-progress/module/${module._id}`)
        .then((res) => (res.ok ? res.json() : { data: [] }))
      );

      const projectResults = await Promise.all(projectPromises);
      const allProjects = projectResults.flatMap((result) => result.data || []);

      setAllCourseProgress((prev) => ({
        ...prev,
        projects: allProjects,
      }));
      setCompletedProjects(allProjects);
    } catch (err) {
      if (err.message !== 'User not authenticated') {
        console.error("Error fetching course progress:", err);
      }
    }
  };

  // ✅ 2. ADD NEW FUNCTION to fetch statuses
  // ✅ YEH NAYA FUNCTION HAI
  const fetchModuleStatuses = async () => {
    if (!selectedCourse) return; // Make sure course is selected

    try {
      // ❌ Yahan se API_BASE Hata diya
      // const token = localStorage.getItem("token"); // fetchWithAuth khud karega
      
      // Call the NEW "start" endpoint
      const res = await fetchWithAuth(
        `${API_BASE}/api/lesson-progress/module-progress/start`, // Naya endpoint
        {
          method: "POST", // Method is now POST
          body: JSON.stringify({ courseId: selectedCourse._id }), // Send the courseId
        }
      );
      
      if (!res.ok) throw new Error("Failed to fetch module progress");
      
      const data = await res.json();
      if (data.success) {
        setModuleProgress(data.data || []);
      }
    } catch (err) {
      if (err.message !== 'User not authenticated') {
        console.error("Error fetching module statuses:", err);
      }
    }
  };

  const fetchModuleProgress = async () => {
    // ... (logic waisa hi hai) ...
    const moduleLessons = allCourseProgress.lessons.filter(
      (lesson) => lesson.moduleId === selectedModule._id
    );
    const moduleProjects = allCourseProgress.projects.filter(
      (project) => project.moduleId === selectedModule._id
    );

    setCompletedLessons(moduleLessons);
    setCompletedProjects(moduleProjects);
  };

  // ... (handleCourseSelect, handleModuleSelect, etc. waisi hi rahengi) ...
  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    setShowSidePanel(true);
    // Reset selections
    setSelectedModule(null);
    setSelectedLesson(null);
    setSelectedProject(null);
    setRepositoryLink("");
    setSubmissionStatus(null);
    setSubmissionFeedback("");
    setSubmissionId(null);
    setCompletedLessons([]);
    setCompletedProjects([]);
  };

  const handleModuleSelect = (module) => {
    //If the selected module is same as current, do nothing
    if (selectedModule?._id === module._id) return;
    setSelectedModule(module);
    setSelectedLesson(null);
    setSelectedProject(null);
    setRepositoryLink("");
    setSubmissionStatus(null);
    setSubmissionFeedback("");
    setSubmissionId(null);
    setCompletedLessons([]);
    setCompletedProjects([]);
  };

  const handleLessonSelect = (lesson) => {
    setSelectedLesson(lesson);
    setSelectedProject(null);
    setRepositoryLink("");
    setSubmissionStatus(null);
    setSubmissionFeedback("");
    setSubmissionId(null);
    setProjectStatus("locked");
    setExtensionRequest("none");
  };

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
    setSelectedLesson(null);
  };

  const closeSidePanel = () => {
    setShowSidePanel(false);
  };

  const getTotalLessons = (course) => {
    return course.modules.reduce(
      (total, module) => total + (module.lessons?.length || 0),
      0
    );
  };

  const getCourseProgress = (course) => {
    const totalLessons = getTotalLessons(course);
    // console.log("Total lessons in course:", totalLessons);
    if (totalLessons === 0) return 0;

    // console.log("All course progress lessons:", allCourseProgress);
    const completedCount = allCourseProgress.lessons.filter(
      (lesson) => lesson.courseId === course._id
    ).length;

    // console.log("Completed lessons in course:", completedCount);
    return Math.round((completedCount / totalLessons) * 100);
  };

 // ✅ FIXED: Progress bar only increases if project status is 'completed'
const getModuleProgress = (module) => {
  if (!module) return 0;

  const totalLessons = module.lessons?.length || 0;
  const totalProjects = module.projects?.length || 0;
  const totalItems = totalLessons + totalProjects;

  if (totalItems === 0) return 0;

  const completedLessonCount = (allCourseProgress.lessons || []).filter(
    (lesson) => lesson?.moduleId && lesson.moduleId === module._id
  ).length;

  // 👇 UPDATED LOGIC HERE
  const completedProjectCount = (allCourseProgress.projects || []).filter(
    (project) => 
      project?.moduleId === module._id && 
      project?.status === "completed" // <-- Only count approved projects
  ).length;

  return Math.round(
    ((completedLessonCount + completedProjectCount) / totalItems) * 100
  );
};

  const isLessonCompleted = (lessonId) => {
    if (!lessonId || !Array.isArray(allCourseProgress.lessons)) return false;

    return allCourseProgress.lessons.some(
      (lesson) => lesson?.lessonId && lesson.lessonId === lessonId
    );
  };

  // ✅ FIXED: Only return true if status is EXPLICITLY 'completed' (Admin Approved)
const isProjectCompleted = (projectId) => {
  if (!projectId || !Array.isArray(allCourseProgress.projects)) return false;

  return allCourseProgress.projects.some(
    (project) => 
      project?.projectId === projectId && 
      project?.status === "completed" // <-- Added this check
  );
};

  const isModuleCompleted = (module) => {
    if (!module) return false;

    const totalLessons = module.lessons?.length || 0;
    const totalProjects = module.projects?.length || 0;

    if (totalLessons === 0 && totalProjects === 0) return false;

    const completedLessonCount = (allCourseProgress.lessons || []).filter(
      (lesson) => lesson?.moduleId && lesson.moduleId === module._id
    ).length;

    const completedProjectCount = (allCourseProgress.projects || []).filter(
      (project) => project?.moduleId && project.moduleId === module._id
    ).length;

    return (
      completedLessonCount === totalLessons &&
      completedProjectCount === totalProjects
    );
  };


  const getModuleStatus = (moduleId, index) => { // <-- Yahan 'index' add karein
    
    // 1. Database se progress haasil karein
    const progress = moduleProgress.find((p) => p.moduleId === moduleId);

    // 2. Agar module "Completed" hai, toh hamesha "Completed" hi dikhayein
    if (progress && progress.status === "Completed") {
      return "Completed";
    }

    // 3. Agar yeh pehla module hai (index 0), toh hamesha "Unlocked" dikhayein
    if (index === 0) {
      return "Unlocked";
    }

    // 4. Agar yeh pehla module NAHIN hai (e.g., index 1, 2, 3...)
    if (index > 0) {
      // Pichla module (index - 1) haasil karein
      const prevModule = selectedCourse.modules[index - 1];
      if (!prevModule) {
        return "Locked"; // Agar pichla module na milay (safety check)
      }

      // Pichlay module ka status DB se check karein
      const prevModuleProgress = moduleProgress.find(
        (p) => p.moduleId === prevModule._id
      );

      // Agar pichla module "Completed" hai, toh is module ko "Unlocked" karein
      if (prevModuleProgress && prevModuleProgress.status === "Completed") {
        return "Unlocked";
      }
    }

    // 5. Warna, module "Locked" hai
    return "Locked";
  };
  // Mark lesson as complete
  const handleMarkLessonComplete = async () => {
    if (!selectedLesson) return;

    setIsMarkingComplete(true);

    try {
      // ❌ Yahan se API_BASE Hata diya
      // const token = localStorage.getItem("token"); // fetchWithAuth khud karega

      const res = await fetchWithAuth(`${API_BASE}/api/lesson-progress/complete`, {
        method: "POST",
        body: JSON.stringify({
          courseId: selectedCourse._id,
          moduleId: selectedModule._id,
          lessonId: selectedLesson._id,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      const data = await res.json();

      if (data.success) {
        // ✅ Success Toast
        toast.success("Lesson marked as complete!");
        
        setAllCourseProgress((prev) => ({
          ...prev,
          lessons: [...prev.lessons, data.data],
        }));
        setCompletedLessons((prev) => [...prev, data.data]);
      } else {
        // ✅ Error Toast (Fixed)
        toast.error(data.message || "Failed to mark lesson as complete");
      }
    } catch (err) {
      if (err.message !== 'User not authenticated') {
        console.error("Error marking lesson as complete:", err);
        // ✅ Error Toast (Fixed)
        toast.error("Failed to mark lesson as complete. Please try again.");
      }
    } finally {
      setIsMarkingComplete(false);
    }
  };
  
  const canMarkModuleComplete = (module) => {
    // ... (logic waisa hi hai) ...
    if (!module) return false;
    const totalLessons = module.lessons?.length || 0;
    const totalProjects = module.projects?.length || 0;
    const completedLessons = (allCourseProgress.lessons || []).filter(
      (lesson) => lesson?.moduleId && lesson.moduleId === module._id
    ).length;
    const completedProjects = (allCourseProgress.projects || []).filter(
      (project) => project?.moduleId && project.moduleId === module._id
    ).length;
    return completedLessons === totalLessons && completedProjects === totalProjects;
  };

  // Handle marking a full module as complete
  const handleMarkModuleComplete = async (selectedModule) => {
    // ❌ Token check ki zaroorat nahin
    // const token = localStorage.getItem("token");
    // if (!token) {
    //   alert("You must be logged in to mark module as complete");
    //   return;
    // }

    setIsMarkingComplete(true);
    setModuleSuccessMessage("");
    setModuleCertificateUrl(null);

    try {
      const response = await fetchWithAuth(
        `${API_BASE}/api/lesson-progress/module-progress/complete`,
        {
          method: "POST",
          body: JSON.stringify({
            courseId: selectedCourse._id,
            moduleId: selectedModule._id,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        console.log("✅ Module Completed:", data);
        setModuleSuccessMessage(data.message);
        setModuleCertificateUrl(`${API_BASE}${data.certificate}`); // API_BASE use karein
        
        fetchModuleStatuses(); // ✅✅✅ YEH LINE ADD KAREIN ✅✅✅
        
      } else {
        setModuleSuccessMessage(data.message || "Error marking module complete");
      }
    } catch (err) {
      if (err.message !== 'User not authenticated') {
        console.error("Error:", err);
        setModuleSuccessMessage("Something went wrong");
      }
    } finally {
      setIsMarkingComplete(false);
    }
  };

  // Get level class for badge
  const getLevelClass = (level) => {
    // ... (logic waisa hi hai) ...
    switch (level) {
      case "Beginner":
        return "tc-level-beginner";
      case "Intermediate":
        return "tc-level-intermediate";
      case "Advanced":
        return "tc-level-advanced";
      default:
        return "tc-level-intermediate";
    }
  };

  // Update the handleProjectSubmission function
  const handleProjectSubmission = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmissionMessage("");
  
    if (!selectedCourse || !selectedModule || !selectedProject) {
        console.warn("Project fetch skipped: Course/Module/Project not selected.");
        return; 
    }

    try {

      const moduleIndex = selectedCourse.modules.findIndex(
        (module) => module._id === selectedModule._id
      );

      const isUpdate = submissionStatus !== null;
      const url = isUpdate
        ? `${API_BASE}/api/project-submissions/${submissionId}`
        : `${API_BASE}/api/project-submissions`;

      const method = isUpdate ? "PUT" : "POST";

      const body = isUpdate
        ? { repositoryLink }
        : {
            courseId: selectedCourse._id,
            moduleId: selectedModule._id,
            projectId: selectedProject._id,
            repositoryLink,
          };

      const res = await fetchWithAuth(url, {
        method,
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      const data = await res.json();

      if (data.success) {
        setSubmissionStatus("incomplete");
        setSubmissionMessage(
          isUpdate
            ? "Repository link updated successfully!"
            : "Project submitted successfully!"
        );

        if (!isUpdate) {
          setSubmissionId(data.data._id);
        }
      } else {
        setSubmissionMessage(data.message || "Failed to submit project");
      }
    } catch (err) {
      if (err.message !== 'User not authenticated') {
        console.error("Error submitting project:", err);
        setSubmissionMessage("Failed to submit project. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  // ✅ 1. HANDLE START PROJECT (Starts Timer)
const handleStartProject = async () => {
  setIsStartingProject(true);
  try {
    // ❌ API_BASE yahan use hoga
    const res = await fetchWithAuth(`${API_BASE}/api/project-progress/start`, {
      method: "POST",
      body: JSON.stringify({
        userId: uid,
        courseId: selectedCourse._id,
        moduleId: selectedModule._id,
        projectId: selectedProject._id,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      // Update local state immediately
      setProjectStatus("active");
      setProjectDeadline(new Date(data.deadline));
      fetchCourseProgress(); // Refresh global progress to be safe
      toast.success(`Project Started! Due: ${new Date(data.deadline).toLocaleDateString()}`, {
        autoClose: 5000, // Keep it open a bit longer so they can read the date
      });
      } else {
      // ✅ REPLACED ALERT WITH TOAST
      toast.error(data.message || "Failed to start project");
    
    }
  } catch (err) {
    console.error(err);
    toast.error("Error starting project");
  } finally {
    setIsStartingProject(false);
  }
};

// ✅ 2. HANDLE EXTENSION REQUEST
const handleRequestExtension = async () => {
  setIsRequestingExtension(true);
  try {
    // Note: You need to ensure you have a route for this, or use a generic update route
    // For now, let's assume you added a route or we can use a placeholder alert
    const res = await fetchWithAuth(`${API_BASE}/api/project-progress/request-extension`, {
      method: "POST",
      body: JSON.stringify({ 
        userId: uid, 
        projectId: selectedProject._id 
      }),
    });
    
    if (res.ok) {
      setExtensionRequest("pending");
      toast.success("Extension requested! Waiting for Admin approval.");
    } else {
      const data = await res.json();
      toast.error(data.message || "Failed to request extension.");
    }
  } catch (err) {
    toast.error("Error sending request.");
  } finally {
    setIsRequestingExtension(false);
  }
};

  // Update the fetchProjectSubmission function
  const fetchProjectSubmission = async () => {
    try {
      // ❌ Yahan se API_BASE Hata diya
      // const token = localStorage.getItem("token"); // fetchWithAuth khud karega

      const res = await fetchWithAuth(`${API_BASE}/api/project-submissions/user`);

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      const data = await res.json();

      const moduleIndex = selectedCourse.modules.findIndex(
        (module) => module._id === selectedModule._id
      );

      const submission = data.data.find(
        (sub) =>
          sub.projectId === selectedProject._id &&
          sub.courseId._id === selectedCourse._id &&
          sub.moduleId === selectedModule._id
      );

      if (submission) {
        setRepositoryLink(submission.repositoryLink);
        setSubmissionStatus(submission.status);
        setSubmissionFeedback(submission.feedback);
        setSubmissionId(submission._id); // Store the submission ID
      } else {
        setRepositoryLink("");
        setSubmissionStatus(null);
        setSubmissionFeedback("");
        setSubmissionId(null); // Clear the submission ID
      }
    } catch (err) {
      if (err.message !== 'User not authenticated') {
        console.error("Error fetching project submission:", err);
      }
    }
  };

  if (loading) {
    return (
      <div className="tc-loading-container">
        <div className="tc-loading-text">Loading courses...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tc-error-container">
        <p className="tc-error-text">Error: {error}</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="tc-back-button"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="tc-error-container">
        <p className="tc-error-text">No courses found for your skill level.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="tc-back-button"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="tc-container">
      {/* Header */}
      <header className="tc-header">
        <button className="tc-back-btn" onClick={() => window.history.back()}>
          ←
        </button>
        <h1>Learning Dashboard</h1>
      </header>

      {/* Main Content */}
      <div className="tc-main-content">
        {/* Course Cards */}
        {!showSidePanel && (
          <div className="tc-courses-container">
            <h2 className="tc-courses-title">Available Courses</h2>
            <div className="tc-courses-grid">
              {courses.map((course) => {
                // ❌ Yahan se API_BASE Hata diya
                const imageUrl = course.image
                  ? `${API_BASE}/${course.image.replace(/^\/+/, "")}`
                  : "/placeholder-course.png"; // optional fallback

                return (
                  <div
                    key={course._id}
                    className="tc-course-card"
                    onClick={() => handleCourseSelect(course)}
                  >
                    <div className="tc-course-image">
                      <img src={imageUrl} alt={course.title} />
                    </div>
                    <div className="tc-course-content">
                      <h3 className="tc-course-title">{course.title}</h3>
                      <p className="tc-course-description">
                        {course.description}
                      </p>
                      <div className="tc-course-meta">
                        <span
                          className={`tc-level-badge ${getLevelClass(
                            course.level
                          )}`}
                        >
                          {course.level}
                        </span>
                      </div>
                      <div className="tc-course-stats">
                        <span>{course.modules.length} Modules</span>
                        <span>{getTotalLessons(course)} Lessons</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Side Panel and Main Content Area */}
        {showSidePanel && selectedCourse && (
          <>
            {/* Side Panel */}
            <div className="tc-side-panel">
              <div className="tc-panel-header">
                <div className="tc-panel-title-wrapper">
                  <h2 className="tc-panel-title">{selectedCourse.title}</h2>
                  <button onClick={closeSidePanel} className="tc-close-btn">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
                <p className="tc-panel-description">
                  {selectedCourse.description}
                </p>
              </div>

              <div className="tc-modules-section">
                <h3 className="tc-modules-title">Modules</h3>
                <div className="tc-module-list">
                  
                 {selectedCourse.modules.map((module, index) => { 
                    const status = getModuleStatus(module._id, index); // <-- Yahan 'index' pass karein
                    const isLocked = status === "Locked";
                    const isCompleted = status === "Completed";
                    return (
                      <div
                        key={module._id}
                        className={`tc-module-item ${
                          isLocked ? "locked" : ""
                        }`}
                      >
                        <div
                          className={`tc-module-header ${
                            selectedModule?._id === module._id ? "active" : ""
                          }`}
                          onClick={() => !isLocked && handleModuleSelect(module)}
                          style={{
                            cursor: isLocked ? "not-allowed" : "pointer",
                          }}
                        >
                          <div className="tc-module-info">
                            {isLocked ? (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="tc-module-icon"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            ) : (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="tc-module-icon"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                              </svg>
                            )}
                            <span className="tc-module-name">
                              {module.name}
                            </span>
                            {isCompleted && ( // Use isCompleted from status
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="tc-module-complete-icon"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            )}
                          </div>
                          <div className="tc-module-progress">
                            <div className="tc-module-progress-bar">
                              <div
                                className="tc-module-progress-fill"
                                style={{
                                  width: `${getModuleProgress(module)}%`,
                                }}
                              ></div>
                            </div>
                            <span className="tc-module-progress-text">
                              {getModuleProgress(module)}%
                            </span>
                          </div>
                        </div>

                        {selectedModule?._id === module._id && (
                          <div className="tc-module-content">
                            <div className="tc-lessons-list">
                              {module.lessons && module.lessons.length > 0 ? (
                                module.lessons.map((lesson) => (
                                  <div
                                    key={lesson._id}
                                    className={`tc-lesson-item ${
                                      selectedLesson?._id === lesson._id
                                        ? "active"
                                        : ""
                                    } ${
                                      isLessonCompleted(lesson._id)
                                        ? "completed"
                                        : ""
                                    }`}
                                    onClick={() => handleLessonSelect(lesson)}
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="tc-lesson-icon"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                      />
                                    </svg>
                                    <span className="tc-lesson-name">
                                      {lesson.heading}
                                    </span>
                                    {isLessonCompleted(lesson._id) && (
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="tc-lesson-complete-icon"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                      </svg>
                                    )}
                                  </div>
                                ))
                              ) : (
                                <p className="tc-no-lessons">
                                  No lessons available
                                </p>
                              )}

                              {module.projects && module.projects.length > 0 && (
                                <div className="tc-projects-section">
                                  <p className="tc-projects-label">Projects</p>
                                  {module.projects.map((project) => (
                                    <div
                                      key={project._id}
                                      className={`tc-project-item ${
                                        selectedProject?._id === project._id
                                          ? "active"
                                          : ""
                                      } ${
                                        isProjectCompleted(project._id)
                                          ? "completed"
                                          : ""
                                      }`}
                                      onClick={() =>
                                        handleProjectSelect(project)
                                      }
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="tc-project-icon"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                                        />
                                      </svg>
                                      <span className="tc-project-name">
                                        {project.name}
                                      </span>
                                      {isProjectCompleted(project._id) && (
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          className="tc-project-complete-icon"
                                          fill="none"
                                          viewBox="0 0 24 24"
                                          stroke="currentColor"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                          />
                                        </svg>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="tc-content-area">
              {selectedLesson && (
                <div className="tc-lesson-content">
                  <h1 className="tc-lesson-heading">
                    {selectedLesson.heading}
                  </h1>

                  {selectedLesson.videoUrl && (
                    <div className="tc-video-container">
                      <iframe
                        src={selectedLesson.videoUrl}
                        title={selectedLesson.heading}
                        allowFullScreen
                      />
                    </div>
                  )}

                  {selectedLesson.sections &&
                    selectedLesson.sections.map((section, index) => (
                      <div key={index} className="tc-section">
                        {section.content && (
                          <div
                            className="tc-section-content"
                            dangerouslySetInnerHTML={{
                              __html: section.content,
                            }}
                          />
                        )}

                        {section.image && (
                          <div className="tc-section-image">
                            <img src={section.image} alt={`section-${index}`} />
                          </div>
                        )}

                        {section.codeSnippet && (
                          <div className="tc-code-example">
                            <h3 className="tc-code-label">Example</h3>
                            <div className="tc-code-block">
                              <pre>
                                <code>{section.codeSnippet}</code>
                              </pre>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                  <div className="tc-lesson-actions">
                    <button
                      className="tc-try-button"
                      onClick={() =>
                        navigate("/tutorial/compiler", {
                          state: { lesson: selectedLesson },
                        })
                      }
                    >
                      Try Yourself →
                    </button>

                    {!isLessonCompleted(selectedLesson._id) && (
                      <button
                        className="tc-mark-complete-btn"
                        onClick={handleMarkLessonComplete}
                        disabled={isMarkingComplete}
                      >
                        {isMarkingComplete ? "Marking..." : "Mark as Complete"}
                      </button>
                    )}

                    
                  </div>
                </div>
              )}

              {selectedProject && (
                <div className="tc-project-content">
                  <h1 className="tc-project-heading">{selectedProject.name}</h1>
                  <p className="tc-project-description">
                    {selectedProject.description}
                  </p>

                  <div className="tc-project-details">
                    <h3 className="tc-details-label">Project Details</h3>
                    <div className="tc-details-card">
                      <p className="tc-detail-item">
                        <span className="tc-detail-label">Duration:</span>{" "}
                        {selectedProject.duration}
                      </p>
                      <div>
                        <span className="tc-detail-label">Topics:</span>
                        <div className="tc-topics-list">
                          {selectedProject.topics.map((topic, index) => (
                            <span key={index} className="tc-topic-badge">
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Project Submission Form */}
                  {/* ----------------- PROJECT WORKSPACE START ----------------- */}
<div className="tc-workspace">
  <h3 className="tc-workspace-label">Project Workspace</h3>

  {/* 1. IF LOCKED (Show Start Button) */}
  {projectStatus === "locked" && (
    <div className="tc-start-project-box">
      <p>This project is a timed challenge. Once you start, the timer begins.</p>
      <p><strong>Duration:</strong> {selectedProject.duration || "2 Days"}</p>
      <button 
        className="tc-start-btn" 
        onClick={handleStartProject}
        disabled={isStartingProject}
      >
        {isStartingProject ? "Starting..." : " Start Project Challenge"}
      </button>
    </div>
  )}

  {/* 2. IF ACTIVE / SUBMITTED / COMPLETED (Show Timer + Form) */}
  {projectStatus !== "locked" && (
    <>
      {/* TIMER BADGE */}
      <div className={`tc-deadline-badge ${new Date() > projectDeadline ? "expired" : "active"}`}>
        <span>Deadline: {projectDeadline?.toLocaleDateString()}</span>
        {projectStatus === "active" && new Date() < projectDeadline && (
          <span className="tc-days-left">
             ({Math.ceil((projectDeadline - new Date()) / (1000 * 60 * 60 * 24))} days left)
          </span>
        )}
      </div>

      {/* LATE ALERT */}
      {new Date() > projectDeadline && projectStatus !== "completed" && projectStatus !== "submitted" && (
        <div className="tc-late-alert">
          <h4>⚠️ Deadline Missed</h4>
          <p>You cannot submit this project anymore.</p>
          
          {extensionRequest === "none" && (
            <button 
              className="tc-extension-btn" 
              onClick={handleRequestExtension}
              disabled={isRequestingExtension}
            >
              {isRequestingExtension ? "Requesting..." : "Request +2 Days Extension"}
            </button>
          )}
          
          {extensionRequest === "pending" && (
            <p className="tc-pending-msg">⏳ Extension Request Pending (Waiting for Admin)</p>
          )}
        </div>
      )}

      {/* SUBMISSION FORM (Visible if Active or Pending Approval) */}
      {(projectStatus === "active" || submissionStatus === "approved" || submissionStatus === "pending") && (
        <>
          <p className="tc-workspace-description">
            Please provide the link to your public GitHub repository.
          </p>

          {/* Existing Status/Feedback Display */}
          {submissionStatus && (
            <div className={`tc-submission-status tc-status-${submissionStatus}`}>
              <div className="tc-status-header">
                <span className="tc-status-text">
                  Status: {submissionStatus.charAt(0).toUpperCase() + submissionStatus.slice(1)}
                </span>
              </div>
              {submissionFeedback && (
                <div className="tc-feedback">
                  <p className="tc-feedback-label">Feedback:</p>
                  <p className="tc-feedback-content">{submissionFeedback}</p>
                </div>
              )}
            </div>
          )}

          {/* Form */}
          {submissionStatus !== "approved" && projectStatus === "active" && (
            <form className="tc-submission-form" onSubmit={handleProjectSubmission}>
              <div className="tc-form-group">
                <label htmlFor="repositoryLink" className="tc-form-label">
                  GitHub Repository URL
                </label>
                <input
                  type="url"
                  id="repositoryLink"
                  className="tc-form-input"
                  placeholder="https://github.com/username/repository"
                  value={repositoryLink}
                  onChange={(e) => setRepositoryLink(e.target.value)}
                  required
                  disabled={submissionStatus === "approved"}
                />
              </div>

              {submissionMessage && (
                <div className={`tc-message ${submissionMessage.includes("success") ? "tc-success" : "tc-error"}`}>
                  {submissionMessage}
                </div>
              )}

              <button
                type="submit"
                className="tc-submit-button"
                disabled={isSubmitting || submissionStatus === "approved"}
              >
                {isSubmitting ? "Submitting..." : submissionStatus ? "Update Repository" : "Submit Project"}
              </button>
            </form>
          )}

          {submissionStatus === "approved" && (
            <div className="tc-approved-message">
              <p>Congratulations! Your project has been approved.</p>
            </div>
          )}
        </>
      )}
    </>
  )}

  {/* ----------------- CERTIFICATE SECTION (PRESERVED) ----------------- */}
  <div className="tc-mark-module-section">
    <button
      className={`tc-mark-complete-btn ${isMarkingComplete ? "disabled" : ""}`}
      onClick={() => handleMarkModuleComplete(selectedModule)}
      disabled={isMarkingComplete || !canMarkModuleComplete(selectedModule)}
    >
      {isMarkingComplete ? "Checking..." : "Mark Module as Complete"}
    </button>

    {moduleSuccessMessage && (
      <div className="tc-certificate-box">
        <p className="tc-certificate-message">{moduleSuccessMessage}</p>
        {moduleCertificateUrl && (
          <button
            className="tc-download-btn"
            onClick={() => window.open(moduleCertificateUrl, "_blank")}
          >
          View / Download Certificate
          </button>
        )}
      </div>
    )}
  </div>
  {/* ----------------- PROJECT WORKSPACE END ----------------- */}
</div>
                </div>
              )}
              {!selectedLesson && !selectedProject && selectedModule && (
                <div className="tc-empty-state">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="tc-empty-icon"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <h3 className="tc-empty-title">{selectedModule.name}</h3>
                  <p className="tc-empty-description">
                    {selectedModule.description}
                  </p>
                  <p className="tc-empty-hint">
                    Select a lesson or project from the sidebar to get started
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}