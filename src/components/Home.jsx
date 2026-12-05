import { Link } from 'react-router-dom';
import heroDoctorImg from '../assets/hero-doctor.jpg';
import aditiAvatar from '../assets/about-hero-doctor.jpg';
import rahulAvatar from '../assets/review-doc-male.jpg';
import kavitaAvatar from '../assets/review-doc-female.jpg';
import arvindAvatar from '../assets/doctor-hero.jpg';

const features = [
  {
    icon: 'bolt',
    title: 'Quick Hiring',
    description: 'Post and accept job vacancies in real-time with zero paperwork.',
  },
  {
    icon: 'business_center',
    title: 'Flexible Work',
    description: 'Doctors can choose work based on their time and expertise.',
  },
  {
    icon: 'handshake',
    title: 'Reliable Matches',
    description: 'Smart matching ensures qualified doctors reach hospitals fast.',
  },
];

const steps = [
  {
    number: '1',
    icon: 'local_hospital',
    text: 'Hospitals post vacancies',
  },
  {
    number: '2',
    icon: 'person_search',
    text: 'Doctors explore and apply',
  },
  {
    number: '3',
    icon: 'handshake',
    text: 'Hospitals connect with the right professionals',
  },
];

const testimonials = [
  {
    name: 'Dr. Aditi Sharma',
    role: 'Hospital Admin',
    avatar: aditiAvatar,
    quote: '"MediConnect helped us find a qualified replacement in hours. Brilliant!"',
  },
  {
    name: 'Dr. Rahul Mehta',
    role: 'Physician',
    avatar: rahulAvatar,
    quote: '"I love how easy it is to pick shifts that fit my schedule."',
  },
  {
    name: 'Dr. Kavita Nair',
    role: 'Senior Cardiologist',
    avatar: kavitaAvatar,
    quote: '"Smooth onboarding, verified hospitals, and instant shift confirmations every week."',
  },
  {
    name: 'Dr. Arvind Patel',
    role: 'Chief Medical Officer',
    avatar: arvindAvatar,
    quote: '"Our ICU staffing turnaround dropped by half thanks to MediConnect\'s fast matching."',
  },
];

const trustHighlights = [
  { icon: 'verified_user', label: 'Verified Professionals' },
  { icon: 'schedule', label: 'Faster Staffing' },
  { icon: 'calendar_month', label: 'Flexible Opportunities' },
];

const Home = () => {
  return (
    <main className="mc-home">
      {/* Hero Section */}
      <section
        className="mc-hero"
        style={{ backgroundImage: `url(${heroDoctorImg})` }}
      >
        <div className="mc-hero-overlay" />
        <div className="mc-container" style={{ width: '100%' }}>
          <div className="mc-hero-content">
            <p className="mc-hero-kicker">Welcome to</p>
            <h1 className="mc-hero-title">
              Medi<span>Connect</span>
            </h1>
            <p className="mc-hero-subtitle">
              Bridging the gap between hospitals and healthcare professionals.
            </p>
            <Link to="/contact" className="mc-btn-primary">
              Get in Touch
              <span className="material-symbols-outlined">chevron_right</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose MediConnect */}
      <section className="mc-features-section">
        <div className="mc-container">
          <div className="mc-section-header">
            <h2 className="mc-section-title">Why Choose MediConnect?</h2>
            <div className="mc-section-line" />
          </div>

          <div className="mc-features-grid">
            {features.map((item) => (
              <div className="mc-feature-card" key={item.title}>
                <div className="mc-feature-icon-circle" aria-hidden="true">
                  <span className="material-symbols-outlined">{item.icon}</span>
                </div>
                <h3 className="mc-feature-title">{item.title}</h3>
                <p className="mc-feature-desc">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How MediConnect Works */}
      <section className="mc-how-section">
        <div className="mc-container">
          <div className="mc-how-box">
            <div className="mc-section-header">
              <h2 className="mc-section-title">How MediConnect Works</h2>
              <div className="mc-section-line" />
            </div>

            <div className="mc-steps-flow">
              {steps.map((step, index) => (
                <div className="mc-step-wrapper" key={step.number}>
                  <span className="mc-step-number">{step.number}</span>
                  <div className="mc-step-card">
                    <span className="mc-step-card-icon" aria-hidden="true">
                      <span className="material-symbols-outlined">{step.icon}</span>
                    </span>
                    <span className="mc-step-card-text">{step.text}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <span className="mc-step-arrow" aria-hidden="true">
                      <span className="material-symbols-outlined">arrow_forward</span>
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What Our Users Say */}
      <section className="mc-testimonials-section">
        <div className="mc-container">
          <div className="mc-section-header">
            <h2 className="mc-section-title">What Our Users Say</h2>
            <div className="mc-section-line" />
          </div>

          <div className="mc-testimonials-marquee">
            <div className="mc-testimonials-track">
              {[0, 1].map((dupIndex) => (
                <div
                  className="mc-testimonials-group"
                  key={dupIndex}
                  aria-hidden={dupIndex === 1}
                >
                  {testimonials.map((item) => (
                    <article
                      className="mc-testimonial-card"
                      key={`${dupIndex}-${item.name}`}
                    >
                      <div className="mc-testimonial-avatar-wrap">
                        <img
                          src={item.avatar}
                          alt={item.name}
                          className="mc-testimonial-avatar"
                        />
                        <span
                          className="mc-testimonial-verified"
                          aria-hidden="true"
                        >
                          <span className="material-symbols-outlined">
                            verified
                          </span>
                        </span>
                      </div>

                      <div className="mc-testimonial-body">
                        <div className="mc-testimonial-stars" aria-hidden="true">
                          {[0, 1, 2, 3, 4].map((star) => (
                            <span
                              key={star}
                              className="material-symbols-outlined mc-star-icon"
                            >
                              star
                            </span>
                          ))}
                        </div>
                        <p className="mc-testimonial-quote">{item.quote}</p>
                        <strong className="mc-testimonial-author">
                          - {item.name}, {item.role}
                        </strong>
                      </div>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Built for Healthcare Teams */}
      <section className="mc-teams-section">
        <div className="mc-container">
          <div className="mc-section-header">
            <h2 className="mc-section-title">Built for Healthcare Teams</h2>
            <div className="mc-section-line" />
          </div>

          <div className="mc-teams-row">
            {trustHighlights.map((item) => (
              <div className="mc-team-item" key={item.label}>
                <span className="mc-team-icon" aria-hidden="true">
                  <span className="material-symbols-outlined">{item.icon}</span>
                </span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mc-cta-section">
        <div className="mc-container">
          <div className="mc-cta-banner">
            <h3 className="mc-cta-text">
              Ready to connect with the right healthcare professionals?
            </h3>
            <Link to="/HospRegForm" className="mc-btn-primary">
              Get Started
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
