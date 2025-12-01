// routes/assessment.js
const express = require("express");
const router = express.Router();
const User = require("../Models/User");
const { protect } = require("../Middlewares/protect");

const getUserId = (req) => req.user?.id || req.user?.userId;

// Helpers
const LEVELS = new Set(["Beginner", "Intermediate", "Advanced"]);

function normalizeLevel(val) {
  if (!val) return null;
  const t = String(val).trim().toLowerCase();
  if (t === "beginner") return "Beginner";
  if (t === "intermediate") return "Intermediate";
  if (t === "advanced") return "Advanced";
  return null;
}

function sanitizeDetails(details) {
  if (!Array.isArray(details)) return [];
  // keep unique modules (last write wins), trim & uppercase module label for consistency on UI
  const byModule = new Map();
  for (const item of details) {
    const mod = String(item?.module || "").trim();
    const lvl = normalizeLevel(item?.innerLevel);
    if (!mod || !lvl) continue;
    byModule.set(mod, { module: mod, innerLevel: lvl });
  }
  return Array.from(byModule.values());
}

// ---------------------------
// GET /api/assessment/status
// ---------------------------
router.get("/status", protect, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const user = await User.findById(userId).select("assessment");
    if (!user) return res.status(404).json({ message: "User not found" });

    const a = user.assessment || {};
    return res.json({
      status: a.status || "not_started",
      score: a.score ?? null,
      level: a.level ?? null,
      completedAt: a.completedAt ?? null,
      details: Array.isArray(a.details) ? a.details : [], // <-- include details
    });
  } catch (e) {
    return res.status(500).json({ message: "Server error", error: e.message });
  }
});

// ---------------------------
// POST /api/assessment/start
// ---------------------------
router.post("/start", protect, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const user = await User.findById(userId).select("assessment");
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.assessment?.status === "completed") {
      return res.status(409).json({ message: "Assessment already completed" });
    }

    // idempotent start
    user.assessment = { ...(user.assessment || {}), status: "in_progress" };
    await user.save();

    return res.json({ ok: true, assessment: user.assessment });
  } catch (e) {
    return res.status(500).json({ message: "Server error", error: e.message });
  }
});

// -----------------------------------------
// POST /api/assessment/submit   (one-time)
// -----------------------------------------
// Body:
// {
//   "score": 72,
//   "level": "Intermediate",   // or let backend compute
//   "details": [
//     {"module":"HTML","innerLevel":"Intermediate"},
//     {"module":"CSS","innerLevel":"Beginner"},
//     {"module":"JavaScript","innerLevel":"Advanced"}
//   ]
// }
router.post("/submit", protect, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    // Basic validation & normalization
    const scoreNum = req.body.score == null ? null : Number(req.body.score);
    const level = normalizeLevel(req.body.level);
    const details = sanitizeDetails(req.body.details);

    // (Optional) If you want to compute level from score, do it here
    // const level = computeLevelFromScore(scoreNum);

    // If client provided level, ensure it's valid
    if (req.body.level != null && !LEVELS.has(level)) {
      return res.status(400).json({ message: "Invalid level value" });
    }

    // Atomic lock: only update if not already completed
    const now = new Date();
    const updated = await User.findOneAndUpdate(
      { _id: userId, "assessment.status": { $ne: "completed" } },
      {
        $set: {
          "assessment.status": "completed",
          "assessment.score": scoreNum,
          "assessment.level": level,
          "assessment.completedAt": now,
          "assessment.details": details, // <-- per-module saved here
        },
      },
      { new: true, projection: { assessment: 1 } }
    );

    if (!updated) {
      // already completed — return existing assessment for convenience
      const existing = await User.findById(userId).select("assessment").lean();
      return res.status(409).json({
        message: "Assessment already completed",
        assessment: existing?.assessment || null,
      });
    }

    return res.json({ ok: true, assessment: updated.assessment });
  } catch (e) {
    return res.status(500).json({ message: "Server error", error: e.message });
  }
});

module.exports = router;
