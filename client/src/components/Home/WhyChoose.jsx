import './WhyChoose.css';

import kidImg from '../../assets/Home/whychoose/ai-help.png';
import booksImg from '../../assets/Home/whychoose/student.png';
import gridBg from '../../assets/Home/whychoose/grid.png';

import badgeIcon from '../../assets/Home/whychoose/badge.png';
import developerIcon from '../../assets/Home/whychoose/developer.png';
import aiIcon from '../../assets/Home/whychoose/aiassistant.png';
import globalIcon from '../../assets/Home/whychoose/global.png';
const WelcomeSection = () => {
  return (
    <section className="welcome-container">
      {/* Left: Image Block */}
      <div className="welcome-left">
        <img src={gridBg} alt="grid" className="grid-overlay" />

        <div className="kid-card">
          <img src={kidImg} alt="AI Help Illustration" className="kid-img" />

          <div className="experience-tag">
            <span className="highlight">0+</span>
            <div className="experience-tag-text">
              <span>Years Experience</span>
              <span>Just Achieved</span>
            </div>
          </div>

          <img src={booksImg} alt="Coder Girl" className="overlay-img" />
        </div>
      </div>

      {/* Right: Text + Stats */}
      <div className="welcome-right">
        <span className="label">About Us</span>
        <h2>
          Welcome to <span className="highlight-underline">Dev<span className="underline">Hive</span></span>
        </h2>

        <div className="devhive-box">
          <p>
            At DevHive, we believe learning to code should be smart, practical, and
            career-focused. With AI-powered help, real-world projects, and a community
            of learners, we turn your coding passion into success.
          </p>
        </div>


        <ul className="benefits">
          <li><span className="check">✔</span> Personalized skill assessment</li>
          <li><span className="check">✔</span> Real-time AI coding help</li>
          <li><span className="check">✔</span> Community and career support</li>
        </ul>
        </div>

        {/* Stats Row */}
        <div className="Stats-Section">
        <div className="Stats-wrapper">
        <div className="Stats-row">
          <div className="Stat-box">
            <img src={badgeIcon} alt="Skills Mastered" className="Stat-icon1" />
            <div className="Stat-text">
            <div className="Stat-count">50+</div>
            <div className="Stat-label">Skills Mastered</div>
            </div>
          </div>
          <div className="Stat-box">
            <img src={developerIcon} alt="Future Developers" className="Stat-icon2" />
            <div className="Stat-text">
            <div className="Stat-count">50+</div>
            <div className="Stat-label">Future Developers</div>
            </div>
          </div>
          <div className="Stat-box">
            <img src={aiIcon} alt="AI Lessons" className="Stat-icon3" />
            <div className="Stat-text">
            <div className="Stat-count">100+</div>
            <div className="Stat-label">Video Lessons</div>
            </div>
          </div>
          <div className="Stat-box">
            <img src={globalIcon} alt="Global Connections" className="Stat-icon4" />
            <div className="Stat-text">
            <div className="Stat-count">5+</div>
            <div className="Stat-label">Global Connections</div>
            </div>
          </div>
        </div>
        </div>
        </div>
      
    </section>
  );
};

export default WelcomeSection;
