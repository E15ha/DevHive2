// routes/moduleRoutes.js
const express = require("express");
const router = express.Router();
const Course = require("../Models/Course");

// ✅ Saare modules get karne ka route
router.get("/modules", async (req, res) => {
  try {
    const courses = await Course.find(); // saare courses le aao
    res.json(courses); // isme har course ke andar modules honge
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// 🔹 Single course/module by id
router.get("/modules/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// ✅ Export router correctly
module.exports = router;
