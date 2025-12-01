const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');

// IMPORTANT: Import the controller we just made
const applicationController = require('../Controllers/ApplicationController');


router.put("/:id", applicationController.updateApplicationStatus); // For Accepting
router.delete("/:id", applicationController.deleteApplication);    // For Deleting

module.exports = router;
// --- Multer Configuration ---
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const folder = path.join(__dirname, '../uploads/resumes/');
    cb(null, folder);
  },
  filename: function (req, file, cb) {
    // Unique filename: fieldname-timestamp.extension
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const filetypes = /pdf|doc|docx|jpeg|jpg|png/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);
  if (extname && mimetype) cb(null, true);
  else cb(new Error('Only PDF/DOC/DOCX/JPG/PNG files are allowed'));
};

const upload = multer({ storage, fileFilter });

// --- Routes ---

// GET: Fetch all applications
router.get("/", applicationController.getApplications);

// POST: Submit a new application (Apply Middleware -> Then Controller)
router.post("/", upload.single('resume'), applicationController.applyForJob);

// PUT: Update status (Accept/Delete)
router.put("/:id", applicationController.updateApplicationStatus);

module.exports = router;