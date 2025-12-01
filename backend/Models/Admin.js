// Models/Admin.js
const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    // Link to main User (required)
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

    firstName: String,
    lastName: String,

    // Keep email on admin doc for convenience (but User also has email)
    email: { type: String, required: true, unique: true },

    phone: String,
    department: String,
    bio: String,
    password: String,          // optional (only if you store a separate admin password)
    profilePic: String,        // e.g. "uploads/admins/xxx.png"
    role: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', adminSchema);
