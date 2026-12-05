import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import doctorsTeamBg from '../../../assets/doctors-team-bg.jpg';

const cities = [
  'Delhi',
  'Mumbai',
  'Bengaluru',
  'Chennai',
  'Kolkata',
  'Hyderabad',
  'Pune',
  'Ahmedabad',
  'Jaipur',
  'Lucknow',
  'Chandigarh',
];

const DocRegForm = () => {
  const navigate = useNavigate();
  const [error, setError] = useState({
    name: '',
    number: '',
    email: '',
    city: '',
    password: '',
    repassword: '',
  });

  const [data, setData] = useState({
    name: '',
    number: '',
    email: '',
    city: '',
    password: '',
    repassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showRepassword, setShowRepassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
    const { name, number, email, city, password, repassword } = data;

    if (!name) formErrors.name = 'Name is required';
    if (!number) formErrors.number = 'Number is required';
    if (!email) formErrors.email = 'Email is required';
    if (!city) formErrors.city = 'City is required';
    if (!password) formErrors.password = 'Password is required';
    if (!repassword) formErrors.repassword = 'Confirm password is required';
    if (password && repassword && password !== repassword) {
      formErrors.repassword = 'Password and confirm password must match';
    }

    if (Object.keys(formErrors).length > 0) {
      setError(formErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('http://localhost:5555/DocReg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          number,
          email,
          city,
          password,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Doctor Registered:', result);
        alert('Doctor registered successfully!');

        setData({
          name: '',
          number: '',
          email: '',
          city: '',
          password: '',
          repassword: '',
        });
        setError({});

        navigate('/DocLogin');
      } else {
        const errorData = await response.json();
        console.error('Error:', errorData.message);
        alert('Error: ' + errorData.message);
      }
    } catch (err) {
      console.error('Error submitting the form:', err);
      alert(`Error: ${err.message || 'An unknown error occurred.'}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mc-doc-reg-page">
      {/* Bright Blurred Doctors Backdrop */}
      <div
        className="mc-doc-bg-blur mc-doc-bg-blur-light"
        style={{ backgroundImage: `url(${doctorsTeamBg})` }}
        aria-hidden="true"
      />
      <div className="mc-doc-bg-frost" aria-hidden="true" />

      <div className="mc-container mc-doc-auth-container">
        <div className="mc-doc-reg-card">
          {/* Header Section */}
          <div className="mc-doc-reg-header">
            <div className="mc-doc-reg-top-row">
              <Link to="/doctor" className="mc-auth-back-link">
                <span className="material-symbols-outlined">arrow_back</span>
                Back to Doctor
              </Link>
              <span className="mc-about-badge">Doctor Registration</span>
            </div>

            <div className="mc-doc-reg-title-row">
              <div className="mc-doc-reg-avatar" aria-hidden="true">
                <span className="material-symbols-outlined">stethoscope</span>
              </div>
              <div>
                <h1 className="mc-doc-reg-title">
                  Create Your <span>Doctor Account</span>
                </h1>
                <p className="mc-doc-reg-subtitle">
                  Join MediConnect to discover verified hospital shifts and
                  flexible medical opportunities.
                </p>
              </div>
            </div>

            <div className="mc-reg-step-pills">
              <span>
                <span className="material-symbols-outlined">verified_user</span>
                Verified Hospitals
              </span>
              <span>
                <span className="material-symbols-outlined">bolt</span>
                Instant Shift Applications
              </span>
              <span>
                <span className="material-symbols-outlined">schedule</span>
                Flexible Schedule
              </span>
            </div>
          </div>

          {/* Form Body */}
          <form className="mc-reg-form" onSubmit={handleSubmit} noValidate>
            <div className="mc-reg-section-label">
              <span className="mc-reg-step-dot">1</span>
              <span>Personal &amp; Contact Information</span>
            </div>

            <div className="mc-reg-grid-2">
              <div className="mc-auth-field">
                <label htmlFor="name">Full Name *</label>
                <div className="mc-input-group">
                  <span className="material-symbols-outlined mc-input-icon">
                    person
                  </span>
                  <input
                    type="text"
                    className="mc-input-field"
                    id="name"
                    name="name"
                    placeholder="Dr. Full Name"
                    value={data.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                {error.name && <p className="mc-field-error">{error.name}</p>}
              </div>

              <div className="mc-auth-field">
                <label htmlFor="number">Contact Number *</label>
                <div className="mc-input-group">
                  <span className="material-symbols-outlined mc-input-icon">
                    call
                  </span>
                  <input
                    type="number"
                    className="mc-input-field"
                    id="number"
                    name="number"
                    placeholder="e.g. 9876543210"
                    value={data.number}
                    onChange={handleChange}
                    required
                  />
                </div>
                {error.number && <p className="mc-field-error">{error.number}</p>}
              </div>
            </div>

            <div className="mc-reg-grid-2">
              <div className="mc-auth-field">
                <label htmlFor="email">Email Address *</label>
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
                <label htmlFor="city">City *</label>
                <div className="mc-input-group">
                  <span className="material-symbols-outlined mc-input-icon">
                    location_city
                  </span>
                  <select
                    className="mc-input-field"
                    id="city"
                    name="city"
                    value={data.city}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select your city</option>
                    {cities.map((cityName) => (
                      <option key={cityName} value={cityName}>
                        {cityName}
                      </option>
                    ))}
                  </select>
                </div>
                {error.city && <p className="mc-field-error">{error.city}</p>}
              </div>
            </div>

            <div className="mc-reg-section-label">
              <span className="mc-reg-step-dot">2</span>
              <span>Account Security</span>
            </div>

            <div className="mc-reg-grid-2">
              <div className="mc-auth-field">
                <label htmlFor="password">Create Password *</label>
                <div className="mc-input-group">
                  <span className="material-symbols-outlined mc-input-icon">
                    lock
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="mc-input-field mc-input-with-toggle"
                    id="password"
                    name="password"
                    placeholder="Create a strong password"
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

              <div className="mc-auth-field">
                <label htmlFor="repassword">Confirm Password *</label>
                <div className="mc-input-group">
                  <span className="material-symbols-outlined mc-input-icon">
                    verified_user
                  </span>
                  <input
                    type={showRepassword ? 'text' : 'password'}
                    className="mc-input-field mc-input-with-toggle"
                    id="repassword"
                    name="repassword"
                    placeholder="Re-enter your password"
                    value={data.repassword}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="mc-password-toggle"
                    aria-label={
                      showRepassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    onClick={() => setShowRepassword((prev) => !prev)}
                  >
                    <span className="material-symbols-outlined">
                      {showRepassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {error.repassword && (
                  <p className="mc-field-error">{error.repassword}</p>
                )}
              </div>
            </div>

            <div className="mc-reg-submit-row">
              <button
                type="submit"
                className="mc-btn-primary mc-reg-submit-btn"
                disabled={submitting}
              >
                <span className="material-symbols-outlined">person_add</span>
                {submitting
                  ? 'Creating Account...'
                  : 'Create Doctor Account'}
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>

              <p className="mc-auth-footer-note">
                Already have an account?{' '}
                <Link to="/DocLogin">Sign In here</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
};

export default DocRegForm;
