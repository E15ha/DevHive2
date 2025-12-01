import React from "react";
import "./Blogshero.css";

// import your assets
import boy from "../../../assets/Blog/Herosection/boy.png";
import girl from "../../../assets/Blog/Herosection/girl.png";
import alphabet from "../../../assets/Blog/Herosection/Aalphabet.png";
import ground from "../../../assets/Blog/Herosection/Ground.png";
import leavesOver from "../../../assets/Blog/Herosection/leavesovera.png";
import leavesSide from "../../../assets/Blog/Herosection/leavessidesofaright.png";

const BlogsHero = () => {
  return (
    <section className="blog-hero">
      <div className="blog-hero__container">
        
        {/* LEFT: Illustration */}
        <div className="blog-hero__media">
          <div className="illustration">
            <img src={ground} alt="ground" className="ground" />
            <img src={alphabet} alt="alphabet" className="alphabet" />
            <img src={boy} alt="boy" className="boy" />
            <img src={girl} alt="girl" className="girl" />
            <img src={leavesOver} alt="leaves over" className="leaves-over" />
            <img src={leavesSide} alt="leaves side" className="leaves-side" />
          </div>
        </div>

        {/* RIGHT: Content (unchanged) */}
        <div className="blog-hero__content">
          <span className="blog-hero__eyebrow">BLOGS</span>
          <h2 className="blog-hero__title">
            Where <span>Code</span> Meets Creativity
          </h2>

          <p className="blog-hero__desc">
            Explore insights, tutorials, and stories that shape the future of
            web development. From AI tips to CSS tricks and career guidance,
            DevHive blogs help you learn smarter, at your own pace.
          </p>

          <div className="blog-hero__cta-wrap">
            <a href="/blogs" className="blog-hero__cta">Read Articles</a>
            <div className="blog-hero__cta-shadow" aria-hidden="true"></div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default BlogsHero;
