
import './HeroSection.css';
import beeImage from '../../assets/Home/Herosection/bee.png';
import hexBg from '../../assets/Home/Herosection/Hexagonebg.png';
import overlayBg from '../../assets/Home/Herosection/overlaybg.png';
import purpleGradient from '../../assets/Home/Herosection/purplegradient.png';
import blueGradient from '../../assets/Home/Herosection/bluegradient.png';
import arrow from '../../assets/Home/Herosection/arrow.png';
import { useNavigate } from 'react-router-dom';


const HeroSection = () => {
  const navigate = useNavigate();
  return (
    <div className="hero-wrapper">
      <div className="hero-container container">
        <img src={hexBg} alt="hexagon overlay" className="hex-overlay" />
        <img src={overlayBg} alt="gradient overlay" className="light-overlay" />
        <img src={purpleGradient} alt="purple gradient" className="purple-gradient" />
        <img src={blueGradient} alt="blue gradient" className="blue-gradient" />
        <img src={blueGradient} alt="blue gradient" className="blue-gradient2" />
        <img src={arrow} alt="down arrow" className="arrow" />
        

        
        <div className="hero-content">
          <div className="Text-section">
            <h3>NEXT-GEN CODING</h3>
            <h1>Build. Code.<br />Conquer.</h1>
            <p>
              Dive into DevHive and turn your passion for coding into real skills.
              <br />With AI guidance, real projects, and career support, DevHive helps you grow faster.
            </p>
            <div className="buttons">
              <button className="primary-btn" onClick={() => navigate('/course')}>
                View Courses
              </button>

              <button className="secondary-btn" onClick={() => navigate('/aboutus')}>
              Find out more →
              </button>

            </div>
          </div>

          <div className="bee-container">
            <img src={beeImage} alt="bee" className="bee-float" />
          </div>
        </div>
      </div>
    
    </div>
  );
};

export default HeroSection;
