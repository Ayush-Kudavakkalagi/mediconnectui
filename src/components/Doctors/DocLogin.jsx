import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import doctorsTeamBg from '../../assets/doctors-team-bg.jpg';

const docLoginHighlights = [
  {
    icon: 'calendar_month',
    title: 'Flexible Shift Selection',
    desc: 'Browse open hospital shifts and choose dates that match your schedule.',
  },
  {
    icon: 'local_hospital',
    title: 'Verified Partner Hospitals',
    desc: 'Connect directly with accredited multi-specialty healthcare centers.',
  },
  {
    icon: 'verified_user',
    title: 'Secure Physician Portal',
    desc: 'Manage acceptances and hospital details safely from one dashboard.',
  },
];

const DocLogin = () => {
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

    if (!email) formErrors.email = 'Email is required';
    if (!password) formErrors.password = 'Password is required';

    if (Object.keys(formErrors).length > 0) {
      setError(formErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('http://localhost:5555/DocReg', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch doctors data');
      }

      const result = await response.json();

      const doctor = result.data.find(
        (item) => item.email === email && item.password === password
      );

      if (doctor) {
        const token = result.token;
        localStorage.setItem('userToken', token);

        const doctorDetails = {
          name: doctor.name,
          email: doctor.email,
          number: doctor.number,
        };
        localStorage.setItem('doctorDetails', JSON.stringify(doctorDetails));

        alert('Login successful!');
        navigate('/DocDashboard');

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
    <main className="mc-doc-login-page">
      {/* Blurred Doctors Background Layer */}
      <div
        className="mc-doc-bg-blur"
        style={{ backgroundImage: `url(${doctorsTeamBg})` }}
        aria-hidden="true"
      />
      <div className="mc-doc-bg-scrim" aria-hidden="true" />

      <div className="mc-container mc-doc-auth-container">
        <div className="mc-doc-login-shell">
          {/* Left Frosted Glass Panel */}
          <aside className="mc-doc-login-aside">
            <span className="mc-auth-aside-badge">
              <span className="material-symbols-outlined">stethoscope</span>
              Doctor Portal
            </span>

            <h1 className="mc-auth-aside-title">Welcome Back, Doctor</h1>
            <p className="mc-auth-aside-subtitle">
              Sign in to explore live hospital shift openings, manage
              appointments, and grow your clinical practice.
            </p>

            <div className="mc-auth-highlights">
              {docLoginHighlights.map((item) => (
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
          </aside>

          {/* Right Form Panel */}
          <section className="mc-doc-login-form-pane">
            <div className="mc-auth-top-bar">
              <Link to="/doctor" className="mc-auth-back-link">
                <span className="material-symbols-outlined">arrow_back</span>
                Back to Doctor
              </Link>
              <span className="mc-auth-mode-chip">Doc Sign In</span>
            </div>

            <div className="mc-auth-form-header">
              <div className="mc-auth-icon-badge" aria-hidden="true">
                <span className="material-symbols-outlined">stethoscope</span>
              </div>
              <h2>Doctor Sign In</h2>
              <p>Access your physician dashboard with your registered email.</p>
            </div>

            <form className="mc-auth-form" onSubmit={handleSubmit} noValidate>
              <div className="mc-auth-field">
                <label htmlFor="email">Email Address</label>
                <div className="mc-input-group">
                  <span className="material-symbols-outlined mc-input-icon">
                    mail
                  </span>
                  <input
                    type="email"
                    className="mc-input-field"
                    id="email"
                    name="email"
                    placeholder="doctor@example.com"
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
              <span>Don&apos;t have a doctor account?</span>{' '}
              <Link to="/DocRegForm">Create an account</Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default DocLogin;
