import React from 'react';
import './aboutus.css';

// Hero images
import beeImage from '../../assets/aboutus/beeLaptop.png';
import aiImage from '../../assets/aboutus/robot.png';
import studentsImage from '../../assets/aboutus/trending.png';
import ratingsImage from '../../assets/aboutus/bestratings.png';

const AboutUs = () => {
  return (
    <section className="about-us-wrapper">

      {/* HERO SECTION */}
      <section className="about-us">
        <div className="aboutus-content">
          <h4 className="about-bit">A BIT</h4>
          <h2 className="AbtTitle">ABOUT US</h2>
          <p className="about-description">
            DevHive helps you learn web development smarter, not harder. With AI-guided lessons,
            real projects, and community support, we guide you from beginner to job-ready, at your
            own pace. Whether you're starting out or upskilling, DevHive is your coding coach.
          </p>
          <button className="explore-button">EXPLORE MORE</button>
        </div>

        <div className="about-us-graphics">
          <div className="card large">
            <img src={beeImage} alt="Bee mascot at computer" />
          </div>
          <div className="card">
            <img src={studentsImage} alt="30,000+ students" />
          </div>
          <div className="card">
            <img src={aiImage} alt="Human talking to AI" />
          </div>
          <div className="card small">
            <img src={ratingsImage} alt="Best ratings emojis" />
          </div>
        </div>
      </section>

      {/* ACHIEVEMENTS SECTION */}
      <section className="achievements-section">
        <div className="achievements-header">
          <h2>Achievements</h2>
          <p>
            Our commitment to excellence has led us to achieve significant milestones along our journey.
            Here are some of our notable achievements:
          </p>
        </div>
        <div className="achievements-grid">
          <div className="achievement-card">
            <div className="heading-wrapper">
              <div className="icon-box">
                <img src="/assests/images/trustedi.png" alt="Trusted Icon" />
              </div>
              <h3>Trusted by Thousands</h3>
            </div>
            <p>Over 30,000 learners have trusted DevHive to grow their coding skills and careers.</p>
          </div>

          <div className="achievement-card">
            <div className="heading-wrapper">
              <div className="icon-box">
                <img src="/assests/images/awardi.png" alt="Award Icon" />
              </div>
              <h3>Award-Winning Courses</h3>
            </div>
            <p>Recognized for practical content, smart AI features, and learner-focused design.</p>
          </div>

          <div className="achievement-card">
            <div className="heading-wrapper">
              <div className="icon-box">
                <img src="/assests/images/Fi.png" alt="Feedback Icon" />
              </div>
              <h3>Positive Student Feedback</h3>
            </div>
            <p>Learners love our hands-on approach, real-world projects, and AI-assisted learning.</p>
          </div>

          <div className="achievement-card">
            <div className="heading-wrapper">
              <div className="icon-box">
                <img src="/assests/images/pi.png" alt="Partnership Icon" />
              </div>
              <h3>Industry Partnerships</h3>
            </div>
            <p>We collaborate with tech leaders to bring students the latest tools and job insights.</p>
          </div>
        </div>
      </section>

      {/* GOALS SECTION */}
      <section className="goals-section">
        <div className="goals-header">
          <h2>Our Goals</h2>
          <p>
            At DevHive, we empower learners from all backgrounds to thrive in the digital world with accessible, practical, and future-ready education.
            We break learning barriers through AI-guided courses, hands-on projects, and a supportive community, helping individuals build real skills,
            grow with confidence, and succeed in today’s tech industry. Through our carefully crafted courses, we aim to:
          </p>
        </div>

        <div className="goals-grid">
          <div className="goal-card">
            <div className="heading-wrapper">
              <div className="icon-box">
                <img src="/assests/images/ps.png" alt="Skills Icon" />
              </div>
              <h3>Provide Practical Skills</h3>
            </div>
            <p>We deliver job-ready skills aligned with today’s tech demands. Our courses help learners gain hands-on experience and excel in real-world roles.</p>
          </div>

          <div className="goal-card">
            <div className="heading-wrapper">
              <div className="icon-box">
                <img src="/assests/images/ci.png" alt="Creative Icon" />
              </div>
              <h3>Foster Creative Problem-Solving</h3>
            </div>
            <p>We encourage learners to think critically and solve real challenges using innovative approaches—building confidence and adaptability.</p>
          </div>

          <div className="goal-card">
            <div className="heading-wrapper">
              <div className="icon-box">
                <img src="/assests/images/communityi.png" alt="Community Icon" />
              </div>
              <h3>Promote Collaboration and Community</h3>
            </div>
            <p>DevHive supports peer learning and knowledge-sharing. Our inclusive space helps learners connect, grow, and succeed together.</p>
          </div>

          <div className="goal-card">
            <div className="heading-wrapper">
              <div className="icon-box">
                <img src="/assests/images/stayahead.png" alt="Rocket Icon" />
              </div>
              <h3>Stay Ahead of the Curve</h3>
            </div>
            <p>We keep our content fresh with the latest tools and trends—ensuring learners are always prepared for what’s next in tech.</p>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="CTAsection">
        <div className="CTAcontent">
          <h2 className="CTAheading">
            <span className="highlight">Together</span>, let’s lead the next wave of innovation
          </h2>
          <p className="CTAsubtext">
            Unlock your skills, create real impact, and grow with DevHive.
          </p>
        </div>
        <div className="CTAbuttoncontainer">
          <button className="CTAbutton">Join Now</button>
        </div>
      </section>
    </section>
  );
};

export default AboutUs;
