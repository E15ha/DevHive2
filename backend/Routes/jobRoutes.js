// routes/JobRoutes.js
const express = require("express");
const router = express.Router();
const Job = require("../Models/Job");

const {
  addJob,
  getAllJobs,
  updateJob,
  deleteJob,
  getFilters, 
} = require("../Controllers/JobController");

// ✅ Add a new job
router.post("/", addJob);

// ✅ Get all jobs
router.get("/", getAllJobs);

// ✅ Get filters (industries, locations, jobTypes, levels)
router.get("/filters", getFilters);

// ✅ Get single job by ID
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.status(200).json(job);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch job", error: err.message });
  }
});

// ✅ Update job by ID
router.put("/:id", updateJob);

// ✅ Delete job by ID
router.delete("/:id", deleteJob);

module.exports = router;
