import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";


import bee from "../assets/Sign/signin/bee.png";
import { showErrorToast, showSuccessToast } from "../utils/ToastUtils";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) return showErrorToast("Please enter your email");

    try {
      await axios.post("http://localhost:8080/auth/forgot-password", { email });
      showSuccessToast("Password reset email sent!");
      setEmail("");
    } catch (err) {
      showErrorToast(err?.response?.data?.message || "Failed to send email");
    }
  };

  return (
    <div className="signin-container">
      
      {/* ---------- LEFT SIDE (Same as SignIn) ---------- */}
      <div className="signin-left">
        <img src={bee} alt="DevHive Bee" className="signin-image" />
        <div className="overlayText">
          <h2>
            Build. Code. Conquer.<br />With DevHive!
          </h2>
          <p>
            Take your web development skills to the next level using our learning platform.
            <br />
            From basics to advanced, we've got you covered.
          </p>
        </div>
      </div>

      {/* ---------- RIGHT SIDE (Forgot Password Form) ---------- */}
      <div className="signin-right">
        <h2>Forgot Password</h2>
        <p>
          Remember your password? <Link to="/login">Go back to Sign In</Link>

        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" className="signin-btn" style={{ marginTop: "1rem" }}>
            Send Reset Email
          </button>
        </form>

        <div className="terms">
          <p className="term">
            Protected by reCAPTCHA and subject to the Google{" "}
            <a href="/policy">Privacy Policy</a> and{" "}
            <a href="/terms">Terms of Service</a>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
