// Controllers/AdminController.js
const Admin = require('../Models/Admin');
const User  = require('../Models/User');
// ✅ NEW IMPORTS FOR PROJECT REVIEW
const ProjectSubmission = require('../Models/ProjectSubmission');
const ProjectProgress = require('../Models/ProjectProgress');

const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

const BASE_URL = process.env.PUBLIC_BASE_URL || 'http://localhost:8080';

/** remove a file if exists (relative to project root) */
function safeUnlink(rel) {
  try {
    if (!rel) return;
    const abs = path.join(__dirname, '..', rel);
    if (fs.existsSync(abs)) fs.unlinkSync(abs);
  } catch {}
}
function toUrl(rel) {
  if (!rel) return '';
  const clean = rel.replace(/\\/g, '/').replace(/^\.\//, '');
  return `${BASE_URL}/${clean}`;
}

// ✅ GET /api/admin/profile/me  (auto-create if missing)
const getAdminProfile = async (req, res) => {
  try {
    const uid = req.user?.userId; // protect sets userId
    if (!uid) return res.status(401).json({ message: 'Unauthorized' });

    const user = await User.findById(uid).select('firstName lastName email role');
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role !== 'admin') return res.status(403).json({ message: 'Not an admin' });

    let admin = await Admin.findOne({ user: uid });

    // 🔧 auto-create minimal profile first time
    if (!admin) {
      admin = await Admin.create({
        user: uid,
        firstName: user.firstName || '',
        lastName:  user.lastName  || '',
        email:     user.email,
        phone: '',
        department: '',
        bio: '',
        profilePic: '',
        role: 'admin',
      });
    }

    return res.json({
      _id: admin._id,
      user: admin.user,
      firstName: admin.firstName || user.firstName || '',
      lastName:  admin.lastName  || user.lastName  || '',
      email:     admin.email     || user.email     || '',
      phone: admin.phone || '',
      department: admin.department || '',
      bio: admin.bio || '',
      profilePic: admin.profilePic || '',
      profilePicUrl: admin.profilePic ? toUrl(admin.profilePic) : '',
      role: 'admin',
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    });
  } catch (err) {
    console.error('❌ getAdminProfile:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ POST /api/admin/profile  (create/update current admin)
const saveOrUpdateAdmin = async (req, res) => {
  try {
    const uid = req.user?.userId;
    if (!uid) return res.status(401).json({ message: 'Unauthorized' });

    const { firstName, lastName, email, phone, department, bio, password } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    let admin = await Admin.findOne({ user: uid });
    const newPic = req.file ? `uploads/admins/${req.file.filename}` : null;

    if (admin) {
      if (newPic && admin.profilePic) safeUnlink(admin.profilePic);

      admin.firstName = firstName ?? admin.firstName;
      admin.lastName  = lastName  ?? admin.lastName;
      admin.email     = email     ?? admin.email;
      admin.phone     = phone     ?? admin.phone;
      admin.department= department?? admin.department;
      admin.bio       = bio       ?? admin.bio;
      if (password) admin.password = await bcrypt.hash(password, 10);
      if (newPic)    admin.profilePic = newPic;

      await admin.save();
      return res.json({
        message: '✅ Admin updated',
        admin: { ...admin.toObject(), profilePicUrl: admin.profilePic ? toUrl(admin.profilePic) : '' },
      });
    }

    // create
    const hashed = password ? await bcrypt.hash(password, 10) : undefined;
    const newAdmin = await Admin.create({
      user: uid,
      firstName: firstName ?? '',
      lastName:  lastName  ?? '',
      email,
      phone: phone ?? '',
      department: department ?? '',
      bio: bio ?? '',
      password: hashed,
      profilePic: newPic || '',
      role: 'admin',
    });

    return res.status(201).json({
      message: '✅ Admin created',
      admin: { ...newAdmin.toObject(), profilePicUrl: newAdmin.profilePic ? toUrl(newAdmin.profilePic) : '' },
    });
  } catch (error) {
    console.error('❌ saveOrUpdateAdmin:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ✅ NEW: Admin Reviews Project (Approve/Reject)
const reviewProjectSubmission = async (req, res) => {
  try {
    const { submissionId, status, feedback } = req.body; 
    // status: "approved" | "rejected"

    // 1. Find Submission
    const submission = await ProjectSubmission.findById(submissionId);
    if (!submission) return res.status(404).json({ message: "Submission not found" });

    // 2. Update Submission Record (Feedback & Status)
    submission.status = status;
    submission.feedback = feedback || "";
    submission.reviewedAt = Date.now();
    submission.reviewedBy = req.user.userId; 
    await submission.save();

    // 3. Update ProjectProgress (The Timer System)
    if (status === "rejected") {
      // Give +2 Days Extension
      const newDeadline = new Date();
      newDeadline.setDate(newDeadline.getDate() + 2);

      await ProjectProgress.findOneAndUpdate(
        { userId: submission.userId, projectId: submission.projectId },
        {
          $set: {
            status: "active", // Re-open for submission
            deadline: newDeadline,
            extensionRequest: "none"
          }
        }
      );
    } 
    else if (status === "approved") {
      // Mark as Completed (Fixes the 95% -> 100% bug)
      await ProjectProgress.findOneAndUpdate(
        { userId: submission.userId, projectId: submission.projectId },
        {
          $set: {
            status: "completed", // ✅ This triggers the progress bar update
            completedAt: Date.now()
          }
        }
      );
    }

    return res.json({ 
      success: true, 
      message: `Project ${status === "approved" ? "Approved" : "Rejected"}` 
    });

  } catch (err) {
    console.error('❌ reviewProjectSubmission:', err);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = { 
  saveOrUpdateAdmin, 
  getAdminProfile, 
  reviewProjectSubmission // ✅ Export the new function
};