
import './SkillSection.css';

import htmlIcon from '../../assets/Home/skills/html-icon.png';
import reactIcon from '../../assets/Home/skills/react-icon.png';
import testIcon from '../../assets/Home/skills/test-icon.png';
import jsIcon from '../../assets/Home/skills/js-icon.png';
import bgElement from '../../assets/Home/skills/element.png';
import staricon from '../../assets/Home/skills/star.png';
import { useNavigate } from 'react-router-dom';

const SkillSection = () => {
  const navigate = useNavigate();
  return (
    <section className="skill-section">
      {/* Left Content */}
      <img src={staricon} alt="star" className="star-img" />

      <div className="skill-left">
        <span className="tag">Popular Course</span>
         <div className="text-skill">
        <h2>Learn the Skills That<br />Build the Web</h2>
        </div>
        <p className="subtitle">
          Master the core technologies of frontend development with <br />  real-world projects, AI support, and guided roadmaps.
        </p>
        <div className="quote-box">
          <p>
            Frontend development shapes the modern web. At DevHive, we combine skill-building with AI support to help you grow faster <br /> and smarter.
          </p>
        </div>
        <button className="explore-btn" onClick={() => navigate('/course')}>
        Explore More →
      </button>
      </div>

      {/* Right Content */}
      <div className="skill-right">
        <img src={bgElement} alt="background element" className="bg-element" />
        <div className="card-grid">
          <div className="skill-card">
            <img src={htmlIcon} alt="HTML" />
            <h4>HTML & CSS</h4>
            <p>Design clean, responsive websites from scratch.</p>
            <span className="link">View Subject →</span>
          </div>
          <div className="skill-card">
            <img src={reactIcon} alt="React" />
            <h4>React.js</h4>
            <p>Build fast, modern web apps with ease.</p>
            <span className="link">View Subject →</span>
          </div>
          <div className="skill-card">
            <img src={testIcon} alt="Skill Test" />
            <h4>Skill Tests</h4>
            <p>Test, improve, and prove your coding skills.</p>
            <span className="link">View Subject →</span>
          </div>
          <div className="skill-card">
            <img src={jsIcon} alt="JavaScript" />
            <h4>JavaScript</h4>
            <p>Add life and logic to your web pages.</p>
            <span className="link">View Subject →</span>
          </div>
        </div>
      </div>
      
    </section>
  );
};

export default SkillSection;
