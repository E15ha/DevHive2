// routes/lessonRoutes.js
const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const LessonCtrl = require("../Controllers/LessonController");

// ensure uploads/lessons dir
const dir = path.join(process.cwd(), "uploads", "lessons");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

// Multer only for IMAGES (no video files)
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, dir),
  filename: (_req, file, cb) =>
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path
        .extname(file.originalname)
        .toLowerCase()}`
    ),
});
const fileFilter = (_req, file, cb) => {
  /image\/(jpeg|jpg|png|gif|webp)/i.test(file.mimetype)
    ? cb(null, true)
    : cb(new Error("Only image files allowed"));
};
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 },
});

// middleware wrapper: allow JSON-only or multipart
const withUploadAny = (h) => (req, res) =>
  upload.any()(req, res, (err) =>
    err ? res.status(400).json({ message: err.message }) : h(req, res)
  );

const router = express.Router();

// CREATE
router.post("/add", withUploadAny(LessonCtrl.createLesson)); // POST /lessons/add

// READ (flexible)
router.get("/", LessonCtrl.listLessons); // GET  /lessons[?courseId=&moduleId=]
router.get("/courses-for-user", LessonCtrl.getCoursesForUser); // GET  /lessons/courses-for-user

router.get("/by-course/:courseId", LessonCtrl.listByCourse); // GET  /lessons/by-course/:courseId
router.get("/:id", LessonCtrl.getLesson); // GET  /lessons/:id

// UPDATE
router.put("/:id", withUploadAny(LessonCtrl.updateLesson)); // PUT  /lessons/:id

// DELETE
router.delete("/:id", LessonCtrl.deleteLesson); // DEL  /lessons/:id

module.exports = router;
