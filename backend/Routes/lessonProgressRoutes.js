// src/routes/lessonProgressRoutes.js
const express = require("express");
const router = express.Router();
const {
  markLessonComplete,
  markModuleComplete,
  getCourseProgress,
  getModuleProgress,
  checkLessonCompletion,
  getOrStartModuleProgress,
} = require("../Controllers/lessonProgressController");
const { protect } = require("../Middlewares/AuthMiddleware");

router.post("/complete", protect, markLessonComplete);
router.get("/course/:courseId", protect, getCourseProgress);
router.get("/module/:moduleId", protect, getModuleProgress);
router.get("/check/:lessonId", protect, checkLessonCompletion);
router.post("/module-progress/complete", protect, markModuleComplete);
// ✅ YEH NAYI ROUTE ADD KAREIN
router.post("/module-progress/start", protect, getOrStartModuleProgress);
module.exports = router;
