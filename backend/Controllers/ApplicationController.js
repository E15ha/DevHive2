require('dotenv').config(); // ✅ Load your .env variables
const Application = require("../Models/Application");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");

// --- 1. SETUP EMAIL TRANSPORTER ---
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // ✅ Reads from your .env file
    pass: process.env.EMAIL_PASS, // ✅ Reads from your .env file
  },
});

// --- Helper: Send Interview Email ---
const sendInterviewEmail = async (candidateEmail, candidateName) => {
  try {
    // Calculate Time: Current Time + 4 Hours
    const interviewDate = new Date();
    interviewDate.setHours(interviewDate.getHours() + 4);
    
    // Format time nicely (e.g., "02:30 PM")
    const timeString = interviewDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const mailOptions = {
      from: `DevHive HR <${process.env.EMAIL_USER}>`,
      to: candidateEmail,
      subject: "Good News! You have been selected for an Interview - DevHive",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #007bff;">DevHive Interview Invitation</h2>
          <h3>Hello ${candidateName},</h3>
          <p>We are pleased to inform you that your resume has been reviewed and <strong>Accepted</strong>.</p>
          <hr />
          <p>We have scheduled an initial interview for you.</p>
          <p><strong>📅 Time:</strong> Today at ${timeString} (4 hours from now)</p>
          <p><strong>🔗 Meeting Link:</strong> <a href="https://meet.google.com/your-meet-link-here">Join Google Meet</a></p>
          <hr />
          <p>Please be available 5 minutes before the scheduled time.</p>
          <p>Best Regards,<br/><strong>The DevHive Team</strong></p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent successfully to ${candidateEmail}`);
  } catch (error) {
    console.error("❌ Error sending email:", error);
  }
};

// --- Controller Functions ---

// @desc    Get all applications
// @route   GET /api/applications
exports.getApplications = async (req, res) => {
  try {
    const applications = await Application.find().populate("jobId");
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: "Error fetching applications", error: err.message });
  }
};

// @desc    Apply for a Job
// @route   POST /api/applications
exports.applyForJob = async (req, res) => {
  try {
    const resumePath = req.file ? req.file.filename : null;

    let education = [];
    let experience = [];
    try {
      education = req.body.education ? JSON.parse(req.body.education) : [];
      experience = req.body.experience ? JSON.parse(req.body.experience) : [];
    } catch (err) {
      return res.status(400).json({ message: "Invalid JSON data" });
    }

    const { name, email, jobId, skills, coverLetter } = req.body;

    const newApp = new Application({
      jobId,
      name,
      email,
      skills: skills || "",
      coverLetter: coverLetter || "",
      education,
      experience,
      resume: resumePath,
    });

    await newApp.save();
    res.status(201).json({ message: "Application submitted successfully!", application: newApp });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// @desc    Update Status (Accept -> Send Email)
// @route   PUT /api/applications/:id
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const application = await Application.findByIdAndUpdate(
      id,
      { status: status },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // 🔥 Trigger Email ONLY if status is 'Accepted'
    if (status === "Accepted") {
      // We don't await this so the UI updates immediately without waiting for email
      sendInterviewEmail(application.email, application.name);
    }

    res.status(200).json(application);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// @desc    Permanently Delete Application
// @route   DELETE /api/applications/:id
exports.deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 🔥 This removes it from the database completely
    const deletedApp = await Application.findByIdAndDelete(id);

    if (!deletedApp) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json({ message: "Application permanently deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};