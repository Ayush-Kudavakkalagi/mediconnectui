/* eslint-disable react/prop-types */

const AVAIL_MAP = {
  Available: 'avail-available',
  Busy: 'avail-busy',
  'In Consultation': 'avail-busy',
  'On Leave': 'avail-leave',
  Inactive: 'avail-inactive',
};

const DoctorAvailabilityBadge = ({ status = 'Available', className = '' }) => {
  const displayLabel = status === 'In Consultation' ? 'Busy' : status;
  const toneClass = AVAIL_MAP[status] || 'avail-available';

  return (
    <span className={`hp-doc-avail-badge ${toneClass} ${className}`.trim()}>
      <span className="hp-doc-avail-dot" aria-hidden="true" />
      <span>{displayLabel}</span>
    </span>
  );
};

export default DoctorAvailabilityBadge;
