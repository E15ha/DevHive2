import './Testimonialsection.css';
import user1 from '../../assets/Community/Testimonialsection/user.png';
import quote from '../../assets/Community/Testimonialsection/quote.png';
import arrows from '../../assets/Community/Testimonialsection/arrow.png';
import deshapee from '../../assets/Community/Testimonialsection/deshape.png';
import dot from '../../assets/Community/Testimonialsection/dots.png';

const testimonials = [
  {
    quote: "Joining the DevHive Discord community helped me connect with mentors and fellow coders instantly. The real-time support and collaboration kept me motivated every day.",
    name: "Arbab",
    role: "Community Member – Discord",
    image: user1
  },
  {
    quote: "Through DevHive's Telegram group, I never miss an update or coding tip. The daily insights and event alerts have become part of my learning routine and I'm loving that!",
    name: "Nadir",
    role: "Community Member – Telegram",
    image: user1
  }
];

const TestimonialSection = () => {
  return (
    <section className="testimonial-section">
      <div className="testimonial-left">
        <span className="tags">Community</span>
        <h2 className="testimonial-heading">
        What Learners Say <br /> About Our Community
        </h2>
        <p className="testimonial-desc">
          The DevHive Community is where learners connect, grow, and support each other. 
          From real-time chat to shared updates and collaborative events, our Discord, 
          Telegram, and Nas.io spaces empower you to code together and succeed faster.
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