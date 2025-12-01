// backend/Routes/skillQuestions.js
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const SkillQuestion = require("../Models/SkillQuestion");

// Normalize top level coming from UI
function normTop(s) {
  if (!s) return null;
  s = String(s).trim().toLowerCase();
  if (s === "beginner") return "Beginner";
  if (s === "intermediate") return "Intermediate";
  if (s === "advanced") return "Advanced";
  return null;
}

const MODULES_BY_TOP = {
  Beginner: ["html", "css"],
  Intermediate: ["tailwindcss", "javascript"],
  Advanced: ["react"],
};

async function balancedByModule({ allowedModules, size }) {
  const k = allowedModules.length;
  const base = Math.floor(size / k);
  const rem = size - base * k;

  const sizes = allowedModules.map((m, i) => base + (i < rem ? 1 : 0));

  const facets = {};
  allowedModules.forEach((m, i) => {
    const take = sizes[i];
    if (take > 0) {
      facets[m] = [
        { $match: { module: m } },
        { $sample: { size: take } },
        {
          $project: {
            _id: 1,
            text: "$question", // map DB → API
            module: 1,
            innerLevel: "$level", // map DB → API
            topLevel: 1,
            tags: 1,
          },
        },
      ];
    }
  });
  console.log("Facets:", facets);

  const agg = await SkillQuestion.aggregate([
    { $match: { module: { $in: allowedModules } } },
    { $facet: facets },

    {
      $project: {
        all: {
          $reduce: {
            input: { $objectToArray: "$$ROOT" },
            initialValue: [],
            in: { $concatArrays: ["$$value", "$$this.v"] },
          },
        },
      },
    },
    { $unwind: "$all" },
    { $replaceRoot: { newRoot: "$all" } },
  ]);

  // top-up if pool is short
  if (agg.length < size) {
    const got = new Set(agg.map((d) => String(d._id)));
    const need = size - agg.length;
    const more = await SkillQuestion.aggregate([
      {
        $match: {
          module: { $in: allowedModules },
          _id: {
            $nin: Array.from(got).map((id) => new mongoose.Types.ObjectId(id)),
          },
        },
      },
      { $sample: { size: need } },
      {
        $project: {
          _id: 1,
          text: "$question",
          module: 1,
          innerLevel: "$level",
          topLevel: 1,
          tags: 1,
        },
      },
    ]);
    return agg.concat(more);
  }
  return agg;
}

router.get("/mixed", async (req, res) => {
  try {
    const topLevel = normTop(req.query.topLevel || req.query.level);
    if (!topLevel)
      return res.status(400).json({ error: "topLevel is required" });

    let size = parseInt(req.query.size, 10);
    if (!Number.isFinite(size) || size <= 0) size = 8;
    if (size > 50) size = 50;

    const allowedModules = MODULES_BY_TOP[topLevel] || [];
    console.log("Fetching mixed questions:", {
      topLevel,
      size,
      allowedModules,
    });
    if (!allowedModules.length) {
      console.warn("No allowed modules for topLevel:", topLevel);
      return res.json([]);
    }

    const balance = String(req.query.balance || "").toLowerCase();
    console.log("Balance mode:", balance);

    let out;
    if (balance === "module") {
      out = await balancedByModule({ allowedModules, size });
    } else {
      out = await SkillQuestion.aggregate([
        { $match: { module: { $in: allowedModules } } },
        { $sample: { size } },
        {
          $project: {
            _id: 1,
            text: "$question",
            module: 1,
            innerLevel: "$level",
            topLevel: 1,
            tags: 1,
          },
        },
      ]);
    }

    res.json(out);
  } catch (e) {
    console.error("mixed route error:", e);
    res.status(500).json({ error: e.message });
  }
});

router.get("/__debug", async (_req, res) => {
  try {
    const byModule = await SkillQuestion.aggregate([
      {
        $group: {
          _id: { module: "$module", level: "$level" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.module": 1, "_id.level": 1 } },
    ]);
    res.json({ ok: true, byModule });
  } catch (e) {
    console.error("__debug error:", e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
