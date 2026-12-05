/* eslint-disable react/prop-types */

const STATUS_MAP = {
  Active: { tone: 'active', icon: 'verified' },
  Inactive: { tone: 'inactive', icon: 'pause_circle' },
  New: { tone: 'new', icon: 'new_releases' },
  'Follow-up': { tone: 'follow-up', icon: 'event_upcoming' },
  Draft: { tone: 'draft', icon: 'edit_note' },
};

const PatientStatusBadge = ({ status = 'Active', className = '' }) => {
  const cfg = STATUS_MAP[status] || STATUS_MAP.Active;
  return (
    <span className={`hp-pat-status-badge status-${cfg.tone} ${className}`.trim()}>
      <span className="material-symbols-outlined" aria-hidden="true">
        {cfg.icon}
      </span>
      <span>{status}</span>
    </span>
  );
};

export default PatientStatusBadge;
