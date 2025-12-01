// scripts/importSheet.js
require("dotenv").config();
const path = require("path");
const mongoose = require("mongoose");
const xlsx = require("xlsx");

const SkillQuestion = require("../Models/SkillQuestion");

// Try to use your normalizers; if not present/strict, we'll fallback below.
let normModule, normLevel;
try {
  const n = require("../utils/normalize");
  normModule = n.normModule;
  normLevel = n.normLevel;
} catch (e) {
  // no-op; we'll use local fallbacks
}

// --- Local tolerant normalizers (fallbacks / soft-mapping) ---
const _norm = (v = "") => String(v).toLowerCase().trim();
const _squash = (v = "") => _norm(v).replace(/[\s\-_]+/g, "");
const moduleMap = {
  html: "html",
  css: "css",
  tailwind: "tailwindcss",
  tailwindcss: "tailwindcss",
  tw: "tailwindcss",
  twcss: "tailwindcss",
  javascript: "javascript",
  js: "javascript",
  react: "react",
  reactjs: "react",
};
const levelMap = {
  beginner: "beginner",
  basic: "beginner",
  b: "beginner",
  "1": "beginner",
  intermediate: "intermediate",
  mid: "intermediate",
  i: "intermediate",
  "2": "intermediate",
  advanced: "advanced",
  adv: "advanced",
  a: "advanced",
  pro: "advanced",
  "3": "advanced",
};
function softNormModule(v) {
  if (typeof normModule === "function") {
    const m = normModule(v);
    if (m) return m;
  }
  const key = _squash(v); // "Tailwind CSS" -> "tailwindcss"
  return moduleMap[key] || null;
}
function softNormLevel(v) {
  if (typeof normLevel === "function") {
    const l = normLevel(v);
    if (l) return l;
  }
  const key = _norm(v);
  return levelMap[key] || null;
}

// Normalize header keys per row
const nkey = (k = "") => String(k).toLowerCase().trim().replace(/[\s_]+/g, " ");
function pick(row, wanted) {
  const entry = Object.entries(row).find(([k]) => nkey(k) === wanted);
  return entry ? entry[1] : "";
}

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error("Usage: node scripts/importSheet.js <path-to-xlsx-or-csv>");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/devhiveDB");
  console.log("✅ Connected to MongoDB");

  const abs = path.resolve(filePath);
  const wb = xlsx.readFile(abs, { cellDates: true });
  const sheetName = wb.SheetNames[0]; // change index if your data is on another tab
  const ws = wb.Sheets[sheetName];
  const rawRows = xlsx.utils.sheet_to_json(ws, { defval: "" });

  console.log(`📄 Using sheet: ${sheetName}, rows: ${rawRows.length}`);
  if (!rawRows.length) {
    console.warn("⚠️ No rows found. Check file path / sheet tab.");
    await mongoose.disconnect();
    return;
  }

  // Optional: show headers of the first row once for debugging
  const firstKeys = Object.keys(rawRows[0] || {});
  console.log("🧩 Detected headers:", firstKeys);

  let valid = 0, skipped = 0;
  const ops = [];

  for (let i = 0; i < rawRows.length; i++) {
    const r = rawRows[i];

    // Robust header mapping
    const topLevelRaw = pick(r, "top level");
    const moduleRaw   = pick(r, "module");
    const innerRaw    = pick(r, "inner level") || pick(r, "level");
    const task        = pick(r, "task");
    const code        = pick(r, "code");

    const mod = softNormModule(moduleRaw);
    const lvl = softNormLevel(innerRaw);

    if (!mod || !lvl || !task) {
      skipped++;
      if (!mod || !lvl) {
        console.warn(`⚠️ Row ${i+2}: invalid data`, { Module: moduleRaw, Level: innerRaw, Task: task });
      } else {
        console.warn(`⚠️ Row ${i+2}: missing Task/Code?`, { Task: task });
      }
      continue;
    }

    // If Top Level present but mismatched, log info and proceed with Inner Level as source of truth
    if (topLevelRaw) {
      const tl = softNormLevel(topLevelRaw);
      if (tl && tl !== lvl) {
        console.warn(`ℹ️ Row ${i+2}: Top Level (${topLevelRaw}) != Inner Level (${innerRaw}) → using Inner Level.`);
      }
    }

    ops.push({
      updateOne: {
        filter: { module: mod, level: lvl, question: String(task).trim() },
        update: {
          $set: {
            answerCode: String(code ?? ""),
            topLevel: topLevelRaw || undefined,
            updatedAt: new Date(),
          },
          $setOnInsert: { createdAt: new Date() },
        },
        upsert: true,
      },
    });
    valid++;
  }

  console.log(`🧮 Valid rows: ${valid}, Skipped: ${skipped}`);

  if (!ops.length) {
    console.warn("⚠️ Built 0 upserts. Check columns & values.");
    await mongoose.disconnect();
    return;
  }

  const result = await SkillQuestion.bulkWrite(ops, { ordered: false });
  console.log("✅ Import complete:", {
    matched: result.matchedCount,
    upserted: result.upsertedCount,
    modified: result.modifiedCount,
  });

  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
