import React from 'react';
import beeImage from '../../../assets/dashboard/animatedbee.png';
import './AnimatedBee.css';

const AnimatedBee = ({ size = 'md', animation = 'float', message }) => {
  const sizeMap = {
    sm: 'bee-img-sm',
    md: 'bee-img-md',
    lg: 'bee-img-lg',
  };

  return (
    <div className={`bee-container ${animation}`}>
      <img src={beeImage} alt="Animated Bee" className={sizeMap[size]} />
      {message && (
        <div className="bee-message">
          {message}
          <div className="bee-message-tail" />
        </div>
      )}
    </div>
  );
};

export default AnimatedBee;
