import HeroSection from "../../components/Home/HeroSection";
import hexa from '../../assets/Home/Herosection/hexa.png';
import Discord from '../../assets/Home/Herosection/Discord.png';
import Nasio from '../../assets/Home/Herosection/nasio.png';
import Telegram from '../../assets/Home/Herosection/Telegram.png';

import "./Home.css"; 
import WhyChooseDevHive from "../../components/Home/WhyChoose";
import SkillsSection from "../../components/Home/SkillSection";
import CourseSection from "../../components/Home/courses";
import RegisterSection from '../../components/Home/RegisterSection';
import SkillLevelPlans from '../../components/Home/SkillLevelPlans';
import TestimonialSection from '../../components/Home/TestimonialSection';
import Blogs from '../../components/Home/blog';

const Home = () => {
  return (
    <div className="home-container">
      <HeroSection />

      {/* White box below hero */}
      <div className="white-floating-box">
      <div className="logo-row">
        <img src={hexa} alt="logo" />
        <img src={Discord} alt="logo" />
        <img src={Nasio} alt="logo" />
        <img src={Telegram} alt="logo" />
      </div>
    </div>
    <WhyChooseDevHive />
    <SkillsSection/>
    <CourseSection/>
    <RegisterSection/>
    <SkillLevelPlans/>
    <TestimonialSection/>
    <Blogs />

    </div>
  );
};

export default Home;
