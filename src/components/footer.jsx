import { useState } from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="mc-footer">
      <div className="mc-container mc-footer-main">
        <div className="mc-footer-grid">
          {/* Brand Column */}
          <div>
            <Link to="/" className="mc-footer-brand">
              <span className="material-symbols-outlined">stethoscope</span>
              <span>MediConnect</span>
            </Link>
            <p className="mc-footer-desc">
              Bridging the gap between hospitals and healthcare professionals.
            </p>
            <div className="mc-social-row">
              <a href="#facebook" className="mc-social-btn" aria-label="Facebook">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
                </svg>
              </a>
              <a href="#twitter" className="mc-social-btn" aria-label="Twitter">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23Z" />
                </svg>
              </a>
              <a href="#linkedin" className="mc-social-btn" aria-label="LinkedIn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" />
                </svg>
              </a>
              <a href="#youtube" className="mc-social-btn" aria-label="YouTube">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.26 5 12 5 12 5s-6.26 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.76 2 12 2 12s0 3.24.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.74 19 12 19 12 19s6.26 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.42-4.81ZM10 15V9l5.2 3-5.2 3Z" />
                </svg>
              </a>
              <a href="#instagram" className="mc-social-btn" aria-label="Instagram">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mc-footer-heading">Quick Links</h4>
            <ul className="mc-footer-list">
              <li><Link to="/" className="mc-footer-link">Home</Link></li>
              <li><Link to="/about" className="mc-footer-link">About Us</Link></li>
              <li><Link to="/contact" className="mc-footer-link">Contact Us</Link></li>
              <li><Link to="/HospLogin" className="mc-footer-link">Hospitals</Link></li>
              <li><Link to="/DocLogin" className="mc-footer-link">Doctors</Link></li>
            </ul>
          </div>

          {/* For Hospitals */}
          <div>
            <h4 className="mc-footer-heading">For Hospitals</h4>
            <ul className="mc-footer-list">
              <li><Link to="/HospLogin" className="mc-footer-link">Post a Job</Link></li>
              <li><Link to="/HospDashboard" className="mc-footer-link">Find Doctors</Link></li>
              <li><Link to="/about" className="mc-footer-link">Pricing</Link></li>
              <li><Link to="/contact" className="mc-footer-link">Support</Link></li>
              <li><Link to="/HospRegForm" className="mc-footer-link">Partner With Us</Link></li>
            </ul>
          </div>

          {/* For Doctors */}
          <div>
            <h4 className="mc-footer-heading">For Doctors</h4>
            <ul className="mc-footer-list">
              <li><Link to="/DocDashboard" className="mc-footer-link">Find Jobs</Link></li>
              <li><Link to="/DocRegForm" className="mc-footer-link">Create Profile</Link></li>
              <li><Link to="/about" className="mc-footer-link">Resources</Link></li>
              <li><Link to="/about" className="mc-footer-link">FAQ</Link></li>
              <li><Link to="/contact" className="mc-footer-link">Support</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="mc-footer-heading">Newsletter</h4>
            <p className="mc-newsletter-desc">
              Stay updated with the latest opportunities and news.
            </p>
            <form className="mc-newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                className="mc-newsletter-input"
                placeholder="Enter your email address"
                aria-label="Email address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                required
              />
              <button
                type="submit"
                className="mc-newsletter-btn"
                aria-label="Subscribe to newsletter"
              >
                <span className="material-symbols-outlined">send</span>
              </button>
            </form>
            {subscribed && (
              <p className="mc-newsletter-feedback">Thanks for subscribing!</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="mc-footer-bottom">
        <div className="mc-container mc-footer-bottom-inner">
          <span>&copy; {new Date().getFullYear()} MediConnect. All rights reserved.</span>
          <div className="mc-footer-legal">
            <Link to="/about">Privacy Policy</Link>
            <span>|</span>
            <Link to="/about">Terms of Service</Link>
            <span>|</span>
            <Link to="/contact">Help</Link>
          </div>
        </div>
      </div>

      {/* Bottom Blue Wave Accent */}
      <svg
        className="mc-footer-wave"
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,36 C280,10 520,58 840,28 C1120,2 1300,32 1440,18 L1440,60 L0,60 Z"
          fill="#d7e9fc"
        />
        <path
          d="M0,48 C340,24 620,62 960,36 C1200,18 1340,42 1440,30 L1440,60 L0,60 Z"
          fill="#9ac7f8"
          opacity="0.55"
        />
      </svg>
    </footer>
  );
};

export default Footer;
