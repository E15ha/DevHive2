const mongoose = require("mongoose");

const dailyActivitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // 'date' ko YYYY-MM-DD format mein string save karein ge taake searching aasan ho
  date: {
    type: String, // e.g., "2025-11-10"
    required: true,
  },
  secondsSpent: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

// Ensure ek user ki ek din ki sirf ek entry ho
dailyActivitySchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("DailyActivity", dailyActivitySchema);