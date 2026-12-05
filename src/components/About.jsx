import { Link } from 'react-router-dom';
import aboutHeroDoctor from '../assets/about-hero-doctor.jpg';
import aboutHealthcareNetwork from '../assets/about-healthcare-network.jpg';

const pillars = [
  {
    icon: 'rocket_launch',
    title: 'Our Mission',
    description:
      'To make healthcare recruitment easy, reliable and accessible for hospitals and professionals.',
  },
  {
    icon: 'visibility',
    title: 'Our Vision',
    description:
      'To build a smarter healthcare ecosystem where the right talent meets the right opportunity.',
  },
  {
    icon: 'diamond',
    title: 'Our Values',
    description:
      'Trust, Innovation, Collaboration and Commitment to Better Healthcare.',
  },
];

const highlights = [
  'Easy Hiring for Hospitals',
  'Better Career Opportunities for Doctors',
  'A Healthier Future for All',
];

const reasons = [
  {
    icon: 'bolt',
    title: 'Quick & Easy Hiring',
    description: 'Post job vacancies and find the right talent quickly.',
  },
  {
    icon: 'groups',
    title: 'Verified Professionals',
    description: 'Connect with qualified and experienced doctors.',
  },
  {
    icon: 'ads_click',
    title: 'Smart Matching',
    description: 'Get the best matches based on your needs.',
  },
  {
    icon: 'support_agent',
    title: 'Dedicated Support',
    description: "We're here to help you at every step.",
  },
];

const About = () => {
  return (
    <main className="mc-about">
      {/* About Hero Section */}
      <section className="mc-about-hero">
        <div className="mc-about-hero-waves" aria-hidden="true">
          <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path
              d="M720,40 C940,120 1180,10 1440,90 L1440,320 L640,320 Z"
              fill="#d8ebfd"
              opacity="0.65"
            />
            <path
              d="M840,140 C1060,210 1240,120 1440,180 L1440,320 L780,320 Z"
              fill="#c5e0fb"
              opacity="0.55"
            />
          </svg>
        </div>

        <div className="mc-container">
          <div className="mc-about-hero-grid">
            <div className="mc-about-hero-content">
              <span className="mc-about-badge">About Us</span>
              <h1 className="mc-about-hero-title">
                Connecting <span>Healthcare</span>
                <br />
                Talent with <span>Opportunities</span>
              </h1>
              <p className="mc-about-hero-subtitle">
                MediConnect is a modern platform that bridges the gap between
                hospitals and healthcare professionals, making recruitment
                simple, fast and efficient.
              </p>
              <Link to="/contact" className="mc-btn-primary">
                Get in Touch
                <span className="material-symbols-outlined">arrow_forward</span>
              </Link>
            </div>

            <div className="mc-about-hero-visual">
              <div className="mc-about-hero-img-frame">
                <img
                  src={aboutHeroDoctor}
                  alt="Smiling healthcare professional at MediConnect"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision & Values Cards */}
      <section className="mc-about-pillars-section">
        <div className="mc-container">
          <div className="mc-about-pillars-grid">
            {pillars.map((item) => (
              <article className="mc-about-pillar-card" key={item.title}>
                <div className="mc-feature-icon-circle" aria-hidden="true">
                  <span className="material-symbols-outlined">{item.icon}</span>
                </div>
                <h2 className="mc-about-pillar-title">{item.title}</h2>
                <p className="mc-about-pillar-desc">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* About MediConnect Overview Section */}
      <section className="mc-about-overview-section">
        <div className="mc-container">
          <div className="mc-about-overview-grid">
            <div className="mc-about-overview-image">
              <img
                src={aboutHealthcareNetwork}
                alt="Connected digital healthcare network"
              />
            </div>

            <div className="mc-about-overview-content">
              <div className="mc-about-accent-bar" />
              <h2 className="mc-about-overview-title">
                About <span>MediConnect</span>
              </h2>
              <p className="mc-about-overview-text">
                MediConnect is designed to simplify the hiring process for
                hospitals and help qualified doctors find the right
                opportunities. Our platform brings together healthcare
                institutions and medical professionals through a trusted,
                transparent and efficient network.
              </p>
              <p className="mc-about-overview-text">
                Whether you are a hospital looking for skilled doctors or a
                doctor seeking the right workplace, MediConnect is your
                one-stop solution.
              </p>

              <ul className="mc-about-checklist">
                {highlights.map((text) => (
                  <li key={text}>
                    <span className="material-symbols-outlined mc-about-check-icon">
                      check_circle
                    </span>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose MediConnect (4 Columns) */}
      <section className="mc-about-why-section">
        <div className="mc-container">
          <div className="mc-section-header">
            <div className="mc-section-line mc-about-top-line" />
            <h2 className="mc-section-title">
              Why Choose <span className="mc-text-blue">MediConnect</span>?
            </h2>
          </div>

          <div className="mc-about-why-grid">
            {reasons.map((item) => (
              <div className="mc-about-why-card" key={item.title}>
                <div className="mc-about-why-icon" aria-hidden="true">
                  <span className="material-symbols-outlined">{item.icon}</span>
                </div>
                <h3 className="mc-feature-title">{item.title}</h3>
                <p className="mc-about-why-desc">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Together for a Healthier Tomorrow CTA */}
      <section className="mc-about-cta-section">
        <div className="mc-container">
          <div className="mc-about-cta-banner">
            <div className="mc-about-cta-copy">
              <h2 className="mc-about-cta-title">
                Together for a <span>Healthier</span> Tomorrow
              </h2>
              <p className="mc-about-cta-subtitle">
                Join MediConnect and be a part of a stronger, smarter healthcare
                community.
              </p>
            </div>

            <Link to="/HospRegForm" className="mc-btn-primary mc-about-cta-btn">
              Get Started
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>

            <svg
              className="mc-about-cta-ecg"
              viewBox="0 0 320 120"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M195 36c-9-11-26-10-34 2-8-12-25-13-34-2-9 11-8 28 3 38l31 28 31-28c11-10 12-27 3-38Z"
                stroke="#8bbcf6"
                strokeWidth="2.5"
              />
              <path
                d="M0 92h85l16-24 14 40 18-62 16 46 12-18h159"
                stroke="#9fc8f8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </section>
    </main>
  );
};

export default About;
