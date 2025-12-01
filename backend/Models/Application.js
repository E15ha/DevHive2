const mongoose = require("mongoose");

const EducationSchema = new mongoose.Schema({
  degree: String,
  major: String,
  institute: String,
  startDate: String,
  endDate: String,
});

const ExperienceSchema = new mongoose.Schema({
  company: String,
  role: String,
  startDate: String,
  endDate: String,
  description: String,
});

const ApplicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    name: { type: String, required: true },
    email: { type: String, required: true },
    skills: { type: String },
    resume: { type: String }, // filename store hoga
    coverLetter: { type: String },
    education: [EducationSchema],
    experience: [ExperienceSchema],

    status: { 
      type: String, 
      enum: ["Pending", "Accepted", "Rejected", "Deleted"], 
      default: "Pending" 
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", ApplicationSchema);
