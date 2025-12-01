import React from "react";
import "./AboutUsHero.css";

import beeImage from "../../../assets/aboutus/Aboutushero/beeLaptop.png";
import aiImage from "../../../assets/aboutus/Aboutushero/robot.png";
import personImage from "../../../assets/aboutus/Aboutushero/personimage.png";

import angry from "../../../assets/aboutus/Aboutushero/angryemj.png";
import sad from "../../../assets/aboutus/Aboutushero/sadface.png";
import disappointed from "../../../assets/aboutus/Aboutushero/disappointedface.png";
import naughty from "../../../assets/aboutus/Aboutushero/naughtyface.png";

const AboutUs = () => {
  return (
    <section className="about-us about-us--design2">
      {/* LEFT SIDE: TEXT */}
      <div className="aboutus-content">
        <h4 className="about-bit">A BIT</h4>
        <h2 className="abtTitle">ABOUT US</h2>
        <p className="about-description">
          DevHive helps you learn web development smarter, not harder. With AI-guided lessons,
          real projects, and community support, we guide you from beginner to job-ready, at your
          own pace. Whether you're starting out or upskilling, DevHive is your coding coach.
        </p>
        <button className="explore-button">EXPLORE MORE</button>
      </div>

      {/* RIGHT SIDE: GRAPHICS STACK */}
      <div className="about-us-graphics">
        {/* Stats Card */}
        <div className="card card--stats">
          <div className="stats-top">
            <h3 className="stats-number">30,000+</h3>
          </div>
          <p className="stats-description">
            Students advanced from beginner to job-ready with AI-guided learning.
          </p>
          <hr className="divider" />
          <div className="avatars-block">
            <img src={personImage} alt="Student Avatars" className="combined-avatars" />
          </div>
        </div>

        {/* Bee Mascot */}
        <div className="card card--bee">
          <img src={beeImage} alt="DevHive Coding Bee Mascot" />
        </div>

        {/* AI Mentor */}
        <div className="card card--robot">
          <img src={aiImage} alt="Human talking to AI" />
        </div>

        {/* Emoji Ratings */}
        <div className="emoji-ratings-card">
          <h4 className="ratings-title">Best Ratings</h4>
          <div className="ratings-bars">
            <div className="bar bar--full" />
            <div className="bar bar--partial" />
          </div>
          <div className="emoji-row">
            <img src={angry} alt="Angry" className="emoji-icon" />
            <img src={disappointed} alt="Disappointed" className="emoji-icon" />
            <img src={sad} alt="Sad" className="emoji-icon" />
            <img src={naughty} alt="Naughty" className="emoji-icon" />
           
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
