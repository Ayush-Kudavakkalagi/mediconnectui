import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import hospitalHeroImg from '../../../assets/hospital-hero.jpg';
import hospitalCard1 from '../../../assets/hospital-card-1.jpg';
import hospitalCard2 from '../../../assets/hospital-card-2.jpg';
import hospitalCard3 from '../../../assets/hospital-card-3.jpg';

const hospitalsData = [
  {
    id: 'apollo',
    name: 'Apollo Hospitals',
    shortCode: 'Apollo',
    badgeBg: '#e6f4f7',
    badgeColor: '#007c9d',
    location: 'Bengaluru, Karnataka',
    specialty: 'Multi-Specialty',
    rating: '4.8',
    reviews: '4.5k+',
    image: hospitalCard1,
    imagePosition: 'center center',
    beds: '550+ Beds',
    departments: ['Cardiology', 'Neurology', 'Orthopedics', 'Critical Care'],
    description:
      'Leading quaternary care hospital in Bengaluru with 24/7 emergency trauma, cardiac sciences, and robotic surgery units.',
  },
  {
    id: 'manipal',
    name: 'Manipal Hospitals',
    shortCode: 'M',
    badgeBg: '#fff0eb',
    badgeColor: '#e65100',
    location: 'Bengaluru, Karnataka',
    specialty: 'Multi-Specialty',
    rating: '4.7',
    reviews: '3.8k+',
    image: hospitalCard2,
    imagePosition: 'center center',
    beds: '600+ Beds',
    departments: ['Oncology', 'Pediatrics', 'Cardiology', 'Nephrology'],
    description:
      'NABH-accredited multi-specialty institution known for specialized inpatient care and rapid specialist shift coordination.',
  },
  {
    id: 'fortis',
    name: 'Fortis Hospitals',
    shortCode: 'Fortis',
    badgeBg: '#eaf7f1',
    badgeColor: '#0c7a4b',
    location: 'New Delhi, Delhi',
    specialty: 'Multi-Specialty',
    rating: '4.6',
    reviews: '3.2k+',
    image: hospitalCard3,
    imagePosition: 'center center',
    beds: '480+ Beds',
    departments: ['Orthopedics', 'Neurosurgery', 'Emergency', 'Internal Medicine'],
    description:
      'Premier healthcare center in New Delhi offering advanced tertiary treatments and flexible physician shift opportunities.',
  },
  {
    id: 'max',
    name: 'Max Healthcare',
    shortCode: 'MAX',
    badgeBg: '#eaf1fc',
    badgeColor: '#0b4da2',
    location: 'New Delhi, Delhi',
    specialty: 'Multi-Specialty',
    rating: '4.7',
    reviews: '3.1k+',
    image: hospitalHeroImg,
    imagePosition: 'left center',
    beds: '500+ Beds',
    departments: ['Cardiology', 'Oncology', 'Pulmonology', 'Anesthesiology'],
    description:
      'Integrated healthcare network in New Delhi delivering comprehensive surgical and critical care with verified specialist teams.',
  },
];

const locationsList = ['Bengaluru, Karnataka', 'New Delhi, Delhi'];
const specialtiesList = [
  'Multi-Specialty',
  'Cardiology',
  'Orthopedics',
  'Neurology',
  'Oncology',
];

const Hospital = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [activeHospital, setActiveHospital] = useState(null);

  const filteredHospitals = useMemo(() => {
    return hospitalsData.filter((hospital) => {
      const matchesName = hospital.name
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());
      const matchesLocation =
        !selectedLocation || hospital.location === selectedLocation;
      const matchesSpecialty =
        !selectedSpecialty ||
        hospital.specialty === selectedSpecialty ||
        hospital.departments.includes(selectedSpecialty);
      return matchesName && matchesLocation && matchesSpecialty;
    });
  }, [searchTerm, selectedLocation, selectedSpecialty]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedLocation('');
    setSelectedSpecialty('');
  };

  return (
    <main className="mc-hospital-page">
      {/* Hero Banner */}
      <section className="mc-hosp-hero">
        <div className="mc-hosp-hero-bg-decor" aria-hidden="true">
          <span className="mc-hosp-plus mc-hosp-plus-1">+</span>
          <span className="mc-hosp-plus mc-hosp-plus-2">+</span>
          <span className="mc-hosp-plus mc-hosp-plus-3">+</span>
        </div>

        <div className="mc-container">
          <div className="mc-hosp-hero-grid">
            <div className="mc-hosp-hero-content">
              <span className="mc-hosp-badge">
                <span className="material-symbols-outlined">local_hospital</span>
                Our Partner Hospitals
              </span>

              <h1 className="mc-hosp-hero-title">
                Trusted Hospitals
                <br />
                on{' '}
                <span className="mc-hosp-underline-word">
                  MediConnect
                  <svg
                    viewBox="0 0 260 18"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 12C76 4 176 4 256 11"
                      stroke="#1474e6"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mc-hosp-hero-subtitle">
                Find and connect with leading hospitals across the country.
              </p>

              <div className="mc-hosp-hero-actions">
                <Link to="/HospLogin" className="mc-btn-primary">
                  <span className="material-symbols-outlined">apartment</span>
                  Hospital Sign In
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>

                <Link to="/HospRegForm" className="mc-btn-secondary">
                  <span className="material-symbols-outlined">person_add</span>
                  Hospital Signup
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </div>
            </div>

            <div className="mc-hosp-hero-visual">
              <div className="mc-hosp-swoosh-accent" aria-hidden="true">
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
                <p className="mc-hosp-tagline">
                  Better Care,
                  <br />A Healthier Tomorrow
                </p>
              </div>

              <div className="mc-hosp-hero-img-frame">
                <img
                  src={hospitalHeroImg}
                  alt="Modern partner hospital building"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="mc-hosp-search-section">
        <div className="mc-container">
          <form className="mc-hosp-search-bar" onSubmit={handleSearchSubmit}>
            <div className="mc-hosp-search-field">
              <span className="material-symbols-outlined">search</span>
              <input
                type="text"
                placeholder="Search hospital name..."
                aria-label="Search hospital name"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="mc-hosp-search-divider" />

            <div className="mc-hosp-search-field">
              <span className="material-symbols-outlined mc-icon-blue">
                location_on
              </span>
              <select
                aria-label="Select Location"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                <option value="">Select Location</option>
                {locationsList.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="mc-hosp-search-divider" />

            <div className="mc-hosp-search-field">
              <span className="material-symbols-outlined mc-icon-blue">
                stethoscope
              </span>
              <select
                aria-label="Select Specialty"
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
              >
                <option value="">Select Specialty</option>
                {specialtiesList.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="mc-btn-primary mc-hosp-search-btn">
              <span className="material-symbols-outlined">search</span>
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Hospitals Grid */}
      <section className="mc-hosp-list-section">
        <div className="mc-container">
          {filteredHospitals.length > 0 ? (
            <div className="mc-hosp-cards-grid">
              {filteredHospitals.map((hospital) => (
                <article className="mc-hosp-card" key={hospital.id}>
                  <div className="mc-hosp-card-media">
                    <img
                      src={hospital.image}
                      alt={hospital.name}
                      style={{ objectPosition: hospital.imagePosition }}
                    />
                    <span className="mc-hosp-verified-badge">
                      <span className="material-symbols-outlined">check</span>
                      Verified
                    </span>
                  </div>

                  <div className="mc-hosp-card-body">
                    <div className="mc-hosp-card-head">
                      <div
                        className="mc-hosp-logo-mark"
                        style={{
                          backgroundColor: hospital.badgeBg,
                          color: hospital.badgeColor,
                        }}
                      >
                        {hospital.shortCode}
                      </div>
                      <div>
                        <h2 className="mc-hosp-card-title">{hospital.name}</h2>
                        <p className="mc-hosp-card-location">{hospital.location}</p>
                      </div>
                    </div>

                    <div className="mc-hosp-card-meta">
                      <span className="mc-hosp-meta-item">
                        <span className="material-symbols-outlined">apartment</span>
                        {hospital.specialty}
                      </span>
                      <span className="mc-hosp-meta-sep">|</span>
                      <span className="mc-hosp-meta-rating">
                        <span className="material-symbols-outlined mc-star-icon">
                          star
                        </span>
                        <strong>{hospital.rating}</strong> ({hospital.reviews})
                      </span>
                    </div>

                    <button
                      type="button"
                      className="mc-hosp-details-btn"
                      onClick={() => setActiveHospital(hospital)}
                    >
                      View Details
                      <span className="material-symbols-outlined">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mc-hosp-empty">
              <span className="material-symbols-outlined">search_off</span>
              <h3>No matching hospitals found</h3>
              <p>Try clearing your search filters to view all partner hospitals.</p>
              <button
                type="button"
                className="mc-btn-primary"
                onClick={resetFilters}
              >
                Reset Filters
              </button>
            </div>
          )}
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
                  Join our network of trusted hospitals and find the best
                  medical professionals.
                </p>
              </div>
            </div>

            <Link to="/HospRegForm" className="mc-btn-primary mc-about-cta-btn">
              <span className="material-symbols-outlined">groups</span>
              Become a Partner
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Hospital Details Modal */}
      {activeHospital && (
        <div
          className="mc-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeHospital.name} details`}
          onClick={() => setActiveHospital(null)}
        >
          <div
            className="mc-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="mc-modal-close"
              aria-label="Close hospital details"
              onClick={() => setActiveHospital(null)}
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            <div className="mc-modal-header">
              <div
                className="mc-hosp-logo-mark"
                style={{
                  backgroundColor: activeHospital.badgeBg,
                  color: activeHospital.badgeColor,
                }}
              >
                {activeHospital.shortCode}
              </div>
              <div>
                <h3>{activeHospital.name}</h3>
                <p>{activeHospital.location} · {activeHospital.beds}</p>
              </div>
            </div>

            <p className="mc-modal-desc">{activeHospital.description}</p>

            <div className="mc-modal-tags">
              {activeHospital.departments.map((dept) => (
                <span key={dept} className="mc-modal-tag">
                  {dept}
                </span>
              ))}
            </div>

            <div className="mc-modal-actions">
              <Link to="/DocLogin" className="mc-btn-primary">
                Apply as Doctor
                <span className="material-symbols-outlined">arrow_forward</span>
              </Link>
              <Link to="/HospLogin" className="mc-btn-secondary">
                Hospital Portal
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Hospital;
