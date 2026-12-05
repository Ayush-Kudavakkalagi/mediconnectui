import { useState } from 'react';
import { Link } from 'react-router-dom';
import contactHeroDoctor from '../assets/contact-hero-doctor.jpg';

const contactCards = [
  {
    icon: 'call',
    title: 'Call Us',
    primary: '+91 98765 43210',
    secondary: 'Mon – Fri, 9:00 AM – 6:00 PM',
    href: 'tel:+919876543210',
  },
  {
    icon: 'mail',
    title: 'Email Us',
    primary: 'info@mediconnect.com',
    secondary: 'We reply within 24 hours',
    href: 'mailto:info@mediconnect.com',
  },
  {
    icon: 'location_on',
    title: 'Our Office',
    primary: '123 Healthcare Park,',
    secondary: 'Bengaluru, KA – 560001',
    href: 'https://www.google.com/maps/search/?api=1&query=123+Healthcare+Park+Bengaluru+560001',
  },
];

export default function ContactUs() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (submitted) setSubmitted(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.message.trim()
    ) {
      return;
    }
    setSubmitted(true);
    setFormData({ fullName: '', email: '', phone: '', message: '' });
  };

  return (
    <main className="mc-contact">
      {/* Contact Hero Section */}
      <section className="mc-contact-hero">
        <div className="mc-container">
          <div className="mc-contact-hero-grid">
            <div className="mc-contact-hero-content">
              <span className="mc-about-badge">Get in Touch</span>
              <h1 className="mc-contact-hero-title">
                Contact <span>Us</span>
              </h1>
              <p className="mc-contact-hero-subtitle">
                We&apos;re here to help! Reach out to us for any questions,
                support, or partnership opportunities.
              </p>
              <div className="mc-contact-hero-line" />
            </div>

            <div className="mc-contact-hero-visual">
              <div className="mc-contact-hero-ring" aria-hidden="true" />
              <div className="mc-contact-hero-img-frame">
                <img
                  src={contactHeroDoctor}
                  alt="Senior healthcare specialist at MediConnect"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="mc-contact-cards-section">
        <div className="mc-container">
          <div className="mc-contact-cards-grid">
            {contactCards.map((card) => (
              <a
                key={card.title}
                href={card.href}
                target={card.href.startsWith('http') ? '_blank' : undefined}
                rel={card.href.startsWith('http') ? 'noreferrer' : undefined}
                className="mc-contact-info-card"
              >
                <span className="mc-contact-info-icon" aria-hidden="true">
                  <span className="material-symbols-outlined">{card.icon}</span>
                </span>
                <div className="mc-contact-info-body">
                  <h2 className="mc-contact-info-title">{card.title}</h2>
                  <p className="mc-contact-info-primary">{card.primary}</p>
                  <p className="mc-contact-info-secondary">{card.secondary}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Form & Map Two-Column Section */}
      <section className="mc-contact-main-section">
        <div className="mc-container">
          <div className="mc-contact-main-grid">
            {/* Send Us a Message Card */}
            <div className="mc-contact-panel">
              <h2 className="mc-contact-panel-title">Send Us a Message</h2>
              <div className="mc-contact-panel-line" />
              <p className="mc-contact-panel-subtitle">
                Fill out the form below and we&apos;ll get back to you shortly.
              </p>

              <form className="mc-contact-form" onSubmit={handleSubmit}>
                <div className="mc-contact-form-row">
                  <div className="mc-input-group">
                    <span className="material-symbols-outlined mc-input-icon">
                      person
                    </span>
                    <input
                      type="text"
                      name="fullName"
                      className="mc-input-field"
                      placeholder="Full Name *"
                      aria-label="Full Name"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mc-input-group">
                    <span className="material-symbols-outlined mc-input-icon">
                      mail
                    </span>
                    <input
                      type="email"
                      name="email"
                      className="mc-input-field"
                      placeholder="Email Address *"
                      aria-label="Email Address"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mc-input-group">
                  <span className="material-symbols-outlined mc-input-icon">
                    call
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    className="mc-input-field"
                    placeholder="Phone Number *"
                    aria-label="Phone Number"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mc-input-group mc-input-group-textarea">
                  <span className="material-symbols-outlined mc-input-icon">
                    chat_bubble
                  </span>
                  <textarea
                    name="message"
                    rows="5"
                    className="mc-input-field mc-textarea-field"
                    placeholder="Your Message *"
                    aria-label="Your Message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mc-contact-form-actions">
                  <button type="submit" className="mc-btn-primary mc-contact-submit">
                    <span className="material-symbols-outlined">send</span>
                    Send Message
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </button>
                  {submitted && (
                    <span className="mc-contact-success">
                      <span className="material-symbols-outlined">check_circle</span>
                      Message sent! We&apos;ll get back to you shortly.
                    </span>
                  )}
                </div>
              </form>
            </div>

            {/* Find Us on Map Card */}
            <div className="mc-contact-panel mc-contact-map-panel">
              <h2 className="mc-contact-panel-title">Find Us on Map</h2>
              <div className="mc-contact-panel-line" />
              <p className="mc-contact-panel-subtitle">
                Visit our office for more information or a face-to-face discussion.
              </p>

              <a
                href="https://www.google.com/maps/search/?api=1&query=123+Healthcare+Park+Bengaluru+560001"
                target="_blank"
                rel="noreferrer"
                className="mc-btn-outline"
              >
                <span className="material-symbols-outlined">location_on</span>
                Get Directions
                <span className="material-symbols-outlined">arrow_forward</span>
              </a>

              <div className="mc-map-frame-wrap">
                <iframe
                  title="MediConnect Bengaluru Office Map"
                  src="https://www.google.com/maps?q=Bengaluru,Karnataka+560001&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <div className="mc-map-badge">
                  <span className="material-symbols-outlined">location_on</span>
                  MediConnect
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mc-about-cta-section">
        <div className="mc-container">
          <div className="mc-contact-cta-banner">
            <div className="mc-contact-cta-left">
              <div className="mc-contact-cta-heart" aria-hidden="true">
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
              <div>
                <h2 className="mc-about-cta-title">
                  Together for a <span>Healthier</span> Tomorrow
                </h2>
                <p className="mc-about-cta-subtitle">
                  Let&apos;s build a stronger healthcare community together.
                </p>
              </div>
            </div>

            <Link to="/HospRegForm" className="mc-btn-primary mc-about-cta-btn">
              Get Started
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>

            <svg
              className="mc-contact-cta-ecg"
              viewBox="0 0 420 110"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M0 64h140l18-26 16 48 22-72 20 60 15-22h189"
                stroke="#9ac6f7"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </section>
    </main>
  );
}
