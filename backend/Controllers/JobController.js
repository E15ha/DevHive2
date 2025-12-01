// Controllers/JobController.js
const Job = require("../Models/Job");

// ✅ Add Job
const addJob = async (req, res) => {
  try {
    const newJob = new Job(req.body);
    await newJob.save();
    res.status(201).json({ message: "Job created successfully", job: newJob });
  } catch (err) {
    res.status(500).json({ message: "Failed to create job", error: err.message });
  }
};

// ✅ Get All Jobs (Alphabetical only)
const getAllJobs = async (req, res) => {
  try {
    // sirf title k hisaab se ascending (A → Z)
    const jobs = await Job.find().sort({ title: 1 });
    res.status(200).json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch jobs", error: err.message });
  }
};

// ✅ Static Filters (baqi static rakhte hain)
const getFilters = async (req, res) => {
  try {
    res.status(200).json({
      industries: ["Software", "Finance", "Marketing"],
      locations: ["Lahore", "Karachi", "Islamabad"],
      jobTypes: ["Full-time", "Part-time"],
      levels: ["Beginner", "Intermediate", "Expert"],
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch filters", error: err.message });
  }
};

// ✅ Update Job
const updateJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.status(200).json({ message: "Job updated successfully", job });
  } catch (err) {
    res.status(500).json({ message: "Failed to update job", error: err.message });
  }
};

// ✅ Delete Job
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.status(200).json({ message: "Job deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete job", error: err.message });
  }
};

module.exports = {
  addJob,
  getAllJobs,
  getFilters,
  updateJob,
  deleteJob,
};
