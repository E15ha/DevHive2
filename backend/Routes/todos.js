// routes/todos.js
const express = require("express");
const router = express.Router();
const Todo = require("../Models/Todo");
const { protect } = require("../Middlewares/protect");

const getUserId = (req) => req.user?.id || req.user?.userId;

// --------------------
// GET /api/todos
// ?done=true|false (optional filter)
// --------------------
router.get("/", protect, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const q = { user: userId };
    if (typeof req.query.done !== "undefined") {
      q.done = String(req.query.done).toLowerCase() === "true";
    }

    const items = await Todo.find(q).sort({ order: 1, createdAt: -1 }).lean();
    return res.json(items);
  } catch (e) {
    return res.status(500).json({ message: "Server error", error: e.message });
  }
});

// --------------------
// POST /api/todos
// { text: "..." }
// --------------------
router.post("/", protect, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const text = String(req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Text is required" });

    // order = max(order)+1 (simple)
    const last = await Todo.findOne({ user: userId }).sort({ order: -1 }).lean();
    const order = last ? (last.order || 0) + 1 : 1;

    const created = await Todo.create({ user: userId, text, order });
    return res.status(201).json(created);
  } catch (e) {
    return res.status(500).json({ message: "Server error", error: e.message });
  }
});

// --------------------
// PATCH /api/todos/:id
// { text?, done?, order? }
// --------------------
router.patch("/:id", protect, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const updates = {};
    if (typeof req.body.text !== "undefined") {
      const t = String(req.body.text || "").trim();
      if (!t) return res.status(400).json({ message: "Text cannot be empty" });
      updates.text = t;
    }
    if (typeof req.body.done !== "undefined") {
      updates.done = !!req.body.done;
    }
    if (typeof req.body.order !== "undefined") {
      updates.order = Number(req.body.order) || 0;
    }

    const doc = await Todo.findOneAndUpdate(
      { _id: id, user: userId },
      { $set: updates },
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: "Not found" });
    return res.json(doc);
  } catch (e) {
    return res.status(500).json({ message: "Server error", error: e.message });
  }
});

// --------------------
// DELETE /api/todos/:id
// --------------------
router.delete("/:id", protect, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.params;
    const r = await Todo.deleteOne({ _id: id, user: userId });
    if (!r.deletedCount) return res.status(404).json({ message: "Not found" });
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ message: "Server error", error: e.message });
  }
});

// optional: bulk delete completed
router.delete("/", protect, async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const r = await Todo.deleteMany({ user: userId, done: true });
    return res.json({ ok: true, deleted: r.deletedCount });
  } catch (e) {
    return res.status(500).json({ message: "Server error", error: e.message });
  }
});

module.exports = router;
