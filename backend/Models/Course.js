// Models/Course.js
const mongoose = require("mongoose");

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

// --- Project (inside Module) ---
const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    duration: { type: String, default: "" },        // e.g., "2 weeks"
    topics:   { type: [String], default: [] },
    image:    { type: String, default: "" },        // multer public path
  },
  { _id: true, timestamps: true }
);

// --- Module (has its own level) ---
const moduleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, default: "" },
    level: { type: String, enum: LEVELS, required: true },  // per-module level
    topics: { type: [String], default: [] },
    image:  { type: String, default: "" },
    projects: { type: [projectSchema], default: [] },
  },
  { _id: true, timestamps: true }
);

// --- Course (overall level + flat modules[]) ---
const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, default: "" },
    image: { type: String, default: "" },                      // cover
    level: { type: String, enum: LEVELS, required: true },     // overall course level ✅
    modules: { type: [moduleSchema], default: [] },            // flat list of modules ✅
    slug: { type: String, unique: true, index: true },
    tags: { type: [String], default: [] },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// auto-slug (optional)
courseSchema.pre("save", function (next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
  }
  next();
});

module.exports = mongoose.model("Course", courseSchema);
module.exports.LEVELS = LEVELS;
