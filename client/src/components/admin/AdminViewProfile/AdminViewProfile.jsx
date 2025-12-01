import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './AdminViewProfile.css';

const AdminAccountSettings = () => {
  const [admin, setAdmin] = useState({
    _id: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: '',
    bio: '',
    password: '',
    profilePic: '',
  });

  const [preview, setPreview] = useState(null);
  const [profilePicFile, setProfilePicFile] = useState(null);

  // ✅ Load admin profile on mount
  useEffect(() => {
    const token = localStorage.getItem('token');

    axios
      .get('http://localhost:8080/api/admin/profile/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        setAdmin(res.data);
        if (res.data.profilePic) {
          setPreview(`http://localhost:8080/${res.data.profilePic}`);
        }

        // ✅ Save admin name in localStorage for header
        localStorage.setItem(
          'adminName',
          `${res.data.firstName} ${res.data.lastName}`
        );
      })
      .catch((err) => {
        console.error(err);
        toast.error('❌ Failed to load admin profile');
      });
  }, []);

  // ✅ Handle Image Selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setProfilePicFile(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  // ✅ Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const formData = new FormData();

    // ✅ Send all fields except profilePic
    formData.append('_id', admin._id); // forcefully send _id for update
    formData.append('firstName', admin.firstName);
    formData.append('lastName', admin.lastName);
    formData.append('email', admin.email);
    formData.append('phone', admin.phone);
    formData.append('department', admin.department);
    formData.append('bio', admin.bio);
    formData.append('password', admin.password);

    if (profilePicFile) {
      formData.append('profilePic', profilePicFile);
    }

    try {
      const res = await axios.post(
        'http://localhost:8080/api/admin/profile',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAdmin(res.data.admin);

      // ✅ Update localStorage name
      localStorage.setItem(
        'adminName',
        `${res.data.admin.firstName} ${res.data.admin.lastName}`
      );

      // ✅ Update avatar preview
      if (res.data.admin.profilePic) {
        setPreview(`http://localhost:8080/${res.data.admin.profilePic}`);
      }

      // ✅ Show success toast
      toast.success('✅ Profile updated successfully');
    } catch (err) {
      console.error(err);
      toast.error('❌ Error saving profile');
    }
  };

  return (
    <div className="account-settings-container">
      <h1 style={{ textAlign: 'center' }}>View Profile</h1>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        {/* Avatar Upload */}
        <div
  className="avatar-upload-row"
  onClick={() => document.getElementById('profilePicInput').click()}
>
  <img
    src={preview || '/default-avatar.png'}
    alt="Profile"
    className="avatar"
  />
  <div className="upload-text">
    <p className="upload-instruction">Upload a picture</p>
    <small>Click the image to upload (JPG)</small>
  </div>
  <input
    id="profilePicInput"
    type="file"
    accept="image/*"
    style={{ display: 'none' }}
    onChange={handleImageChange}
  />
</div>


        {/* Input Fields */}
        <div className="profile-form">
          <div className="grid-2">
  <div>
    <label>First Name</label>
    <input
      type="text"
      placeholder="First Name"
      value={admin.firstName}
      onChange={(e) => setAdmin({ ...admin, firstName: e.target.value })}
    />
  </div>
  <div>
    <label>Last Name</label>
    <input
      type="text"
      placeholder="Last Name"
      value={admin.lastName}
      onChange={(e) => setAdmin({ ...admin, lastName: e.target.value })}
    />
  </div>
</div>

          <label>Email</label>
          <input
            type="email"
            placeholder="Email"
            value={admin.email}
            onChange={(e) => setAdmin({ ...admin, email: e.target.value })}
          />
          <label>Phone</label>
          <input
            type="text"
            placeholder="Phone"
            value={admin.phone}
            onChange={(e) => setAdmin({ ...admin, phone: e.target.value })}
          />
          <label>Department</label>
          <input
            type="text"
            placeholder="Department"
            value={admin.department}
            onChange={(e) => setAdmin({ ...admin, department: e.target.value })}
          />
          <label>Bio</label>
          <textarea
            placeholder="Bio"
            value={admin.bio}
            onChange={(e) => setAdmin({ ...admin, bio: e.target.value })}
          ></textarea>
           <label>Password</label>
          <input
            type="password"
            placeholder="Password"
            value={admin.password}
            onChange={(e) => setAdmin({ ...admin, password: e.target.value })}
          />
          <button type="submit" className="save-btn">Save Changes</button>
        </div>
      </form>
    </div>
  );
};

export default AdminAccountSettings;
