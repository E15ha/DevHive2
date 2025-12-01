const express = require("express");
const router = express.Router();
const {
  createProjectSubmission,
  getUserProjectSubmissions,
  getProjectSubmissionById,
  updateProjectSubmissionStatus,
  getAllProjectSubmissions,
  updateProjectSubmission,
  getCompletedProjectsCount,
} = require("../Controllers/projectSubmissionController");
// Change 'admin' to 'isAdmin' to match your exported middleware
const { protect, isAdmin } = require("../Middlewares/AuthMiddleware");

router
  .route("/")
  .post(protect, createProjectSubmission)
  // Use 'isAdmin' here
  .get(protect, isAdmin, getAllProjectSubmissions);

router.route("/user").get(protect, getUserProjectSubmissions);
router
  .route("/stats/completed-count")
  .get(protect, getCompletedProjectsCount);
router
  .route("/:id")
  .get(protect, getProjectSubmissionById)
  .put(protect, updateProjectSubmission);

// And use 'isAdmin' here as well
router
  .route("/:id/status")
  .put(protect, isAdmin, updateProjectSubmissionStatus);

module.exports = router;
