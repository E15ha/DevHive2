// File: /utils/sendEmail.js

const nodemailer = require("nodemailer");

// 1. Setup the Transporter using your .env variables
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST, // "smtp.gmail.com"
  port: process.env.EMAIL_PORT, // 587
  secure: false, // Use 'false' for port 587 (uses STARTTLS)
  auth: {
    user: process.env.EMAIL_USER, // Your email
    pass: process.env.EMAIL_PASS, // Your NEW App Password
  },
});

// 2. The rest of the file is the same
const sendVerificationEmail = async (to, firstName, token) => {
  const verificationURL = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  const mailOptions = {
    from: `"DevHive" <${process.env.EMAIL_USER}>`,
    to: to,
    subject: "Welcome to DevHive! Please Verify Your Email",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2 style="color: #333;">Welcome to DevHive, ${firstName}!</h2>
        <p>Please click the button below to verify your email address:</p>
        <a href="${verificationURL}" style="display: inline-block; padding: 12px 25px; margin: 20px 0; font-size: 16px; color: white; background-color: #007bff; text-decoration: none; border-radius: 5px;">
          Verify My Email
        </a>
        <p>If you did not create this account, please ignore this email.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Verification email sent to:", to);
  } catch (error) {
    console.error("Error sending verification email:", error);
    throw new Error("Could not send verification email.");
  }
};

module.exports = sendVerificationEmail;