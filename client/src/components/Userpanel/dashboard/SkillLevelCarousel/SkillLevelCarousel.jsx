import React from 'react';
import './SkillLevelCarousel.css';
import { useNavigate } from 'react-router-dom';

// Bee images for each level
import book from '../../../../assets/dashboard/beewithlaptop.jpg';
import laptop from '../../../../assets/dashboard/beewithcute.png';
import glasses from '../../../../assets/dashboard/beewithglasses.png';

const imageMap = { book, laptop, glasses };

const levels = [
  {
    title: "I'm New!",
    level: "Beginner",
    description: "Perfect if you're starting your coding journey",
    holding: "book"
  },
  {
    title: "I Know Some Stuff",
    level: "Intermediate",
    description: "You've coded before and understand the basics",
    holding: "laptop"
  },
  {
    title: "I'm Experienced",
    level: "Advanced",
    description: "You're comfortable with complex coding concepts",
    holding: "glasses"
  }
];

const SkillLevelCarousel = ({ onStartTest }) => {
  const navigate = useNavigate();

 const handleCardClick = (level) => {
  console.log("✅ Card clicked:", level);
  if (onStartTest) onStartTest(level); // 🔁 DIRECT call, no setTimeout
};


  return (
    <div className="crousel-wrapper">
      <h2 className="crousel-title">Select Your Hive Level</h2>
      <div className="crousel-cards">
        {levels.map((item) => (
          <div
            className="crousel-card"
            key={item.level}
            onClick={() => handleCardClick(item.level)}
          >
            <h3>{item.title}</h3>
            <span className="level-tag">{item.level}</span>
            <p>{item.description}</p>
            <img src={imageMap[item.holding]} alt={item.holding} className="avatar" />
          </div>
        ))}
      </div>
      <div className="crousel-footer">
        <button className="back-button" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default SkillLevelCarousel;
