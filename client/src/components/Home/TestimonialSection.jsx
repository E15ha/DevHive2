import './TestimonialSection.css';
import user1 from '../../assets/Home/TestimonialSection/user1.png';
import user2 from '../../assets/Home/TestimonialSection/user2.png';
import quote from '../../assets/Home/TestimonialSection/quote.png';
import arrows from '../../assets/Home/TestimonialSection/arrow.png';
import deshapee from '../../assets/Home/TestimonialSection/deshape.png';
import dot from '../../assets/Home/TestimonialSection/dots.png';

const testimonials = [
  {
    quote: "DevHive gave me the confidence to build real-world projects. The AI support was a game changer for my coding journey.",
    name: "Robind Jon",
    role: "Designer TechBoot",
    image: user1
  },
  {
    quote: "I loved how DevHive personalized my learning path. I landed my first internship just two months after completing my courses!",
    name: "Alex Jon",
    role: "Frontend Developer",
    image: user2
  }
];

const TestimonialSection = () => {
  return (
    <section className="testimonial-section">
      <div className="testimonial-left">
        <span className="tags">Learner Spotlight</span>
        <h2 className="testimonial-heading">
          What Learners Say <br /> About DevHive
        </h2>
        <p className="testimonial-desc">
          DevHive has helped learners master frontend <br/> skills faster with AI-powered support, real-world projects, and career-focused roadmaps.
        </p>
        <button className="explore-btn">Explore More →</button>
        
        <img src={arrows} className="arrow" alt="arrow" />
        <img src={deshapee} className="deshape" alt="deshape" />
        <img src={dot} className="dots" alt="dots" />
       

      </div>

      <div className="testimonial-right">
        {testimonials.map((t, i) => (
          <div key={i} className="testimonial-box">
            <p className="quote-text">{t.quote}</p>
               <img src={quote} alt="quote icon" className="quote-icon bottom" />
            <div className="testimonial-author">
              <img src={t.image} alt={t.name} className="author-img" />
              <div className="author-text">
                <strong>{t.name}</strong>
                <p>{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TestimonialSection;
