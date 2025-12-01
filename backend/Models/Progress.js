const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  currentLevel: { type: String, required: true },
  currentModule: { type: String, required: true },
  completedModules: [String],

  submittedProjects: [
    {
      module: String,
      projectUrl: String,
      status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending",
      },
    },
  ],

  certificates: [
    {
      moduleName: String,
      issueDate: Date,
      certificateUrl: String,
    },
  ],
});

module.exports = mongoose.model("Progress", progressSchema);
