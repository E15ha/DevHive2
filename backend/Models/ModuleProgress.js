const mongoose = require("mongoose");

const moduleProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  moduleId: { type: mongoose.Schema.Types.ObjectId, required: true }, // <-- Correct: No 'ref'
  
  status: {
    type: String,
    enum: ["Locked", "Unlocked", "Completed"],
    default: "Locked",
  },
  
  completedAt: { type: Date }, // <-- Correct: No 'default'
});

// ✅ Add this index to prevent duplicates
moduleProgressSchema.index({ userId: 1, moduleId: 1 }, { unique: true });

module.exports = mongoose.model("ModuleProgress", moduleProgressSchema);