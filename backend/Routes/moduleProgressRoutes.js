// src/Routes/moduleProgressRoutes.js
const express = require("express");
const router = express.Router();
const ModuleProgress = require("../Models/ModuleProgress"); // model banana hoga agar nahi hai
const { protect } = require("../Middlewares/AuthMiddleware");


// POST /api/module-progress/complete
router.post("/complete", protect, async (req, res) => {
  try {
    const { courseId, moduleId } = req.body;
    const userId = req.user?._id;

    if (!courseId || !moduleId) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    const progress = await ModuleProgress.create({
      userId,
      courseId,
      moduleId,
      completedAt: new Date(),
    });

    res.json({ success: true, data: progress });
  } catch (error) {
    console.error("Error marking module as complete:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

module.exports = router;
