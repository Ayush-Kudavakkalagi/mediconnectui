import { Link } from 'react-router-dom';
import doctorHeroImg from '../../../assets/doctor-hero.jpg';

const doctorCards = [
  {
    icon: 'groups',
    iconTone: 'teal',
    title: 'Everything You Need in One Place',
    description:
      'MediConnect makes it easy for doctors to manage appointments, connect with patients, and grow their practice — all from a simple, secure platform.',
    badge: 'Trusted by Healthcare Professionals',
    items: null,
  },
  {
    icon: 'calendar_month',
    iconTone: 'blue',
    title: 'Manage Appointments',
    description: 'View and manage your appointments with ease.',
    badge: null,
    items: ['Online consultations', 'Schedule patients', 'Real-time updates'],
  },
  {
    icon: 'favorite',
    iconTone: 'teal',
    title: 'Connect with Patients',
    description: 'Build stronger relationships with your patients.',
    badge: null,
    items: ['Patient history', 'Secure communication', 'Better follow-ups'],
  },
  {
    icon: 'verified_user',
    iconTone: 'blue',
    title: 'Safe & Secure',
    description: 'Your data and practice are always protected.',
    badge: null,
    items: ['HIPAA compliant', 'Data encryption', 'Privacy first'],
  },
];

const Doctor = () => {
  return (
    <main className="mc-doctor-page">
      {/* Hero Banner */}
      <section className="mc-doc-hero">
        <div className="mc-hosp-hero-bg-decor" aria-hidden="true">
          <span className="mc-hosp-plus mc-hosp-plus-1">+</span>
          <span className="mc-hosp-plus mc-hosp-plus-2">+</span>
          <span className="mc-hosp-plus mc-hosp-plus-3">+</span>
        </div>

        <div className="mc-container">
          <div className="mc-doc-hero-grid">
            <div className="mc-doc-hero-content">
              <span className="mc-hosp-badge">
                <span className="material-symbols-outlined">person</span>
                For Healthcare Professionals
              </span>

              <h1 className="mc-doc-hero-title">
                Join MediConnect
                <br />
                as a <span>Doctor</span>
              </h1>

              <p className="mc-doc-hero-subtitle">
                Manage your practice, connect with patients, and be a part of a
                healthier tomorrow.
              </p>

              <div className="mc-hosp-hero-actions">
                <Link to="/DocLogin" className="mc-btn-primary">
                  <span className="material-symbols-outlined">person</span>
                  Doc Sign In
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>

                <Link to="/DocRegForm" className="mc-btn-secondary">
                  <span className="material-symbols-outlined">person_add</span>
                  Doc Sign Up
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </div>
            </div>

            <div className="mc-doc-hero-visual">
              <div className="mc-doc-hero-img-frame">
                <img
                  src={doctorHeroImg}
                  alt="Senior doctor smiling at MediConnect"
                />
              </div>

              <div className="mc-doc-hero-aside" aria-hidden="true">
                <p className="mc-doc-tagline">
                  Better
                  <br />
                  Healthcare
                  <br />
                  Together
                </p>
                <div className="mc-hosp-floating-heart">
                  <svg viewBox="0 0 64 58" fill="none">
                    <path
                      d="M32 54.5C32 54.5 5 37.8 5 18.8C5 10.2 11.9 3.5 20.3 3.5C25.3 3.5 29.7 6 32 9.8C34.3 6 38.7 3.5 43.7 3.5C52.1 3.5 59 10.2 59 18.8C59 37.8 32 54.5 32 54.5Z"
                      fill="#1474e6"
                    />
                    <path
                      d="M11 27H21L24.5 20L29.5 35L34.5 17L38.5 29L42 25H53"
                      stroke="#ffffff"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Feature Cards Section */}
      <section className="mc-doc-cards-section">
        <div className="mc-container">
          <div className="mc-doc-cards-grid">
            {doctorCards.map((card) => (
              <article className="mc-doc-card" key={card.title}>
                <div
                  className={`mc-doc-card-icon ${
                    card.iconTone === 'teal' ? 'is-teal' : 'is-blue'
                  }`}
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined">{card.icon}</span>
                </div>

                <h2 className="mc-doc-card-title">{card.title}</h2>
                <p className="mc-doc-card-desc">{card.description}</p>

                {card.badge && (
                  <div className="mc-doc-trust-pill">
                    <span className="material-symbols-outlined">verified_user</span>
                    <span>{card.badge}</span>
                  </div>
                )}

                {card.items && (
                  <ul className="mc-doc-card-list">
                    {card.items.map((item) => (
                      <li key={item}>
                        <span className="material-symbols-outlined">check</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Partner CTA Banner */}
      <section className="mc-hosp-cta-section">
        <div className="mc-container">
          <div className="mc-hosp-cta-banner">
            <div className="mc-hosp-cta-left">
              <div className="mc-hosp-cta-icon" aria-hidden="true">
                <span className="material-symbols-outlined">handshake</span>
              </div>
              <div>
                <h2 className="mc-hosp-cta-title">Partner with MediConnect</h2>
                <p className="mc-hosp-cta-subtitle">
                  Join our network of trusted healthcare professionals and make
                  a bigger impact.
                </p>
              </div>
            </div>

            <Link to="/DocRegForm" className="mc-btn-primary mc-about-cta-btn">
              Become a Partner
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Doctor;
