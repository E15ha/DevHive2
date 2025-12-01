const mongoose = require("mongoose");

const SkillQuestionSchema = new mongoose.Schema({
  module:     { type: String, required: true, enum: ["html","css","tailwindcss","javascript","react"] },
  level:      { type: String, required: true, enum: ["beginner","intermediate","advanced"] },
  question:   { type: String, required: true, trim: true },
  answerCode: { type: String, default: "" },
  topLevel:   { type: String, enum: ["beginner","intermediate","advanced"], default: undefined },
  tier:       { type: Number, min: 1, max: 3 },
  tags:       { type: [String], default: [] },
}, {
  timestamps: true,
  collection: "skillquestions" // force collection name
});

SkillQuestionSchema.index({ module:1, level:1, question:1 }, { unique: true });

module.exports = mongoose.model("SkillQuestion", SkillQuestionSchema);
