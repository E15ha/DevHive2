const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    requirements: { type: String, required: true },
    type: { type: String, required: true }, // Full-time / Part-time
    deadline: { type: Date, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', JobSchema);
