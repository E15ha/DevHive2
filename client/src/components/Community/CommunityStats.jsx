import React from 'react';
import './CommunityStats.css';
import { FaComments, FaUsers, FaUserCircle, FaUsersCog, FaCommentsDollar } from 'react-icons/fa';

const stats = [
  { icon: <FaComments />, label: 'Activity', value: '4,302' },
  { icon: <FaUsers />, label: 'Members', value: '12,744' },
  { icon: <FaUserCircle />, label: 'Online', value: '125' },
  { icon: <FaUsersCog />, label: 'Groups', value: '899' },
  { icon: <FaCommentsDollar />, label: 'Topics', value: '23,543' },
];

const CommunityStats = () => {
  return (
    <section className="community-stats-section" >
      <div className="stats-container">
        {stats.map((stat, index) => (
          <div className="stats-box" key={index}>
            <div className="stats-icon">{stat.icon}</div>
            <div className="stats-label">{stat.label}</div>
            <div className="stats-value">{stat.value}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CommunityStats;
