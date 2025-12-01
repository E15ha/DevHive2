const express = require("express");
const router = express.Router();
// 1. 'getTimeSpentStat' ko yahan import karein
const { 
  logActivityPing, 
  getWeeklyProgress, 
  getTimeSpentStat // <-- Yeh import add karein
} = require("../Controllers/activityController");
const { protect } = require("../Middlewares/AuthMiddleware"); // Apna auth middleware import karein

// 1. Har minute ping wala route
router.route("/ping").post(protect, logActivityPing);

// 2. 7-din Chart wala route
router.route("/stats/weekly-progress").get(protect, getWeeklyProgress);

// 3. "Time Spent" card wala route
//    👇 YEH ROUTE ADD KAREIN
router.route("/stats/time-spent").get(protect, getTimeSpentStat);

module.exports = router;