import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './AdminProfile.css';

const AdminProfile = () => {
  const [adminData, setAdminData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: '',
    employeeId: '',
    bio: '',
    avatar: '',
    permissions: [],
  });

  const [editMode, setEditMode] = useState(false);

  // Fetch profile on mount
  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await axios.get('/api/admin/get-profile', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setAdminData(res.data);
      } catch (err) {
        console.error('Failed to load admin data:', err);
      }
    };

    fetchAdmin();
  }, []);

  // Image preview handler
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setAdminData((prev) => ({ ...prev, avatar: reader.result }));
    };
    if (file) reader.readAsDataURL(file);
  };

  // Input change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setAdminData((prev) => ({ ...prev, [name]: value }));
  };

  // Save profile
  const saveChanges = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put('/api/admin/update-profile', adminData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      setAdminData(res.data);
      setEditMode(false);
      alert('✅ Profile updated successfully!');
    } catch (err) {
      console.error('❌ Error saving profile:', err);
      alert('❌ Failed to update profile');
    }
  };

  return (
    <div className="admin-profile-container">
      <div className="profile-header">
        <h2>Admin Profile</h2>
        <button
          className="edit-profile-btn"
          onClick={() => (editMode ? saveChanges() : setEditMode(true))}
        >
          {editMode ? '💾 Save Changes' : '✏️ Edit Profile'}
        </button>
      </div>

      <div className="profile-content">
        <div className="profile-card">
          <img
            src={adminData.avatar || '/avatar-placeholder.png'}
            alt="Profile"
            className="profile-avatar"
          />
          {editMode && <input type="file" accept="image/*" onChange={handleImageChange} />}
          <h3>{adminData.firstName} {adminData.lastName}</h3>
          <p>System Administrator</p>
          <span className="role-badge">🛡️ Super Admin</span>

          <ul className="contact-info">
            <li>📧 {adminData.email}</li>
            <li>📞 {adminData.phone}</li>
          </ul>
        </div>

        <div className="personal-info-card">
          <h3>Personal Information</h3>
          <div className="info-grid">
            {["firstName", "lastName", "email", "phone", "department", "employeeId"].map((field) => (
              <div key={field}>
                <strong>{field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')}</strong>
                {editMode ? (
                  <input
                    name={field}
                    value={adminData[field]}
                    onChange={handleChange}
                  />
                ) : (
                  <p>{adminData[field]}</p>
                )}
              </div>
            ))}
          </div>

          <div className="bio-section">
            <strong>Bio</strong>
            {editMode ? (
              <textarea
                name="bio"
                value={adminData.bio}
                onChange={handleChange}
              />
            ) : (
              <p>{adminData.bio}</p>
            )}
          </div>

          <div className="permissions-section">
            <strong>System Permissions</strong>
            <div className="permissions-tags">
              {(adminData.permissions || []).map((perm, i) => (
                <span key={i}>{perm}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
