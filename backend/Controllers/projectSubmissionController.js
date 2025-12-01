const ProjectSubmission = require("../Models/ProjectSubmission");
const Course = require("../Models/Course");
const asyncHandler = require("express-async-handler");

// @desc    Create a new project submission
// @route   POST /api/project-submissions
// @access  Private
const createProjectSubmission = asyncHandler(async (req, res) => {
  const { courseId, moduleId, projectId, repositoryLink } = req.body;
  const userId = req.user.userId;

  // Verify the course exists
  const course = await Course.findById(courseId);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Course not found",
    });
  }

  // Verify the module exists in the course
  const _module = course.modules.id(moduleId);
  if (!_module) {
    return res.status(404).json({
      success: false,
      message: "Module not found in this course",
    });
  }

  // Verify the project exists in the module
  const project = _module.projects.id(projectId);
  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found in this module",
    });
  }

  // Check if user already submitted this project
  const existingSubmission = await ProjectSubmission.findOne({
    courseId,
    moduleId: _module._id,
    projectId,
    userId,
  });

  if (existingSubmission) {
    return res.status(400).json({
      success: false,
      message: "You have already submitted this project",
    });
  }

  const submission = await ProjectSubmission.create({
    courseId,
    moduleId: _module._id,
    projectId,
    userId,
    repositoryLink,
  });

  res.status(201).json({
    success: true,
    data: submission,
  });
});

// @desc    Get all project submissions for a user
// @route   GET /api/project-submissions/user
// @access  Private
const getUserProjectSubmissions = asyncHandler(async (req, res) => {
  const userId = req.user.userId;

  const submissions = await ProjectSubmission.find({ userId })
    .populate("courseId", "title level")
    .sort({ createdAt: -1 });

  // For each submission, get the module and project details
  const submissionsWithDetails = await Promise.all(
    submissions.map(async (submission) => {
      // submission.courseId is populated, but we still fetch the raw course to get module details
      const course = await Course.findById(submission.courseId);
      
      // 🚨 FIX 1: Critical Null check for course
      if (!course) {
        console.warn(`Course ID ${submission.courseId} not found for user submission.`);
        return {
          ...submission.toObject(),
          // Default structure for frontend safety
          moduleDetails: { name: 'Course Deleted', level: 'N/A' },
          projectDetails: { name: 'N/A', duration: 'N/A' },
        };
      }
      
      const module = course.modules.id(submission.moduleId);

      // 🚨 FIX 2: Null check for module
      if (!module) {
        console.warn(`Module ID ${submission.moduleId} not found in course ${course._id}.`);
        return {
          ...submission.toObject(),
          moduleDetails: { name: 'Module Deleted', level: 'N/A' },
          projectDetails: { name: 'N/A', duration: 'N/A' },
        };
      }
      
      const project = module.projects.id(submission.projectId);
      
      // 🚨 FIX 3: Null check for project
      if (!project) {
        console.warn(`Project ID ${submission.projectId} not found in module ${submission.moduleId}.`);
        return {
          ...submission.toObject(),
          moduleDetails: { name: module.name, level: module.level },
          projectDetails: { name: 'Project Deleted', duration: 'N/A' },
        };
      }

      return {
        ...submission.toObject(),
        moduleDetails: {
          name: module.name,
          description: module.description,
          level: module.level,
        },
        projectDetails: {
          name: project.name,
          description: project.description,
          duration: project.duration,
          topics: project.topics,
          image: project.image,
        },
      };
    })
  );

  res.status(200).json({
    success: true,
    count: submissionsWithDetails.length,
    data: submissionsWithDetails,
  });
});

// @desc    Get project submission by ID
// @route   GET /api/project-submissions/:id
// @access  Private
const getProjectSubmissionById = asyncHandler(async (req, res) => {
  const submission = await ProjectSubmission.findById(req.params.id)
    .populate("courseId", "title level")
    .populate("userId", "name email")
    .populate("reviewedBy", "name email");

  if (!submission) {
    return res.status(404).json({
      success: false,
      message: "Project submission not found",
    });
  }

  // Get module and project details from the course
  const course = await Course.findById(submission.courseId);
  // 🚨 FIX 4: Null check for course
  if (!course) {
    return res.status(404).json({ success: false, message: "Associated course not found" });
  }

  const module = course.modules.id(submission.moduleId);
  // 🚨 FIX 5: Null check for module
  if (!module) {
    return res.status(404).json({ success: false, message: "Associated module not found" });
  }

  const project = module.projects.id(submission.projectId);
  // 🚨 FIX 6: Null check for project
  if (!project) {
    return res.status(404).json({ success: false, message: "Associated project not found" });
  }

  const submissionWithDetails = {
    ...submission.toObject(),
    moduleDetails: {
      name: module.name,
      description: module.description,
      level: module.level,
    },
    projectDetails: {
      name: project.name,
      description: project.description,
      duration: project.duration,
      topics: project.topics,
      image: project.image,
    },
  };

  // Check if user is the owner or an admin
  if (
    submission.userId._id.toString() !== req.user.userId &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to access this submission",
    });
  }

  res.status(200).json({
    success: true,
    data: submissionWithDetails,
  });
});

// @desc    Update project submission status (admin only)
const updateProjectSubmissionStatus = asyncHandler(async (req, res) => {
  const { status, feedback } = req.body;
  const adminId = req.user.userId;
  if (!["incomplete", "approved", "rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid status value",
    });
  }
  const submission = await ProjectSubmission.findById(req.params.id);
  if (!submission) {
    return res.status(404).json({
      success: false,
      message: "Project submission not found",
    });
  }
  submission.status = status;
  submission.feedback = feedback || "";
  submission.reviewedAt = Date.now();
  submission.reviewedBy = adminId;
  await submission.save();

  // If the project is approved, mark it as complete in the ProjectProgress collection
  if (status === "approved") {
    const ProjectProgress = require("../Models/ProjectProgress");

    try {
      await ProjectProgress.create({
        userId: submission.userId,
        moduleId: submission.moduleId,
        projectId: submission.projectId,
      });
      console.log(
        `Project ${submission.projectId} marked as complete for user ${submission.userId}`
      );
    } catch (error) {
      console.error("Error marking project as complete:", error);
      // Don't fail the request if we can't mark the project as complete
    }
  }

  // Fetch the complete submission with populated fields
  const updatedSubmission = await ProjectSubmission.findById(submission._id)
    .populate("courseId", "title level")
    .populate("userId", "name email")
    .populate("reviewedBy", "name email");

  // Get module and project details
  const course = await Course.findById(updatedSubmission.courseId);
  // 🚨 FIX 7: Null check for course
  if (!course) {
    return res.status(500).json({ success: false, message: "Associated course not found during status update" });
  }

  const module = course.modules.id(updatedSubmission.moduleId);
  // 🚨 FIX 8: Null check for module
  if (!module) {
    return res.status(500).json({ success: false, message: "Associated module not found during status update" });
  }

  const project = module.projects.id(updatedSubmission.projectId);
  // 🚨 FIX 9: Null check for project
  if (!project) {
    return res.status(500).json({ success: false, message: "Associated project not found during status update" });
  }

  // Return the complete submission with details
  const submissionWithDetails = {
    ...updatedSubmission.toObject(),
    moduleDetails: {
      name: module.name,
      description: module.description,
      level: module.level,
    },
    projectDetails: {
      name: project.name,
      description: project.description,
      duration: project.duration,
      topics: project.topics,
      image: project.image,
    },
  };

  res.status(200).json({
    success: true,
    data: submissionWithDetails,
  });
});
// @desc    Get all project submissions (admin only)
const getAllProjectSubmissions = asyncHandler(async (req, res) => {
  // Extract status filter from query params if present
  const { status } = req.query;
  const filter = status ? { status } : {};

  const submissions = await ProjectSubmission.find(filter)
    .populate("courseId", "title level")
    .populate("userId", "name email")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });

  // For each submission, get the module and project details
  const submissionsWithDetails = await Promise.all(
    submissions.map(async (submission) => {
      const course = await Course.findById(submission.courseId);

      // 🚨 FIX 10: Null check for course
      if (!course) {
        console.warn(`[Admin List] Course ID ${submission.courseId} not found.`);
        return {
          ...submission.toObject(),
          moduleDetails: { name: 'Course Deleted (Admin)', level: 'N/A' },
          projectDetails: { name: 'N/A', duration: 'N/A' },
        };
      }

      const module = course.modules.id(submission.moduleId);
      // 🚨 FIX 11: Null check for module
      if (!module) {
        console.warn(`[Admin List] Module ID ${submission.moduleId} not found in course ${course._id}.`);
        return {
          ...submission.toObject(),
          moduleDetails: { name: 'Module Deleted (Admin)', level: 'N/A' },
          projectDetails: { name: 'N/A', duration: 'N/A' },
        };
      }

      const project = module.projects.id(submission.projectId);
      // 🚨 FIX 12: Null check for project
      if (!project) {
        console.warn(`[Admin List] Project ID ${submission.projectId} not found in module ${submission.moduleId}.`);
        return {
          ...submission.toObject(),
          moduleDetails: { name: module.name, level: module.level },
          projectDetails: { name: 'Project Deleted (Admin)', duration: 'N/A' },
        };
      }

      return {
        ...submission.toObject(),
        moduleDetails: {
          name: module.name,
          description: module.description,
          level: module.level,
        },
        projectDetails: {
          name: project.name,
          description: project.description,
          duration: project.duration,
          topics: project.topics,
          image: project.image,
        },
      };
    })
  );

  res.status(200).json({
    success: true,
    count: submissionsWithDetails.length,
    data: submissionsWithDetails,
  });
});

// @desc    Update project submission repository link
const updateProjectSubmission = asyncHandler(async (req, res) => {
  const { repositoryLink } = req.body;
  const userId = req.user.userId;

  const submission = await ProjectSubmission.findById(req.params.id);

  if (!submission) {
    return res.status(404).json({
      success: false,
      message: "Project submission not found",
    });
  }

  console.log("Submission User ID:", submission.userId.toString());
  console.log("Request User ID:", userId);
  // Check if user is the owner
  // Check if the user is the owner using the .equals() method
  if (!submission.userId.equals(userId)) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to update this submission",
    });
  }

  // Only allow updating if status is 'incomplete'
  if (submission.status !== "incomplete") {
    return res.status(400).json({
      success: false,
      message: "Cannot update a submission that has already been reviewed",
    });
  }

  submission.repositoryLink = repositoryLink;
  await submission.save();

  res.status(200).json({
    success: true,
    data: submission,
  });
});
// @desc    Get count of user's completed (approved) projects
const getCompletedProjectsCount = asyncHandler(async (req, res) => {
  const userId = req.user.userId;

  try {
    const count = await ProjectSubmission.countDocuments({
      userId: userId,
      status: "approved",
    });

    res.status(200).json({
      success: true,
      count: count,
    });
  } catch (error) {
    console.error("Error fetching completed projects count:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});
module.exports = {
  createProjectSubmission,
  getUserProjectSubmissions,
  getProjectSubmissionById,
  updateProjectSubmissionStatus,
  getAllProjectSubmissions,
  updateProjectSubmission,
  getCompletedProjectsCount,
};