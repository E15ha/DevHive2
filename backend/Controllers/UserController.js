// Controllers/UserController.js
const User = require("../Models/User");

/* ---------------- Admin Controllers ---------------- */

// GET all users (admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password -__v");
    res.status(200).json(users);
  } catch (err) {
    console.error("Error fetching users:", err.message);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

// DELETE user by ID (admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Error deleting user:", err.message);
    res.status(500).json({ message: "Failed to delete user" });
  }
};

// UPDATE user assessment results
const updateUserAssessment = async (req, res) => {
  try {
    const { userId } = req.params;
    const { finalLevel, details } = req.body;

    if (!userId || !finalLevel || !details) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Transform details to match the ModuleResultSchema
    const moduleResults = details.map((detail) => ({
      module: detail.module,
      innerLevel:
        detail.evaluatedLevel.charAt(0).toUpperCase() +
        detail.evaluatedLevel.slice(1),
    }));

    // Update user assessment
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          "assessment.status": "completed",
          "assessment.level":
            finalLevel.charAt(0).toUpperCase() + finalLevel.slice(1),
          "assessment.completedAt": new Date(),
          "assessment.details": moduleResults,
        },
      },
      { new: true }
    ).select("-password -__v");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Assessment updated successfully",
      assessment: updatedUser.assessment,
    });
  } catch (err) {
    console.error("Error updating user assessment:", err.message);
    res.status(500).json({ message: "Failed to update assessment" });
  }
};
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params; // Capture ID from URL
    const { role } = req.body; // Capture new role from frontend dropdown

    // Security Check: Ensure role is valid (though Schema validates this too)
    if (!role) {
      return res.status(400).json({ message: "Role is required" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { role: role },
      { 
        new: true, // Return the updated user
        runValidators: true // Important: Ensures they can't send "SuperAdmin" if it's not in your Enum
      } 
    ).select("-password -__v");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ 
      message: "User role updated successfully", 
      user: updatedUser 
    });

  } catch (err) {
    console.error("Error updating user role:", err.message);
    res.status(500).json({ message: "Failed to update user role" });
  }
};
module.exports = {
  getAllUsers,
  deleteUser,
  updateUserAssessment,
  updateUserRole,
};
