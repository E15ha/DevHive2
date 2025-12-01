// Routes/CourseRoutes.js (or AdminRouter section)
const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const controller = require("../Controllers/CourseController");

// ensure uploads dir
const dir = path.join(__dirname, "..", "uploads", "courses");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, dir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${Date.now()}${ext}`);
  },
});
const fileFilter = (_req, file, cb) =>
  /jpeg|jpg|png|gif|webp/.test(file.mimetype) ? cb(null, true) : cb(new Error("Only images allowed"));

const uploadAny = multer({ storage, fileFilter, limits: { fileSize: 20 * 1024 * 1024 } }).any();
const withUploadAny = (h) => (req, res) =>
  uploadAny(req, res, (err) => (err ? res.status(400).json({ message: err.message }) : h(req, res)));

// CRUD courses
router.post("/courses", withUploadAny(controller.addCourse));        // create
router.get("/courses", controller.getAllCourses);                    // list
router.get("/courses/:id", controller.getCourseById);                // read
router.put("/courses/:id", withUploadAny(controller.updateCourse));  // update
router.delete("/courses/:id", controller.deleteCourse);              // delete

// extra utilities
router.get("/modules/:id", controller.getModuleById);
router.get("/projects", controller.listProjects);
router.put("/projects", controller.updateProjectInCourse);
router.delete("/projects", controller.deleteProjectFromCourse);

module.exports = router;
