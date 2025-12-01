import React from "react";
import "./Goals.css";

import iconPractical from "../../../assets/aboutus/Goal/practicalskills.png";
import iconCreative from "../../../assets/aboutus/Goal/Creative Problem.png";
import iconCollab   from "../../../assets/aboutus/Goal/Collaboration.png";
import iconAhead    from "../../../assets/aboutus/Goal/stayahead.png";
import ctaImage from "../../../assets/aboutus/Goal/ctaimage.png";

export default function GoalsSection() {
  const cards = [
    {
      icon: iconPractical,
      title: "Provide Practical Skills",
      desc:
        "We deliver job-ready skills aligned with today’s tech demands. Our courses help learners gain hands-on experience and excel in real-world roles.",
    },
    {
      icon: iconCreative,
      title: "Foster Creative Problem-Solving",
      desc:
        "We encourage learners to think critically and solve real challenges using innovative approaches, building confidence and adaptability.",
    },
    {
      icon: iconCollab,
      title: "Promote Collaboration and Community",
      desc:
        "DevHive supports peer learning and knowledge-sharing. Our inclusive space helps learners connect, grow, and succeed together.",
    },
    {
      icon: iconAhead,
      title: "Stay Ahead of the Curve",
      desc:
        "We keep our content fresh with the latest tools, trends, and resources, and ensure learners are always prepared for what’s next in tech.",
    },
  ];

  return (
    <section className="goals">
      <div className="goals__header">
        <h2>Our Goals</h2>
        <p>
          At DevHive, we empower learners from all backgrounds to thrive in the
          digital world with accessible, practical, and future-ready education.
          We break learning barriers through AI-guided courses, hands-on
          projects, and a supportive community, helping individuals build real
          skills, grow with confidence, and succeed in today’s tech industry.
          Through our carefully crafted courses, we aim to
        </p>
      </div>

      <div className="goals__grid">
        {cards.map((c) => (
          <article key={c.title} className="goal-card">
            <div className="goal-card__icon">
              <img src={c.icon} alt="" loading="lazy" />
            </div>
            <div className="goal-card__text">
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="goals__cta">
        <div className="goals__cta-text">
          <h3>
            <span>Together,</span> let’s lead the next wave <br /> of innovation
          </h3>
          <p>Unlock your skills, create real impact, and grow with DevHive.</p>
        </div>
        <button className="Goals__cta-btn">Join Now</button>

        {/* Decorative zig-zag image */}
        <img src={ctaImage} alt="" className="goals__cta-image" />
      </div>
    </section>
  );
}
