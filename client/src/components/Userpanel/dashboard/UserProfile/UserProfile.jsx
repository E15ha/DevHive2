import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './UserProfile.css';

const API = 'http://localhost:8080/api';
const UPLOADS = 'http://localhost:8080/uploads';

// --- Helper Functions ---
const toUrl = (p) => {
  if (!p) return '';
  if (/^https?:\/\//i.test(p)) return p;
  const rel = String(p)
    .replace(/^\/+/, '')
    .replace(/^uploads[\\/]/i, '')
    .replace(/\\/g, '/');
  return `${UPLOADS}/${rel}`;
};

// 1. BADGE DEFINITIONS
// Yahan aap apne tamam possible badges define karein ge.
// 'id' woh hai jo backend se 'user.badges' array mein aaye ga.
const BADGE_DEFINITIONS = [
  { id: 'streak_7_days', icon: '🔥', title: '7 Day Streak' },
  { id: 'first_project', icon: '⭐', title: 'First Project Submitted' },
  { id: 'streak_30_days', icon: '🏆', title: '30 Day Streak' },
  { id: 'all_beginner', icon: '🎓', title: 'Beginner Track Complete' },
];

// --- Main Component ---
const UserProfile = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API}/user/profile`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setUser(res.data);
      } catch (err) {
        console.error('Error fetching user data:', err);
      }
    })();
  }, []);

  if (!user) return <div>Loading profile...</div>;

  // --- Dynamic Data ---

  // Profile Image
  const imgSrc = user.profileImageUrl
    ? `http://localhost:8080${user.profileImageUrl}`
    : toUrl(user.profileImage || user.avatar || '');

  // Skill Level (Badge) - Yeh assessment level hai
  const assessmentLevel = user.assessment?.level || 'Beginner';


  // Current Streak
  const currentStreak = user.currentStreak || 0;

  // Badges
  const earnedBadgeIds = user.badges || []; // e.g., ['streak_7_days']

  return (
    <div className="user-card">
      <div className="user-header">
        <div className="user-avatar">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt="Profile"
              style={{ width: 60, height: 60, borderRadius: '50%', objectFit: 'cover', display: 'block' }}
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          ) : (
            <div className="avatar-fallback">
              {(user.name || 'NA').slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <h3>{user.name}</h3>
          <p>{user.bio || 'Frontend Developer'}</p>
        </div>
        {/* Assessment level badge (Dynamic) */}
        <span className={`user-badge ${assessmentLevel.toLowerCase()}`}>
          {assessmentLevel}
        </span>
      </div>


      {/* Current Streak (Dynamic) */}
      <div className="user-streak">
        <h4>Current Streak</h4>
        <div className="streak-days">
          {[...Array(7)].map((_, i) => (
            <div
              key={i}
              // Box 'active' hoga agar index streak se kam hai
              className={`streak-box ${i < currentStreak ? "active" : ""}`}
            >
              {i < currentStreak ? "🔥" : ""}
            </div>
          ))}
        </div>
        <p>
          {currentStreak} {currentStreak === 1 ? "day" : "days"} in a row! 🔥
        </p>
      </div>

      {/* Badges (Dynamic) */}
      <div className="user-badges">
        <h4>Badges</h4>
        <div className="badge-icons">
          {BADGE_DEFINITIONS.map((badge) => {
            // Check karein agar user ne yeh badge earn kar liya hai
            const isEarned = earnedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`badge-icon ${!isEarned ? "disabled" : ""}`}
                title={badge.title} // Mouse hover par title dikhaye ga
              >
                {isEarned ? badge.icon : "🔒"}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;