import './SkillLevelPlans.css';

import level1 from '../../assets/Home/Skilllevelplan/level1.png';

import level2 from '../../assets/Home//Skilllevelplan/level2.png';
import level3 from '../../assets/Home//Skilllevelplan/level3.png';
import tick from '../../assets/Home//Skilllevelplan/tick.png';
import { useNavigate } from 'react-router-dom';


const levels = [
  {
    title: "BASIC",
    level: "Level 1",
    subtitle: "Ideal for beginners",
    features: [
      "HTML, CSS, JavaScript",
      "Visual tutorials & quizzes",
      "AI support",
      "Personalized roadmap",
      "Community support"
    ],
    image: level1,
  },
  {
    title: "INTER",
    level: "Level 2",
    subtitle: "Basic web users",
    features: [
      "Hands-on JS projects",
      "DOM, functions",
      "Personalized roadmap",
      "Instant feedback",
      "Community support"
    ],
    image: level2,
  },
  {
    title: "PRO",
    level: "Level 3",
    subtitle: "For advanced users",
    features: [
      "React.js",
      "Personalized roadmap",
      "AI support",
      "Job board",
      "Certificate"
    ],
    image: level3,
  }
];

const SkillLevelPlans = () => {
  const navigate = useNavigate();
  return (
    <section className="SKill-section">
       <span className="Tag">Course List</span>
      <h2 className="main-heading">Learn Smarter, Start at <br /> Your Level</h2>

      <div className="plans-grid">
        {levels.map((plan, index) => (
          <div key={index} className="plan-card">
            <div className="image-box">
              <img src={plan.image} alt={`${plan.title} icon`} />
            </div>
            <h3 className="plan-title">{plan.title}</h3>
            <p
            className="plan-level"
            dangerouslySetInnerHTML={{
              __html: plan.level.replace("L", "<strong>L</strong>")
            }}
          ></p>

            <p className="plan-subtitle">{plan.subtitle}</p>

            <ul className="feature-list">
              {plan.features.map((item, i) => (
                <li key={i}>
                  <img src={tick} alt="tick" className="tick" />
                  {item}
                </li>
              ))}
            </ul>


            <button className="start-button" onClick={() => navigate('/signup')}>
             Get Started
             </button>
            <p className="note">No credit card required</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SkillLevelPlans;
