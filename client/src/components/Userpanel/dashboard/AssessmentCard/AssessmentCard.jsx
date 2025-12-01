import React from 'react';
import './AssessmentCard.css';
import AnimatedBee from '../../../../assets/dashboard/animatedbee.png';
import { useNavigate } from 'react-router-dom';

const AssessmentCard = () => {
  const navigate = useNavigate(); 

  const handleStartAssessment = () => {
    navigate('/skill-assessment'); 
  };

  return (
    <div className="assessment-card">
      <div className="assessment-header">Start Your Coding Journey</div>
      <div className="assessment-content">
        <p className="assessment-desc">
          Take a quick assessment to help us personalize your learning experience.
        </p>

        <button className="assessment-btn" onClick={handleStartAssessment}>
          Start Assessment →
        </button>

        <div className="assessment-bee">
          <img src={AnimatedBee} alt="Bee" />
        </div>
      </div>
    </div>
  );
};

export default AssessmentCard;
