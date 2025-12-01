// backend/utils/normalize.js
function norm(v = "") {
  return String(v).toLowerCase().trim();
}

// remove spaces, hyphens, underscores: "tailwind css" -> "tailwindcss"
function squash(v = "") {
  return norm(v).replace(/[\s\-_]+/g, "");
}

function normModule(v = "") {
  const m = squash(v);
  if (["html"].includes(m)) return "html";
  if (["css"].includes(m)) return "css";
  if (["tailwind", "tailwindcss", "tw", "twcss"].includes(m)) return "tailwindcss";
  if (["js", "javascript"].includes(m)) return "javascript";
  if (["react", "reactjs"].includes(m)) return "react";
  return null;
}

function normLevel(v = "") {
  const l = norm(v);
  if (["beginner","basic","b","1"].includes(l)) return "beginner";
  if (["intermediate","mid","i","2"].includes(l)) return "intermediate";
  if (["advanced","adv","a","3","pro"].includes(l)) return "advanced";
  return null;
}

module.exports = { normModule, normLevel };
