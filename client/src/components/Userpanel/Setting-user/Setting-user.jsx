import React, { useEffect, useState } from "react";
import "./Setting-user.css";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FaUser,
  FaEnvelope,
  FaAt,
  FaCamera,
  FaInfoCircle,
  FaLock,
  FaKey,
  FaUnlock,
  FaShieldAlt,
} from "react-icons/fa";

const API_BASE = "http://localhost:8080/api";
const UPLOAD_BASE = "http://localhost:8080/uploads";

const SettingUser = () => {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    bio: "",
    // store a RELATIVE path from backend, e.g. "userProfiles/file-123.png"
    profileImage: "",
  });

  const [profileImageFile, setProfileImageFile] = useState(null);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const authHeader = {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };

  // Fetch user profile on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API_BASE}/user/profile`, {
          headers: authHeader,
        });
        setUserData({
          name: res.data.name || "",
          email: res.data.email || "",
          bio: res.data.bio || "",
          profileImage: res.data.profileImage || "", // expect relative path
        });
      } catch {
        toast.error("Failed to fetch user profile");
      }
    })();
  }, []);

  // handle text changes
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value || "" }));
  };

  // handle image change
  const handleImageChange = (e) => setProfileImageFile(e.target.files[0]);

  // submit profile changes
  const handleProfileSubmit = async () => {
    try {
      let profileImage = userData.profileImage;

      // if new image selected -> upload as "profilePic" to /api/upload/profile
      if (profileImageFile) {
        const formData = new FormData();
        formData.append("profilePic", profileImageFile); // IMPORTANT

        const uploadRes = await axios.post(`${API_BASE}/upload/profile`, formData, {
          headers: { ...authHeader, "Content-Type": "multipart/form-data" },
        });

        // backend should return { filename, path, url }
        profileImage = uploadRes.data.path || uploadRes.data.url || uploadRes.data.filename;
        // prefer path like "userProfiles/file-123.png"
      }

      await axios.put(
        `${API_BASE}/user/profile`,
        {
          name: userData.name,
          bio: userData.bio,
          profileImage, // save relative path in DB
        },
        { headers: authHeader }
      );

      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    }
  };

  // handle password form changes
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
  };

  // submit password change
  const handlePasswordSubmit = async () => {
    if (passwords.newPassword !== passwords.confirmNewPassword) {
      toast.error("New passwords do not match");
      return;
    }
    try {
      await axios.put(
        `${API_BASE}/user/password`,
        {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
        { headers: authHeader }
      );

      toast.success("Password updated successfully!");
      setPasswords({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update password");
    }
  };

  // build preview URL from relative path
  const previewSrc =
    userData.profileImage
      ? userData.profileImage.startsWith("uploads/")
        ? `http://localhost:8080/${userData.profileImage}`
        : `${UPLOAD_BASE}/${userData.profileImage}`
      : "";

  return (
    <div className="settings-page">
      <h1 className="settings-heading">Settings</h1>

      <div className="settings-grid">
        {/* Edit Profile */}
        <div className="settings-card edit-profile">
          <div className="section-header">
            <FaUser /> <h2>Edit Profile</h2>
            <span className="section-tag">Profile</span>
          </div>
          <p>Update your profile information!</p>

          <div
  className="profile-photo-wrapper"
  onClick={() => document.getElementById("profileInput").click()}
>
  <div className="profile-photo-circle">
    {userData.profileImage ? (
      <img
        src={`http://localhost:8080/uploads/${
          userData.profileImage.startsWith("userProfiles/")
            ? userData.profileImage
            : `userProfiles/${userData.profileImage}`
        }`}
        alt="Profile"
        className="profile-img-preview"
      />
    ) : (
      <span>Click to change your profile photo</span>
    )}
    <div className="camera-icon"><FaCamera /></div>
    <input
      type="file"
      id="profileInput"
      onChange={handleImageChange}
      accept="image/*"
    />
  </div>
</div>


          <label>
            <FaUser /> Full Name
          </label>
          <input
            type="text"
            name="name"
            value={userData.name}
            onChange={handleProfileChange}
          />

          <label>
            <FaEnvelope /> Email Address
          </label>
          <input type="email" name="email" value={userData.email} readOnly />
          <small>Email cannot be updated</small>

          

          <label>
            <FaInfoCircle /> Short Bio
          </label>
          <textarea
            name="bio"
            value={userData.bio}
            onChange={handleProfileChange}
          />

          <button className="btn-orange" onClick={handleProfileSubmit}>
  Save Changes
</button>
        </div>

        {/* Change Password */}
        <div className="settings-card change-password">
          <div className="section-header">
            <FaLock /> <h2>Change Password</h2>
            <span className="section-tag">Security</span>
          </div>
          <p>Keep your account secure!</p>

          <div className="security-tip">
            <FaShieldAlt style={{ marginRight: "6px" }} />
            Use a password with at least 8 characters, including numbers and special
            characters!
          </div>

          <label>
            <FaLock /> Current Password
          </label>
          <input
            type="password"
            name="currentPassword"
            value={passwords.currentPassword}
            onChange={handlePasswordChange}
            placeholder="Enter your current password"
          />

          <label>
            <FaKey /> New Password
          </label>
          <input
            type="password"
            name="newPassword"
            value={passwords.newPassword}
            onChange={handlePasswordChange}
            placeholder="Create a strong password"
          />

          <label>
            <FaUnlock /> Confirm New Password
          </label>
          <input
            type="password"
            name="confirmNewPassword"
            value={passwords.confirmNewPassword}
            onChange={handlePasswordChange}
            placeholder="Confirm your new password"
          />

          <button className="btn-orange" onClick={handlePasswordSubmit}>
  Update Password
</button>

        </div>
      </div>
    </div>
  );
};

export default SettingUser;
