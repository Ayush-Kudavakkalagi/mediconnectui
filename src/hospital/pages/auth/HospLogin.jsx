import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import hospitalHeroImg from '../../../assets/hospital-hero.jpg';
import { authenticateHospital } from '../../../shared/services/hospitalAuthService';

const loginHighlights = [
  {
    icon: 'bolt',
    title: 'Instant Vacancy Posting',
    desc: 'Publish urgent doctor shifts and connect with candidates in minutes.',
  },
  {
    icon: 'verified_user',
    title: 'Verified Physicians Only',
    desc: 'Every doctor on MediConnect is screened for credentials and experience.',
  },
  {
    icon: 'schedule',
    title: '24/7 Staffing Control',
    desc: 'Track acceptances, schedules, and hospital shifts from one dashboard.',
  },
];

const HospLogin = () => {
  const [error, setError] = useState({
    email: '',
    password: '',
  });

  const [data, setData] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setData({
      ...data,
      [e.target.name]: e.target.value,
    });
    if (error[e.target.name]) {
      setError({ ...error, [e.target.name]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let formErrors = {};
    const { email, password } = data;

    if (!email.trim()) formErrors.email = 'Hospital Email or ID is required';
    if (!password.trim()) formErrors.password = 'Password is required';

    if (Object.keys(formErrors).length > 0) {
      setError(formErrors);
      return;
    }

    setSubmitting(true);
    try {
      const authResult = await authenticateHospital(email, password);

      if (authResult) {
        if (!authResult.isDemo) {
          alert('Login successful!');
        }
        navigate('/HospDashboard');

        setData({
          email: '',
          password: '',
        });
        setError({});
      } else {
        setError({ email: '', password: 'Invalid email or password' });
      }
    } catch (err) {
      console.error('Error logging in:', err);
      alert(`Error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mc-auth-login-page">
      <div className="mc-container">
        <div className="mc-hosp-login-shell">
          {/* Left Dark Navy Showcase Panel */}
          <aside
            className="mc-hosp-login-aside"
            style={{ backgroundImage: `url(${hospitalHeroImg})` }}
          >
            <div className="mc-hosp-login-aside-overlay" />
            <div className="mc-hosp-login-aside-inner">
              <span className="mc-auth-aside-badge">
                <span className="material-symbols-outlined">local_hospital</span>
                Hospital Portal
              </span>

              <h1 className="mc-auth-aside-title">
                Manage Shifts &amp; Doctors Effortlessly
              </h1>
              <p className="mc-auth-aside-subtitle">
                Sign in to post urgent vacancies, review verified doctor
                profiles, and track shift confirmations in real time.
              </p>

              <div className="mc-auth-highlights">
                {loginHighlights.map((item) => (
                  <div className="mc-auth-highlight-item" key={item.title}>
                    <span className="mc-auth-highlight-icon" aria-hidden="true">
                      <span className="material-symbols-outlined">{item.icon}</span>
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Right White Login Form Panel */}
          <section className="mc-hosp-login-form-pane">
            <div className="mc-auth-top-bar">
              <Link to="/hospital" className="mc-auth-back-link">
                <span className="material-symbols-outlined">arrow_back</span>
                Back to Hospitals
              </Link>
              <span className="mc-auth-mode-chip">Sign In</span>
            </div>

            <div className="mc-auth-form-header">
              <div className="mc-auth-icon-badge" aria-hidden="true">
                <span className="material-symbols-outlined">apartment</span>
              </div>
              <h2>Hospital Sign In</h2>
              <p>Enter your registered hospital email and password to continue.</p>
            </div>

            <form className="mc-auth-form" onSubmit={handleSubmit} noValidate>
              <div className="mc-auth-field">
                <label htmlFor="email">Hospital Email</label>
                <div className="mc-input-group">
                  <span className="material-symbols-outlined mc-input-icon">
                    mail
                  </span>
                  <input
                    type="email"
                    className="mc-input-field"
                    id="email"
                    name="email"
                    placeholder="hospital@example.com"
                    value={data.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                {error.email && <p className="mc-field-error">{error.email}</p>}
              </div>

              <div className="mc-auth-field">
                <label htmlFor="password">Password</label>
                <div className="mc-input-group">
                  <span className="material-symbols-outlined mc-input-icon">
                    lock
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="mc-input-field mc-input-with-toggle"
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={data.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="mc-password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    <span className="material-symbols-outlined">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {error.password && (
                  <p className="mc-field-error">{error.password}</p>
                )}
              </div>

              <button
                type="submit"
                className="mc-btn-primary mc-auth-submit-btn"
                disabled={submitting}
              >
                <span className="material-symbols-outlined">login</span>
                {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </form>

            <div className="mc-auth-footer-note">
              <span>Don&apos;t have a hospital account?</span>{' '}
              <Link to="/HospRegForm">Create an account</Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default HospLogin;
