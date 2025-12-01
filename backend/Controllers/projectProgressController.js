// src/controllers/projectProgressController.js
const ProjectProgress = require("../Models/ProjectProgress");
const Course = require("../Models/Course"); // ✅ Added Course Model
const asyncHandler = require("express-async-handler");

// @desc    Start a project (Start Timer & Set Deadline)
// @route   POST /api/project-progress/start
// @access  Private
const startProject = asyncHandler(async (req, res) => {
  const { userId, courseId, moduleId, projectId } = req.body;

  // 1. Check if progress already exists
  let progress = await ProjectProgress.findOne({ userId, projectId });

  // If already active, return existing info
  if (progress && progress.status === "active") {
    return res.status(200).json({
      success: true,
      message: "Project is already active",
      deadline: progress.deadline,
      status: progress.status,
    });
  }

  // 2. Fetch Duration from the Course Data
  const course = await Course.findById(courseId);
  if (!course) {
    res.status(404);
    throw new Error("Course not found");
  }

  // Find module and project
  const moduleItem = course.modules.find((m) => m._id.toString() === moduleId);
  if (!moduleItem) {
    res.status(404);
    throw new Error("Module not found");
  }

  const projectItem = moduleItem.projects.find((p) => p._id.toString() === projectId);
  if (!projectItem) {
    res.status(404);
    throw new Error("Project not found");
  }

  // Parse Duration (Default to 2 days if missing)
  const durationString = projectItem.duration || "2 Days";
  const durationDays = parseInt(durationString) || 2;

  // 3. Calculate Deadline
  const startDate = new Date();
  const deadline = new Date();
  deadline.setDate(startDate.getDate() + durationDays);

  // 4. Create or Update Progress
  progress = await ProjectProgress.findOneAndUpdate(
    { userId, projectId },
    {
      $set: {
        userId,
        moduleId,
        projectId,
        status: "active", // <-- Timer Starts
        startDate: startDate,
        deadline: deadline,
        extensionRequest: "none",
      },
    },
    { upsert: true, new: true } // Create if not exists
  );

  res.status(200).json({
    success: true,
    message: `Project Started! You have ${durationDays} days.`,
    deadline: progress.deadline,
    status: progress.status,
  });
});

// @desc    Mark a project as complete (Admin action)
// @route   POST /api/project-progress/complete
// @access  Private/Admin
const markProjectComplete = asyncHandler(async (req, res) => {
  const { userId, moduleId, projectId } = req.body;

  // Check if already COMPLETED (ignore if just 'active')
  const existingProgress = await ProjectProgress.findOne({
    userId,
    projectId,
  });

  if (existingProgress && existingProgress.status === "completed") {
    return res.status(400).json({
      success: false,
      message: "Project is already marked as complete",
    });
  }

  // Update or Create (Safe for existing records)
  const progress = await ProjectProgress.findOneAndUpdate(
    { userId, projectId },
    {
      $set: {
        userId,
        moduleId,
        projectId,
        status: "completed",
        completedAt: Date.now(),
      },
    },
    { upsert: true, new: true }
  );

  res.status(201).json({
    success: true,
    data: progress,
  });
});

// @desc    Get all completed projects for a user in a module
// @route   GET /api/project-progress/module/:moduleId
// @access  Private
const getModuleProjectProgress = asyncHandler(async (req, res) => {
  const { moduleId } = req.params;
  const userId = req.user.userId; // Assuming auth middleware sets this

  const progress = await ProjectProgress.find({
    userId,
    moduleId,
  });

  res.status(200).json({
    success: true,
    count: progress.length,
    data: progress,
  });
});

// @desc    Check if a project is completed
// @route   GET /api/project-progress/check/:projectId
// @access  Private
const checkProjectCompletion = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const userId = req.user.userId;

  const progress = await ProjectProgress.findOne({
    userId,
    projectId,
  });

  res.status(200).json({
    success: true,
    isCompleted: progress && progress.status === "completed", // Check specific status
    data: progress,
  });
});

module.exports = {
  startProject, // <-- Exported the new function
  markProjectComplete,
  getModuleProjectProgress,
  checkProjectCompletion,
};