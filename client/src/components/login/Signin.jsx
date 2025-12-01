import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./signin.css";
import bee from "../../assets/Sign/signin/bee.png";
import { showErrorToast, showSuccessToast } from "../../utils/ToastUtils";
// <-- NEW: Import icons for the "eye"
import { FaEye, FaEyeSlash } from "react-icons/fa";

const SignIn = () => {
  const [signininfo, setsignininfo] = useState({ email: "", password: "" });
  // <-- NEW: State to manage password visibility
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setsignininfo((prev) => ({ ...prev, [name]: value }));
  };

  const handlesignin = async (e) => {
    e.preventDefault();
    const { email, password } = signininfo;

    if (!email || !password) {
      return showErrorToast("Please fill out all the fields!");
    }

    try {
      const response = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();
      // Our new backend sends the error message in 'message'
      const { success, message, role } = result;

      if (!success) {
        // This will now correctly show "Please verify your email..."
        return showErrorToast(message || "Login failed");
      }

      // ✅ Save auth basics
      showSuccessToast(message || "Logged in");
      localStorage.setItem("token", result.token); // Use result.token
      localStorage.setItem("role", role);

      // --- ✅ YAHAN HUM DONO CHEEZEIN SAVE KAREINGE ---
      
      // 1. User ID (jaisa aap chahti theen)
      const uid = result.user?._id;
      if (uid) {
        localStorage.setItem("currentUserId", uid);
      } else {
        console.warn("Could not find user ID in login response.");
      }
      
      // 2. User Email (taake doosre components chal sakein)
      // Hum 'email' variable use kareinge jo line 24 par hai
      localStorage.setItem("currentUserEmail", email);
      
      // --- End of Fix ---

      // Redirect
      setTimeout(() => {
        if (role === "admin") navigate("/admin/dashboard");
        else navigate("/dashboard");
      }, 500);
    } catch (err) {
      showErrorToast("Server error, please try again later.");
    }
  };

  return (
    <div className="signin-container">
      <div className="signin-left">
        <img src={bee} alt="DevHive Bee" className="signin-image" />
        <div className="overlayText">
          <h2>
            Build. Code. Conquer.

            With Devhive!
          </h2>
          <p>Take your web development skills to the next level using our learning
            platform.
            <br />
            From basics to advanced, we've got you covered.</p>
        </div>
      </div>

      <div className="signin-right">
        <h2>Sign In</h2>
        <p>
          New user? <Link to="/signup">Create an account</Link>
        </p>

        <form onSubmit={handlesignin}>
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={signininfo.email}
            placeholder="Enter your email"
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={signininfo.password}
              placeholder="Enter your password"
              onChange={handleChange}
              required
            />
            <span className="password-eye-icon" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          {/* --- End of Icon Wrapper --- */}


          <div className="forgot-signin-row">
            <div className="forgot-password">
              <a href="/forgot-password">Forgot password?</a>
            </div>
            <button type="submit" className="signin-btn">
              Sign In
            </button>
          </div>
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

export default SignIn;