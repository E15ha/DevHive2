// src/routes/projectProgressRoutes.js
const express = require("express");
const router = express.Router();
const {
  markProjectComplete,
  getModuleProjectProgress,
  checkProjectCompletion,
  startProject, // ✅ Import the new function
} = require("../Controllers/projectProgressController");

const { protect, isAdmin } = require("../Middlewares/AuthMiddleware");

router.post("/start", protect, startProject);

// Existing Admin Route (Mark Complete)
router.post("/complete", protect, isAdmin, markProjectComplete);

// Existing Check Routes
router.get("/module/:moduleId", protect, getModuleProjectProgress);
router.get("/check/:projectId", protect, checkProjectCompletion);

module.exports = router;