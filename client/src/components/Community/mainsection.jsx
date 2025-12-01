import React from "react";
import "./mainsection.css";
import mainImage from "../../assets/Community/mainsection/mainimage.png";

const CommunityHero = () => {
  return (
    <section className="community-hero">
      {/* LEFT IMAGE */}
      <div className="community-hero__image">
        <img src={mainImage} alt="DevHive Community" />
      </div>

      {/* RIGHT CONTENT */}
      <div className="community-hero__content">
        <span className="community-hero__eyebrow">COMMUNITY</span>
        <h2 className="community-hero__title">
          CONNECT. <span>COLLABORATE.</span> CODE.
        </h2>
        <p className="community-hero__desc">
          Welcome to the DevHive Community — your space to learn, grow, and connect with
          fellow developers from around the world. Whether you're just starting out or leveling up,
          you're never coding alone.
        </p>
       
        <a href="#explore-community" className="community-hero__cta">
          Explore Community
        </a>
      </div>
    </section>
  );
};

export default CommunityHero;
