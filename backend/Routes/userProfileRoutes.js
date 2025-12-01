// backend/Routes/userProfileRoutes.js
const router = require("express").Router();
const path = require("path");
const { protect } = require("../Middlewares/AuthMiddleware");
const User = require("../Models/User");

// make a web-safe /uploads URL from stored path
const toUrl = (p = "") => {
  if (!p) return "";
  const rel = String(p)
    .replace(/^\/+/, "")
    .replace(/^uploads[\\/]/i, "")
    .replace(/\\/g, "/");
  return `/uploads/${rel}`;
};

// ---------- GET: current user's profile ----------
async function getProfileHandler(req, res) {
  try {
    const user = await User.findById(req.user.userId).select("-password -__v");
    if (!user) return res.status(404).json({ message: "User not found" });

    const obj = user.toObject();
    // support both fields
    const stored = obj.profileImage || obj.avatar || "";
    obj.profileImage = stored;                 // keep raw relative path if FE needs it
    obj.profileImageUrl = stored ? toUrl(stored) : ""; // ready-to-use URL

    return res.json(obj);
  } catch (err) {
    console.error("Error fetching profile:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
}

// GET /api/user/profile
router.get("/profile", protect, getProfileHandler);
// alias if FE calls /me
router.get("/profile/me", protect, getProfileHandler);

// ---------- PUT: update profile (no email) ----------
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, username, bio, profileImage } = req.body;

    // unique username if changed
    if (username) {
      const exists = await User.findOne({
        username,
        _id: { $ne: req.user.userId },
      });
      if (exists) return res.status(400).json({ message: "Username already taken" });
    }

    const update = { name, username, bio };

    // accept profileImage from FE; mirror into avatar for back-compat
    if (typeof profileImage === "string" && profileImage.trim()) {
      update.profileImage = profileImage;
      update.avatar = profileImage;
    }

    const updated = await User.findByIdAndUpdate(req.user.userId, update, {
      new: true,
      runValidators: true,
    }).select("-password -__v");

    if (!updated) return res.status(404).json({ message: "User not found" });

    const obj = updated.toObject();
    const stored = obj.profileImage || obj.avatar || "";
    obj.profileImage = stored;
    obj.profileImageUrl = stored ? toUrl(stored) : "";

    return res.json(obj);
  } catch (err) {
    console.error("Error updating profile:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

// ---------- PUT: change password ----------
router.put("/password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Both current and new password required" });
    }

    const user = await User.findById(req.user.userId).select("+password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    user.password = newPassword; // pre('save') will hash
    await user.save();

    return res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error("Error updating password:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
