// Routes/UserRoutes.js
const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  deleteUser,
  updateUserAssessment,
  updateUserRole,
} = require("../Controllers/UserController");
const { protect } = require("../Middlewares/AuthMiddleware");
const User = require("../Models/User");
// optionally: const { isAdmin } = require("../middleware/authRole");

// GET all users (admin only)
router.get("/", protect, getAllUsers);
router.get("/email/:email", protect, async (req, res) => {
  const { email } = req.params;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error fetching user by email:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE user by ID (admin only)
router.delete("/:id", protect, deleteUser);
router.put("/:id/role", protect, updateUserRole);
// UPDATE user assessment
router.put("/:userId/assessment", protect, updateUserAssessment);

module.exports = router;
