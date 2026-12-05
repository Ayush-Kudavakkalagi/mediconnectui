/* eslint-disable react/prop-types */
import { InfoCard } from '../../../shared/components/cards';

const HospitalFacilities = ({ data, onChange }) => {
  const facilities = data.facilities || [];
  const enabledCount = facilities.filter((f) => f.enabled).length;

  const toggleFacility = (id) => {
    onChange({
      facilities: facilities.map((fac) =>
        fac.id === id ? { ...fac, enabled: !fac.enabled } : fac
      ),
    });
  };

  return (
    <InfoCard
      title={`Facilities & Services (${enabledCount}/${facilities.length} Enabled)`}
      icon="local_pharmacy"
    >
      <p className="hp-prof-section-note">
        Enable only the clinical, diagnostic, and support facilities currently available at your hospital.
      </p>

      <div className="hp-prof-facilities-grid">
        {facilities.map((fac) => (
          <button
            key={fac.id}
            type="button"
            className={`hp-prof-facility-card ${fac.enabled ? 'is-enabled' : ''}`}
            aria-pressed={fac.enabled}
            onClick={() => toggleFacility(fac.id)}
          >
            <div className="hp-prof-facility-left">
              <span className="hp-prof-facility-icon" aria-hidden="true">
                <span className="material-symbols-outlined">{fac.icon}</span>
              </span>
              <div className="hp-prof-facility-text">
                <strong>{fac.name}</strong>
                <small>{fac.enabled ? 'Available' : 'Not Enabled'}</small>
              </div>
            </div>

            <span className={`hp-prof-toggle-pill ${fac.enabled ? 'is-on' : ''}`}>
              <span />
            </span>
          </button>
        ))}
      </div>
    </InfoCard>
  );
};

export default HospitalFacilities;
