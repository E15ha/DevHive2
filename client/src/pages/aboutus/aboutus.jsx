import React from 'react';
import AboutUshero from '../../components/Aboutus/AboutUsHero/AboutUsHero';
import Achievements from '../../components/Aboutus/achievements/achievements';
import GoalsSection from '../../components/Aboutus/Goals/Goals';

const About = () => {
  return (
    <div>
      <AboutUshero />
      <Achievements />
      <GoalsSection />
    </div>
  );
};

export default About;
