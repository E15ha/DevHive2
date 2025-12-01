// Routes/AdminRouter.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ✅ Middleware
const { protect, isAdmin } = require("../Middlewares/AuthMiddleware");

// ✅ Controllers
const {
  saveOrUpdateAdmin,
  getAdminProfile,
  reviewProjectSubmission, // 👈 1. IMPORT THIS NEW FUNCTION
} = require("../Controllers/AdminController");

const {
  addCourse,
  getAllCourses,
  deleteCourse,
  updateCourse,
} = require("../Controllers/CourseController");
const { addJob, getAllJobs } = require("../Controllers/JobController");

// ✅ Models (for stats)
const UserModel = require("../Models/User");
const CourseModel = require("../Models/Course");
const AdminModel = require("../Models/Admin");

/* -----------------------------
   Uploads: ensure directory
------------------------------ */
const uploadDir = path.join(__dirname, "..", "uploads", "admins");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

/* -----------------------------
   Multer config (images only)
------------------------------ */
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const fileFilter = (_, file, cb) =>
  file.mimetype && file.mimetype.startsWith("image/")
    ? cb(null, true)
    : cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Only images"), false);

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// 🎯 helper: convert Multer errors → 400 instead of crashing
function handleMulterErr(err, _req, res, next) {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.message });
  }
  return next(err);
}

/* -----------------------------
   Health (easy mount check)
------------------------------ */
router.get("/health", (_req, res) => res.json({ ok: true }));

/* ===============================
   ✅ Admin Profile (protected)
================================ */
router.get("/profile/me", protect, isAdmin, getAdminProfile);

router.post(
  "/profile",
  protect,
  isAdmin,
  upload.single("profilePic"),
  handleMulterErr,
  saveOrUpdateAdmin
);

/* ===============================
   ✅ Jobs
================================ */
router.post("/jobs/add", protect, isAdmin, addJob);
router.get("/jobs", getAllJobs);

/* ===============================
   ✅ Project Reviews (NEW)
================================ */
// 👈 2. ADD THIS ROUTE
// POST http://localhost:8080/api/admin/project-review
router.post("/project-review", protect, isAdmin, reviewProjectSubmission);


/* ===============================
   ✅ Dashboard Stats
================================ */
router.get("/dashboard-stats", protect, isAdmin, async (_req, res) => {
  try {
    const [totalUsers, activeStudents, totalCourses, totalAdmins] =
      await Promise.all([
        UserModel.countDocuments(),
        UserModel.countDocuments({ role: "user" }),
        CourseModel.countDocuments(),
        AdminModel.countDocuments(),
      ]);

    res.json({
      stats: {
        totalUsers,
        activeStudents,
        totalCourses,
        totalAdmins,
        courseCompletions: 0,
      },
      recentActivities: [
        { title: "New user registered", desc: "…just now", dot: "green" },
        { title: "New course published", desc: "…1 hour ago", dot: "purple" },
      ],
    });
  } catch (err) {
    res.status(500).json({ message: "Dashboard stats error", error: String(err) });
  }
});

/* ===============================
   ✅ Users Management
================================ */
router.get("/users", protect, isAdmin, async (_req, res) => {
  try {
    const users = await UserModel.find({}, "-password");
    res.json(users);
  } catch {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

router.delete("/users/:id", protect, isAdmin, async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role === "admin")
      return res.status(403).json({ message: "Cannot delete admin users" });

    await user.deleteOne();
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: String(err) });
  }
});

/* ===============================
   ✅ Courses
================================ */
router.post("/courses/add", protect, isAdmin, addCourse);
router.get("/courses", getAllCourses);
router.delete("/courses/:id", protect, isAdmin, deleteCourse);
router.put("/courses/:id", protect, isAdmin, updateCourse);

module.exports = router;