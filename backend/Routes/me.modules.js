const express = require("express");
const router = express.Router();
// Make sure this path/name matches your actual middleware file & export
const { protect } = require("../Middlewares/AuthMiddleware"); 
const User = require("../Models/User");
const Course = require("../Models/Course");

const RANK = { Beginner: 1, Intermediate: 2, Advanced: 3 };

router.get("/me/modules", protect, async (req, res) => {
  try {
    // NOTE: protect sets req.user.userId (per your previous code)
    const user = await User.findById(req.user.userId).lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const userLevel = user?.assessment?.level || "Beginner";
    const userRank = RANK[userLevel] ?? 1;

    const courses = await Course.find().lean();
    const visibleCourses = courses.filter(
      (c) => (RANK[c.level] ?? 1) <= userRank
    );

    const base = process.env.PUBLIC_BASE_URL || "http://localhost:8080";

    const result = visibleCourses.map((c) => ({
      id: String(c._id),
      title: c.title,
      description: c.description,
      level: c.level,
      coverImage: c.image ? `${base}/${c.image}` : null,
      modules: (c.modules || []).map((m) => ({
        id: String(m._id),
        name: m.name,
        description: m.description,
        imageUrl: m.image ? `${base}/${m.image}` : null,
        topics: m.topics || [],
        projects: (m.projects || []).map((p) => ({
          id: String(p._id),
          name: p.name,
          description: p.description,
          duration: p.duration,
          topics: p.topics || [],
          imageUrl: p.image ? `${base}/${p.image}` : null,
        })),
      })),
    }));

    res.json(result);
  } catch (err) {
    console.error("GET /me/modules error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
