import React from 'react';
import './CoursesHero.css';


import wires from '../../../assets/course/wires.png';
import personImage from '../../../assets/course/personimage.png';
import assistedStudent from '../../../assets/course/assitedstudnet.png';
import staticsBar from '../../../assets/course/staticsbar.png';
import playButton from '../../../assets/course/playbutton.png';
import user1 from '../../../assets/course/user1.png';
import user2 from '../../../assets/course/user2.png';
import user3 from '../../../assets/course/user3.png';


const CoursesHero = () => {
  return (
    <div className="courses-hero">
      <div className="hero-top-waves">
        <img src={wires} alt="wires background" />
      </div>

      <div className="Heero-left">
        <button className="tagline-btn">Never stop learning</button>

        <h1>
          Grow up your skills by <span className="hiighlight">online</span><br />
        <span className="hiighlight">courses</span> with <span className="hiighlight">Devhive</span>
        </h1>

        <div className="explore-and-review">
  <button className="explore-btn">EXPLORE PATH</button>

  <div className="review-group">
    <div className="student-profiles">
      <img src={user1} alt="User 1" />
      <img src={user2} alt="User 2" />
      <img src={user3} alt="User 3" />
    </div>

   
  </div>
</div>


      </div>

      <div className="hero-right">
        <img src={personImage} alt="Student" className="student-img" />

        <div className="stats-box-vertical">
  <div className="Sstatscontent">
    <img src={assistedStudent} alt="Calendar Icon" />
    <div className="Sstatstext">
      <p className="count">250k</p>
      <p className="Alabel">Assisted Student</p>
    </div>
  </div>
</div>


        <img src={staticsBar} alt="Bar" className="bar-icon" />
      </div>

      <div className="center-play-circle">
  <img src={playButton} alt="Play" className="play-btn" />
</div>

    </div>
  );
};

export default CoursesHero;
