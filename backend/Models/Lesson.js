// Models/Lesson.js
const mongoose = require("mongoose");

const sectionSchema = new mongoose.Schema(
  {
    content: { type: String, default: "" },
    codeSnippet: { type: String, default: "" },
    image: { type: String, default: "" }, // URL only (or public path if later you add uploads)
  },
  { _id: false }
);

const LessonSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    // embedded module: store only subdoc _id
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    order: { type: Number, default: 1, min: 1, index: true },
    heading: { type: String, required: true, trim: true },
    video: { type: String, default: "" }, // URL (YouTube/direct)
    sections: { type: [sectionSchema], default: [] },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

// unique order per (courseId, moduleId)
LessonSchema.index({ courseId: 1, moduleId: 1, order: 1 }, { unique: true });

module.exports = mongoose.model("Lesson", LessonSchema);
