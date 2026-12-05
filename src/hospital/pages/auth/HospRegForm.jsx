import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import hospitalCard1 from '../../../assets/hospital-card-1.jpg';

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

const HospRegForm = () => {
  const navigate = useNavigate();
  const [error, setError] = useState({
    name: '',
    number: '',
    email: '',
    city: '',
    address: '',
    password: '',
    repassword: '',
  });

  const [data, setData] = useState({
    name: '',
    number: '',
    email: '',
    city: '',
    address: '',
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
    const { name, number, email, city, address, password, repassword } = data;

    if (!name) formErrors.name = 'Name is required';
    if (!number) formErrors.number = 'Number is required';
    if (!email) formErrors.email = 'Email is required';
    if (!city) formErrors.city = 'City is required';
    if (!address) formErrors.address = 'Address is required';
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
      const response = await fetch('http://localhost:5555/HospRegForm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          number,
          email,
          city,
          address,
          password,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Hospital Registered:', result);
        alert('Hospital registered successfully!');

        setData({
          name: '',
          number: '',
          email: '',
          city: '',
          address: '',
          password: '',
          repassword: '',
        });
        setError({});

        navigate('/HospLogin');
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
    <main className="mc-reg-page">
      <div className="mc-container">
        <div className="mc-reg-wrapper">
          {/* Top Bright Onboarding Banner Card */}
          <div className="mc-reg-card">
            <div className="mc-reg-banner">
              <div className="mc-reg-banner-left">
                <Link to="/hospital" className="mc-auth-back-link">
                  <span className="material-symbols-outlined">arrow_back</span>
                  Back to Hospitals
                </Link>
                <span className="mc-about-badge">Partner Onboarding</span>
                <h1 className="mc-reg-title">
                  Register Your <span>Hospital</span>
                </h1>
                <p className="mc-reg-subtitle">
                  Create your MediConnect hospital profile to publish doctor
                  vacancies and manage medical staffing effortlessly.
                </p>

                <div className="mc-reg-step-pills">
                  <span>
                    <span className="material-symbols-outlined">check_circle</span>
                    Zero Paperwork
                  </span>
                  <span>
                    <span className="material-symbols-outlined">check_circle</span>
                    Verified Doctors
                  </span>
                  <span>
                    <span className="material-symbols-outlined">check_circle</span>
                    Fast Setup
                  </span>
                </div>
              </div>

              <div className="mc-reg-banner-thumb">
                <img
                  src={hospitalCard1}
                  alt="Partner hospital campus"
                />
              </div>
            </div>

            <form className="mc-reg-form" onSubmit={handleSubmit} noValidate>
              {/* Group 1: Facility Information */}
              <div className="mc-reg-section-label">
                <span className="mc-reg-step-dot">1</span>
                <span>Facility Information</span>
              </div>

              <div className="mc-reg-grid-2">
                <div className="mc-auth-field">
                  <label htmlFor="name">Hospital Name *</label>
                  <div className="mc-input-group">
                    <span className="material-symbols-outlined mc-input-icon">
                      local_hospital
                    </span>
                    <input
                      type="text"
                      className="mc-input-field"
                      id="name"
                      name="name"
                      placeholder="e.g. City Care Hospital"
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
                  {error.number && (
                    <p className="mc-field-error">{error.number}</p>
                  )}
                </div>
              </div>

              <div className="mc-reg-grid-2">
                <div className="mc-auth-field">
                  <label htmlFor="email">Official Email *</label>
                  <div className="mc-input-group">
                    <span className="material-symbols-outlined mc-input-icon">
                      mail
                    </span>
                    <input
                      type="email"
                      className="mc-input-field"
                      id="email"
                      name="email"
                      placeholder="admin@hospital.com"
                      value={data.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  {error.email && (
                    <p className="mc-field-error">{error.email}</p>
                  )}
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

              {/* Group 2: Address */}
              <div className="mc-reg-section-label">
                <span className="mc-reg-step-dot">2</span>
                <span>Hospital Address</span>
              </div>

              <div className="mc-auth-field">
                <label htmlFor="address">Full Street Address *</label>
                <div className="mc-input-group mc-input-group-textarea">
                  <span className="material-symbols-outlined mc-input-icon">
                    location_on
                  </span>
                  <textarea
                    className="mc-input-field mc-reg-textarea"
                    id="address"
                    name="address"
                    placeholder="Enter street address, landmark, and PIN code"
                    value={data.address}
                    onChange={handleChange}
                    required
                    rows="3"
                  />
                </div>
                {error.address && (
                  <p className="mc-field-error">{error.address}</p>
                )}
              </div>

              {/* Group 3: Account Security */}
              <div className="mc-reg-section-label">
                <span className="mc-reg-step-dot">3</span>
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
                        showRepassword ? 'Hide confirm password' : 'Show confirm password'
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
                    ? 'Registering Hospital...'
                    : 'Complete Hospital Registration'}
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>

                <p className="mc-auth-footer-note">
                  Already have an account?{' '}
                  <Link to="/HospLogin">Sign In here</Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
};

export default HospRegForm;
