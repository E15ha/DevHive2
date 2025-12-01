const express = require('express');
const router = express.Router();

// Controller se saare 5 functions import karein
const { 
  signup, 
  login, 
  verifyEmail, 
  forgotPassword, 
  resetPassword 
} = require('../Controllers/AuthController');

// 1. Signup (Mongoose model validate karega)
router.post('/signup', signup);

// 2. Login (Verification check karega)
router.post('/login', login);

// 3. Email Verify (Link se activate hoga)
router.get('/verify-email', verifyEmail);

// 4. Forgot Password (Email bhejega)
router.post('/forgot-password', forgotPassword);

// 5. Reset Password (Naya password set karega)
router.post('/reset-password/:token', resetPassword);

module.exports = router;