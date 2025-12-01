// Communityy.js
import React from 'react';
import './Communityy.css';
import discordLogo from '../../../assets/Community/community-platform/discord.png';
import telegramLogo from '../../../assets/Community/community-platform/Telegram.png';
import nasLogo from '../../../assets/Community/community-platform/nasio.png';
import tick from '../../../assets/Community/community-platform/tick.png';

const platforms = [
  {
    name: 'Discord',
    logo: discordLogo,
    link: 'https://discord.gg/KjuKRNkY',
    features: ['Real-time chat', 'Peer-to-peer support', 'Share progress'],
    description:
      'Engage with developers in real time. Ask questions, and grow your skills together.',
  },
  {
    name: 'Telegram',
    logo: telegramLogo,
    link: 'https://t.me/+PBi-aS7v5UAwNDQ0',
    features: ['Instant updates', 'Mobile alerts', 'Shared coding resources'],
    description:
      'Get quick DevHive updates and useful coding resources directly on your phone',
  },
  {
    name: 'Nas.io',
    logo: nasLogo,
    link: 'https://nas.io/devhive-2025',
    features: ['Progress tracking', 'Community programs', 'Badge system'],
    description:
      'Track your learning progress, join community programs, and earn badges through Nas.io.',
  },
];

const CommunityPlatforms = () => {
  return (
    <section className="community-section">
      <div className="community-header">
        <h2 className="community-title">Join Our DevHive Community</h2>
        <p className="community-subtitle">
          Stay connected, get support, and grow with fellow coders worldwide.
        </p>
       
      </div>

      <div className="community-cards">
        {platforms.map((platform, index) => (
          <div className="community-card" key={index}>
            <div className="community-card-header">
              <div className="community-logo-circle">
                <img src={platform.logo} alt={`${platform.name} Logo`} />
              </div>
              <span className="community-name">{platform.name}</span>
            </div>

            <p className="community-desc">{platform.description}</p>

            <ul className="community-feature-list">
              {platform.features.map((feature, idx) => (
                <li key={idx}>
                  <img src={tick} alt="tick" className="tick-icon" /> {feature}
                </li>
              ))}
            </ul>

            <div className="btn-wrapper">
              <a href={platform.link} className="community-btn">
                Join {platform.name}
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CommunityPlatforms;
