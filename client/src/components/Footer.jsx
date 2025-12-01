import './Footer.css';
import blog1 from '../assets/footer/blog1.jpg';
import blog2 from '../assets/footer/blog2.jpg';
import blog3 from '../assets/footer/blog3.jpg';
import clock from '../assets/footer/clock.png';
import facebook from '../assets/footer/facebook.png';
import twitter from '../assets/footer/twitter.png';
import linkedin from '../assets/footer/linkdein.png';
import vedo from  '../assets/footer/vedo.png';
import skype from '../assets/footer/skype.png';

const FooterSection = () => {
  return (
    <footer className="footer-section">
      <div className="footer-top">
  <div className="footer-top-left">
    <h2>Still Need Help With <span>DevHive</span> ?</h2>
    <p>Don’t wait make a smart & logical quote here. Its pretty easy.</p>
  </div>

  <div className="footer-top-right">
    <div className="subscribe-box">
      <input type="email" placeholder="Enter your email for updates" />
      <button>Subscribe Now</button>
    </div>
  </div>
</div>


      <div className="footer-content">
        <div className="footer-col">
          <h4>About DevHive</h4>
          <p>
            DevHive is an AI-driven learning platform designed to help students master front-end technologies like HTML, CSS, JavaScript, and React through personalized roadmaps, coding challenges, and job readiness support.
          </p>
          <div className="clock-box">
          <div className="clock-icon">
            <img src={clock} alt="clock" />
          </div>
          <div className="clock-text">
            <strong>OPENING HOURS</strong>
            <p>Mon - Sat (8.00 - 6.00)<br />Sunday - Closed</p>
          </div>
          </div>

        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li>About DevHive</li>
            <li>Become a Mentor</li>
            <li>Pricing Plans</li>
            <li>Student Dashboard</li>
            <li>FAQ</li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Courses</h4>
          <ul>
            <li>HTML & CSS Basics</li>
            <li>JavaScript Essentials</li>
            <li>React.js Projects</li>
            <li>AI-Assisted Learning</li>
            <li>Career Readiness</li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Latest Blogs</h4>
          <div className="recent-post">
            <img src={blog1} alt="blog1" />
            <div>
              <small>14 May 2025</small>
              <p>Top React UI Libraries for Beginners</p>
            </div>
          </div>
          <div className="recent-post">
            <img src={blog2} alt="blog2" />
            <div>
              <small>12 May 2025</small>
              <p>How DevHive Builds Your AI Roadmap</p>
            </div>
          </div>
          <div className="recent-post">
            <img src={blog3} alt="blog3" />
            <div>
              <small>10 May 2025</small>
              <p>5 Tips to Crack Your First Tech Job</p>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 DevHive. Empowering Future Developers.</p>
        <div className="social-icons">
          <img src={facebook} alt="fb" />
          <img src={twitter} alt="tw" />
          <img src={linkedin} alt="li" />
          <img src={vedo} alt="vedo" />
          <img src={skype} alt="skype" />
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
