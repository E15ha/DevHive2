// File: /controllers/authController.js

const UserModel = require("../Models/User");
const sendVerificationEmail = require("../utils/sendEmail");
const sendResetPasswordEmail = require("../utils/sendEmail"); // You can make a new email util or reuse
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

// ---------- 1. SIGNUP (with Verification) ----------
const signup = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already in use. Please login.", success: false });
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");

    const newUser = new UserModel({
      firstName,
      lastName,
      email,
      password,
      emailVerificationToken: verificationToken,
      isEmailVerified: false,
    });

    // Mongoose validation (strong password, junk domain) runs here
    await newUser.save(); 

    try {
      await sendVerificationEmail(newUser.email, newUser.firstName, verificationToken);
    } catch (emailError) {
      await UserModel.findByIdAndDelete(newUser._id);
      throw new Error("Could not send verification email.");
    }

    return res.status(201).json({
      message: "Sign-up successful! Please check your email to verify your account.",
      success: true,
    });

  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(' '), success: false });
    }
    if (err.message === "Could not send verification email.") {
      return res.status(500).json({ message: "Failed to send verification email. Please try again.", success: false });
    }
    console.error("Signup Error:", err);
    return res.status(500).json({ message: "Internal server error", success: false });
  }
};

// ---------- 2. LOGIN (with Verification Check) ----------
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Authentication failed: Invalid email or password", success: false });
    }

    // --- THE VERIFICATION CHECK ---
    if (!user.isEmailVerified) {
      return res.status(403).json({ message: "Please verify your email before logging in.", success: false });
    }

    const jwtToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    user.password = undefined;
    return res.status(200).json({
      message: "Signin successfully",
      success: true,
      token: jwtToken,
      user,
      role: user.role,
    });

  } catch (err) {
    console.error("Login Error:", err);
    return res.status(500).json({ message: "Internal server error", success: false });
  }
};


// ---------- 3. VERIFY EMAIL (New User) ----------
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.status(400).json({ message: "Verification token is missing." });
    }
    const user = await UserModel.findOne({ emailVerificationToken: token });
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired verification token." });
    }
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    await user.save();
    
    return res.status(200).json({ 
      message: "Email verified successfully. You can now login.",
      success: true
    });
  } catch (error) {
    console.error("Email Verify Error:", error);
    return res.status(500).json({ message: "Server error during email verification." });
  }
};

// ---------- 4. FORGOT PASSWORD (New) ----------
const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await UserModel.findOne({ email });

  if (!user) {
    // We send a success message even if user isn't found
    // This prevents "email enumeration" (a security best practice)
    return res.json({ success: true, message: 'If this email exists, a reset link has been sent.' });
  }

  // Use the user's ID for the reset token
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const resetLink = `http://localhost:3000/reset-password/${token}`; // Frontend URL

  try {
    // You should create a new email function for this
    await sendResetPasswordEmail(user.email, resetLink); // Assumes you have a function

    res.json({ success: true, message: 'If this email exists, a reset link has been sent.' });

  } catch (err) {
    console.error("❌ Failed to send reset email:", err);
    res.status(500).json({ success: false, message: 'Failed to send reset email' });
  }
};

// ---------- 5. RESET PASSWORD (New) ----------
const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User no longer exists' });
    }

    // IMPORTANT: We don't hash here. We let the Mongoose 'pre-save' hook do it.
    // This is safer as all hashing logic is in one place (the model).
    user.password = password;
    await user.save(); // The hook will run, hash the password, and save.

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    console.error("Reset Error:", err);
    res.status(400).json({ success: false, message: 'Invalid or expired token' });
  }
};


module.exports = {
  signup,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
};