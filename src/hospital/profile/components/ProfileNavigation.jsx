/* eslint-disable react/prop-types */
import { useRef } from 'react';
import { GlassCard } from '../../../shared/components/ui-elements';

const PROFILE_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'basic', label: 'Basic Information', icon: 'apartment' },
  { id: 'contact', label: 'Contact Information', icon: 'call' },
  { id: 'location', label: 'Location & Branches', icon: 'location_on' },
  { id: 'departments', label: 'Departments & Specialties', icon: 'medical_services' },
  { id: 'facilities', label: 'Facilities & Services', icon: 'local_pharmacy' },
  { id: 'administration', label: 'Hospital Administration', icon: 'admin_panel_settings' },
  { id: 'documents', label: 'Documents & Certifications', icon: 'verified_user' },
];

const ProfileNavigation = ({ activeSection, onSelectSection }) => {
  const scrollerRef = useRef(null);

  const scrollTabs = (direction) => {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({
      left: direction * 220,
      behavior: 'smooth',
    });
  };

  return (
    <GlassCard className="hp-prof-nav-bar">
      <button
        type="button"
        className="hp-prof-nav-arrow"
        aria-label="Scroll sections left"
        onClick={() => scrollTabs(-1)}
      >
        <span className="material-symbols-outlined">chevron_left</span>
      </button>

      <div className="hp-prof-nav-scroll" ref={scrollerRef} role="tablist">
        {PROFILE_SECTIONS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeSection === tab.id}
            className={`hp-prof-nav-tab ${
              activeSection === tab.id ? 'is-active' : ''
            }`}
            onClick={() => onSelectSection(tab.id)}
          >
            <span className="material-symbols-outlined">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="hp-prof-nav-arrow"
        aria-label="Scroll sections right"
        onClick={() => scrollTabs(1)}
      >
        <span className="material-symbols-outlined">chevron_right</span>
      </button>
    </GlassCard>
  );
};

export default ProfileNavigation;
