const mongoose = require("mongoose");

const projectProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      // ref: "Module" (Optional since Module is embedded in Course)
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      // ref: "Project" (Removed ref since Project is embedded in Course)
    },

    /* -------------------------------------------
       ⏱️ NEW: Timer & Status Logic
       This handles the "2 Days Duration" feature
    ------------------------------------------- */
    status: {
      type: String,
      enum: ["locked", "active", "submitted", "completed", "late"],
      default: "locked", 
      // locked: User hasn't clicked "Start" yet
      // active: Timer is running, user can upload
      // submitted: User uploaded code, waiting for Admin
      // completed: Admin approved it
      // late: Deadline passed
    },

    startDate: {
      type: Date, // When user clicked "Start Project"
    },

    deadline: {
      type: Date, // The calculated Due Date (Start + Duration)
    },

    /* -------------------------------------------
       ⏳ NEW: Extension Logic
       This handles the "Request +2 Days" feature
    ------------------------------------------- */
    extensionRequest: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
    },

    completedAt: {
      type: Date,
      default: null, // Only set this when status becomes 'completed'
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a user has only one progress record per project
projectProgressSchema.index({ userId: 1, projectId: 1 }, { unique: true });

module.exports = mongoose.model("ProjectProgress", projectProgressSchema);