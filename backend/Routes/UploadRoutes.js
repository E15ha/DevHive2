// backend/Routes/uploadRoute.js
const router = require("express").Router();
const path = require("path");
const { protect } = require("../Middlewares/AuthMiddleware");
const upload = require("../Middlewares/upload");

// POST /api/upload/profile  (fieldname must be 'profilePic')
router.post("/upload/profile", protect, upload.single("profilePic"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });

  // Make a RELATIVE path under /uploads and force forward slashes
  const rel = path
    .relative(path.join(process.cwd(), "uploads"), req.file.path)
    .replace(/\\/g, "/"); // <= important on Windows

  // e.g. rel === "userProfiles/file-123.png"
  return res.json({
    filename: req.file.filename,
    path: rel,               // <-- Save THIS in DB
    url: `/uploads/${rel}`,  // <-- Use directly in <img src>
  });
});

module.exports = router;
