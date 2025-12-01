const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
  moduleId: { type: String },
  type: { type: String, enum: ["module", "course"], required: true },
  fileUrl: { type: String, required: true },
  issueDate: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Certificate", certificateSchema);
