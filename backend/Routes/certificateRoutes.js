// src/routes/certificateRoutes.js
const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const PDFDocument = require("pdfkit");

// POST /api/certificates/generate
router.post("/generate", async (req, res) => {
  try {
    const { userEmail, courseId, moduleId } = req.body;

    if (!userEmail || !courseId || !moduleId) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    // Create a unique certificate filename
    const fileName = `${userEmail.replace(/[@.]/g, "_")}_${moduleId}.pdf`;
    const filePath = path.join(__dirname, `../uploads/certificates/${fileName}`);

    // Ensure directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Generate certificate using PDFKit
    const doc = new PDFDocument({ size: "A4", layout: "landscape" });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(26).fillColor("#333").text("Certificate of Completion", {
      align: "center",
    });

    doc.moveDown(1);
    doc.fontSize(18).text(`Awarded to: ${userEmail}`, { align: "center" });
    doc.moveDown(0.5);
    doc.text(`For successfully completing the module: ${moduleId}`, { align: "center" });

    doc.moveDown(2);
    doc.fontSize(12).text(`Issued by: DevHive Academy`, { align: "center" });
    doc.end();

    // Wait until the PDF file is written
    stream.on("finish", () => {
      res.json({
        success: true,
        certificateUrl: `certificates/${fileName}`,
      });
    });
  } catch (err) {
    console.error("Error generating certificate:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

module.exports = router;
