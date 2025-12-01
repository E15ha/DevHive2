// middleware/upload.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = path.join(__dirname, "..", "uploads");

    // ✅ PROFILE PICS → uploads/userProfiles
    if (file.fieldname === "profilePic") {
      folder = path.join(folder, "userProfiles");
    }
    // BLOGS
    else if (["mainImage", "sectionImages"].includes(file.fieldname)) {
      folder = path.join(folder, "blogs");
    }
    // COURSES
    else if (
      file.fieldname === "image" ||
      file.fieldname.startsWith("moduleImage_") ||
      file.fieldname.startsWith("module_")
    ) {
      folder = path.join(folder, "courses");
    }
    // FALLBACK
    else {
      folder = path.join(folder, "misc");
    }

    ensureDir(folder);
    // ---- debug
    console.log("[UPLOAD] field:", file.fieldname, "→", folder);
    cb(null, folder);
  },

  filename: function (req, file, cb) {
    const unique = `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, unique);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ok = allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype);
  cb(ok ? null : new Error("Only image files are allowed (jpg, jpeg, png, webp)"), ok);
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 },
});
