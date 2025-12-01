import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Signup.css"; 
import { showErrorToast, showSuccessToast } from "../../utils/ToastUtils";
import Bee from "../../assets/Sign/signup/bee.png";
import { ToastContainer } from "react-toastify";
import { FaEye, FaEyeSlash } from "react-icons/fa";

// <-- NEW: Regex patterns for specific requirements
const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;
const upperCaseRegex = /[A-Z]/;
const lowerCaseRegex = /[a-z]/;
const numberRegex = /[0-9]/;

const SignUp = () => {
  const [signupinfo, setsignupinfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  // <-- CHANGED: State now tracks 5 distinct security rules
  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    specialChar: false,
    upperCase: false,
    lowerCase: false,
    number: false,
  });
  
  const [showPasswordValidation, setShowPasswordValidation] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setsignupinfo((prev) => ({ ...prev, [name]: value }));

    if (name === "password") {
      setShowPasswordValidation(true);
      
      // <-- NEW: Check all 5 Supervisor Requirements
      const lengthMet = value.length >= 8;
      const specialMet = specialCharRegex.test(value);
      const upperMet = upperCaseRegex.test(value);
      const lowerMet = lowerCaseRegex.test(value);
      const numberMet = numberRegex.test(value);

      setPasswordValidation({
        length: lengthMet,
        specialChar: specialMet,
        upperCase: upperMet,
        lowerCase: lowerMet,
        number: numberMet
      });
    }
  };

  const isValidName = (name) => {
    const nameRegex = /^[A-Za-z\s]{2,}$/;
    return nameRegex.test(name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { firstName, lastName, email, password } = signupinfo;

    if (!firstName || !lastName || !email || !password) {
      return showErrorToast("Please fill out all the fields!");
    }

    if (!isValidName(firstName) || !isValidName(lastName)) {
      return showErrorToast("Name must contain only alphabets and spaces.");
    }

    // <-- CHANGED: Verify ALL 5 password rules before submitting
    const { length, specialChar, upperCase, lowerCase, number } = passwordValidation;
    
    if (!length || !specialChar || !upperCase || !lowerCase || !number) {
      return showErrorToast("Please meet all password requirements (8 chars, 1 Upper, 1 Lower, 1 Number, 1 Special).");
    }

    try {
      const url = "http://localhost:8080/auth/signup";
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, password }),
      });

      const result = await response.json();
      
      if (result.success) {
        showSuccessToast(result.message);
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        showErrorToast(result.message);
      }
    } catch (err) {
      showErrorToast("Failed to sign up. Please try again later.");
    }
  };

  return (
    <div className="signup-wrapper-fixed">
      <div className="signup-visual-area">
        <img src={Bee} alt="Bee" className="signup-visual-img" />
        <div className="signup-visual-text">
          <h2>Build. Code. Conquer. With DevHive!</h2>
          <p>Take your web development skills to the next level using our learning
            platform.
            <br />
            From basics to advanced, we've got you covered.</p>
        </div>
      </div>

      <div className="signup-form-section">
        <h2>Create An Account</h2>
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <form onSubmit={handleSubmit}>
          <div className="signup-name-row">
            <div className="signup-input-group">
              <label>First Name</label>
              <input
                type="text"
                name="firstName"
                placeholder="Enter first name"
                value={signupinfo.firstName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="signup-input-group">
              <label>Last Name</label>
              <input
                type="text"
                name="lastName"
                placeholder="Enter last name"
                value={signupinfo.lastName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={signupinfo.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <div className="signup-pass-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create password"
              value={signupinfo.password}
              onChange={handleChange}
              required
            />
            <span
              className="signup-pass-eye"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          {/* <-- CHANGED: Updated Validation Box to show 5 requirements --> */}
          {showPasswordValidation && (
            <div className="signup-pass-validation">
              {/* 1. Length Check */}
              <p className={passwordValidation.length ? "validation-text success" : "validation-text error"}>
                {passwordValidation.length ? "✔" : "✘"} At least 8 characters
              </p>
              
              {/* 2. Special Char Check */}
              <p className={passwordValidation.specialChar ? "validation-text success" : "validation-text error"}>
                {passwordValidation.specialChar ? "✔" : "✘"} At least 1 special char (!@#$)
              </p>

              {/* 3. Uppercase Check */}
              <p className={passwordValidation.upperCase ? "validation-text success" : "validation-text error"}>
                {passwordValidation.upperCase ? "✔" : "✘"} At least 1 Uppercase Letter
              </p>

              {/* 4. Lowercase Check */}
              <p className={passwordValidation.lowerCase ? "validation-text success" : "validation-text error"}>
                {passwordValidation.lowerCase ? "✔" : "✘"} At least 1 Lowercase Letter
              </p>

              {/* 5. Number Check */}
              <p className={passwordValidation.number ? "validation-text success" : "validation-text error"}>
                {passwordValidation.number ? "✔" : "✘"} At least 1 Number
              </p>
            </div>
          )}

          <button type="submit" className="signup-submit-btn">
            Create
          </button>
        </form>
        <ToastContainer />
      </div>
    </div>
  );
};

export default SignUp;