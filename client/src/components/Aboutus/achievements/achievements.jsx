import React from 'react';
import './achievements.css';

import crown from '../../../assets/aboutus/Achievemnets/crown.png';
import medal from '../../../assets/aboutus/Achievemnets/medal.png';
import feedback from '../../../assets/aboutus/Achievemnets/positivefeedback.png';
import industry from '../../../assets/aboutus/Achievemnets/Industry Partnerships.png';

const AboutUs = () => {
  return (
    <div className="about-us-page">

    
      <section className="ABOUT-hero">
        <div className="hero-Left">
            <div className="center-heading">
            <h1>About Devhive</h1>
            </div>
        </div>

        <div className="hero-right">
            <p>
            Welcome to DevHive, your AI-powered learning platform for mastering web<br /> 
            design  and development. We offer personalized courses and expert
            support <br />  to help you grow from beginner to job-ready in today’s digital world.
            </p>
        </div>
        </section>


      {/* === ACHIEVEMENTS SECTION === */}
      <section className="achievements-section">
        <div className="achievements-header">
          <h2>Achievements</h2>
          <p>
            Our commitment to excellence has led us to achieve significant milestones along our journey.
            Here are some of our notable achievements.
          </p>
        </div>

        <div className="achievements-grid">
          <div className="achievement-card">
            <div className="icon-box">
              <img src={crown} alt="Crown Icon" />
            </div>
            <div className="text-box">
              <h3>Trusted by Thousands</h3>
              <p>Over 30,000 learners have trusted DevHive to grow their coding skills and careers.</p>
            </div>
          </div>

          <div className="achievement-card">
            <div className="icon-box">
              <img src={medal} alt="Medal Icon" />
            </div>
            <div className="text-box">
              <h3>Award-Winning Courses</h3>
              <p>Recognized for practical content, smart AI features, and learner-focused design.</p>
            </div>
          </div>

          <div className="achievement-card">
            <div className="icon-box">
              <img src={feedback} alt="Student Feedback Icon" />
            </div>
            <div className="text-box">
              <h3>Positive Student Feedback</h3>
              <p>Learners love our hands-on approach, real-world projects, and AI-assisted learning.</p>
            </div>
          </div>

          <div className="achievement-card">
            <div className="icon-box">
              <img src={industry} alt="Industry Partnerships Icon" />
            </div>
            <div className="text-box">
              <h3>Industry Partnerships</h3>
              <p>We collaborate with tech leaders to bring students the latest tools and job insights.</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default AboutUs;
