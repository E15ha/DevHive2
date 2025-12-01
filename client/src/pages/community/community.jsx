import Mainsection from '../../components/Community/mainsection';
import CommunityPlatforms from '../../components/Community/CommunityPlatforms';
import CommunityStats from '../../components/Community/CommunityStats';
import TestimonialSections from '../../components/Community/Testimonial-section';
const Community = () => {
  return (
    <div className="Mainsection-page">
      <Mainsection />
      <CommunityPlatforms/>
      <CommunityStats/>
      <TestimonialSections/>
    </div>
  );
};

export default Community;
