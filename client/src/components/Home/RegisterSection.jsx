import React, { useState } from "react";
import "./RegisterSection.css";
import overlay from "../../assets/Home/Registrationsection/overlay.png";
import arrow from "../../assets/Home/Registrationsection/arrow.png";
import deshape from "../../assets/Home/Registrationsection/deshape.png";
import dots from "../../assets/Home/Registrationsection/dots.png";
import play from "../../assets/Home/Registrationsection/play.png";
import hexagon from "../../assets/Home/Registrationsection/hexagon.png";

import { ToastContainer } from "react-toastify";
import { showErrorToast, showSuccessToast } from "../../utils/ToastUtils";
import { useNavigate } from "react-router-dom";

const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;
const upperCaseRegex = /[A-Z]/;
const lowerCaseRegex = /[a-z]/;
const numberRegex = /[0-9]/;

const RegisterSection = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    specialChar: false,
    upperCase: false,
    lowerCase: false,
    number: false,
  });

  const [showPasswordValidation, setShowPasswordValidation] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({ ...form, [name]: value });

    if (name === "password") {
      setShowPasswordValidation(true);

      setPasswordValidation({
        length: value.length >= 8,
        specialChar: specialCharRegex.test(value),
        upperCase: upperCaseRegex.test(value),
        lowerCase: lowerCaseRegex.test(value),
        number: numberRegex.test(value),
      });
    }
  };

  const isValidName = (n) => /^[A-Za-z\s]{2,}$/.test(n);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { firstName, lastName, email, password } = form;

    if (!firstName || !lastName || !email || !password) {
      return showErrorToast("All fields are required.");
    }

    if (!isValidName(firstName) || !isValidName(lastName)) {
      return showErrorToast("Name must contain alphabets only.");
    }

    const { length, specialChar, upperCase, lowerCase, number } = passwordValidation;
    if (!length || !specialChar || !upperCase || !lowerCase || !number) {
      return showErrorToast("Password does not meet security requirements.");
    }

    try {
      const res = await fetch("http://localhost:8080/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await res.json();

      if (result.success) {
        showSuccessToast(result.message);
        setTimeout(() => navigate("/login"), 2000);
      } else {
        showErrorToast(result.message);
      }
    } catch (err) {
      showErrorToast("Signup failed. Try again.");
    }
  };

  return (
    <section className="register-section">
      <div className="top-bg">
        <img src={overlay} alt="Overlay" className="register-overlay" />

        <div className="register-content">
          <div className="registerLft">
            <span className="tag">Register</span>
            <h2>
              Create Your <span className="underline">DevHive</span> Account <br />
              Start Your Personalized Journey
            </h2>
            <p>
              Learn frontend development with AI support, <br />
              real projects, and career guidance.
            </p>

            <img src={play} className="reg-play" alt="Play" />
            <img src={arrow} className="arrow" alt="arrow" />
            <img src={deshape} className="deshape" alt="deshape" />
            <img src={dots} className="dots" alt="dots" />
            <img src={hexagon} className="hexagon" alt="hexagon" />
          </div>
        </div>
      </div>

      <div className="bottom-form">
        <div className="Register-form">
          <h4>Fill Your Registration</h4>

          <form onSubmit={handleSubmit}>
           <div className="name-row">
    <input
      type="text"
      name="firstName"
      placeholder="First Name"
      value={form.firstName}
      onChange={handleChange}
    />

    <input
      type="text"
      name="lastName"
      placeholder="Last Name"
      value={form.lastName}
      onChange={handleChange}
    />
  </div>

            <div className="form-row">
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
              />
             
            </div>

            <input
              type="password"
              name="password"
              placeholder="Create Password"
              value={form.password}
              onChange={handleChange}
            />

            {showPasswordValidation && (
              <div className="signup-pass-validation small-pass-box">
                <p className={passwordValidation.length ? "success" : "error"}>
                  {passwordValidation.length ? "✔" : "✘"} 8 Characters Minimum
                </p>

                <p className={passwordValidation.specialChar ? "success" : "error"}>
                  {passwordValidation.specialChar ? "✔" : "✘"} 1 Special Character
                </p>

                <p className={passwordValidation.upperCase ? "success" : "error"}>
                  {passwordValidation.upperCase ? "✔" : "✘"} 1 Uppercase Letter
                </p>

                <p className={passwordValidation.lowerCase ? "success" : "error"}>
                  {passwordValidation.lowerCase ? "✔" : "✘"} 1 Lowercase Letter
                </p>

                <p className={passwordValidation.number ? "success" : "error"}>
                  {passwordValidation.number ? "✔" : "✘"} 1 Number
                </p>
              </div>
            )}

            

            <button type="submit">Sign Up →</button>
          </form>
        </div>
      </div>

      <ToastContainer />
    </section>
  );
};

export default RegisterSection;
