const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const Certificate = require("../Models/Certificate");

async function generateCertificate(user, item, type) {
  const doc = new PDFDocument({
    size: "A4",
    layout: "landscape",
    margin: 0,
  });

  const certDir = path.join("public", "certificates");
  if (!fs.existsSync(certDir)) fs.mkdirSync(certDir, { recursive: true });

  const fileName = `${user.name.replace(/\s+/g, "_")}_${item.title}_${type}.pdf`;
  const filePath = path.join(certDir, fileName);
  const fileUrl = `/certificates/${fileName}`;

  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);

  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;

  /* ---------------- BACKGROUND ---------------- */
  doc.rect(0, 0, pageWidth, pageHeight).fill("#ffffff");

  /* ---------------- BORDER (DEVHIVE GOLD) ---------------- */
  doc.lineWidth(10).strokeColor("#fbbf24") // DevHive Gold 1
    .rect(20, 20, pageWidth - 40, pageHeight - 40)
    .stroke();

  doc.lineWidth(3).strokeColor("#d97706") // DevHive Gold Dark
    .rect(40, 40, pageWidth - 80, pageHeight - 80)
    .stroke();

  /* ---------------- LOGO (TOP LEFT) ---------------- */
  const logoPath = path.join(__dirname, "logo.png");

  /* ---------------- WATERMARK ---------------- */
  if (fs.existsSync(logoPath)) {
    doc.opacity(0.08);
    doc.image(logoPath, pageWidth / 2 - 180, pageHeight / 2 - 140, { width: 360 });
    doc.opacity(1);
  }

  /* ---------------- TITLE DECOR LINES (NO POSITION CHANGE) ---------------- */
  doc.strokeColor("#d97706")  // DevHive gold dark
    .lineWidth(2)
    .moveTo(170, 85)
    .lineTo(pageWidth - 170, 85)
    .stroke();

  doc.strokeColor("#fbbf24")  // DevHive gold soft
    .lineWidth(1)
    .moveTo(220, 100)
    .lineTo(pageWidth - 220, 100)
    .stroke();

  /* ---------------- TITLE & TEXT (DEVHIVE COLORS) ---------------- */

  doc.font("Helvetica-Bold")
    .fontSize(45)
    .fillColor("#d97706") // DevHive gold-dark
    .text("CERTIFICATE OF ACHIEVEMENT", 0, 110, { align: "center" });

  doc.font("Helvetica")
    .fontSize(20)
    .fillColor("#64748b") // Slate / DevHive neutral
    .text("This certificate is proudly presented to", 0, 170, { align: "center" });

  doc.font("Helvetica-Bold")
    .fontSize(40)
    .fillColor("#0f172a") // DevHive navy
    .text(user.name, 0, 220, { align: "center" });

  doc.font("Helvetica")
    .fontSize(20)
    .fillColor("#475569") // Slate Gray
    .text("for successfully completing the course", 0, 270, { align: "center" });

  const courseTitle = `${item.title}`;
  doc.font("Helvetica-Bold")
    .fontSize(22)
    .fillColor("#0f172a") // DevHive navy
    .text(courseTitle, 60, 325, {
      align: "center",
      width: pageWidth - 120
    });

  /* ---------------- SIGNATURE ---------------- */
  const signaturePath = path.join(__dirname, "signature.jpg");
  const signatureWidth = 160;
  const signatureY = 390;

  if (fs.existsSync(signaturePath)) {
    doc.image(signaturePath, pageWidth / 2 - signatureWidth / 2, signatureY, {
      width: signatureWidth,
    });
  }

  doc.font("Helvetica-Bold")
    .fontSize(16)
    .fillColor("#0f172a") // Navy
    .text("Certification Authority", 0, signatureY + 80, { align: "center" });

  /* ---------------- DATE ---------------- */
  doc.font("Helvetica")
    .fontSize(14)
    .fillColor("#475569")
    .text(`Issued on: ${new Date().toLocaleDateString()}`, 0, 500, { align: "center" });

  /* ---------------- FOOTER ---------------- */
  doc.fontSize(10)
    .fillColor("#64748b") // Slate Gray
    .text("© DevHive Learning Platform | www.devhive.io", 0, pageHeight - 75, { align: "center" });

  doc.end();

  return new Promise((resolve) => {
    stream.on("finish", async () => {
      await Certificate.create({
        userId: user._id,
        courseId: item._id,
        type,
        fileUrl,
      });
      resolve(fileUrl);
    });
  });
}

module.exports = { generateCertificate };
 