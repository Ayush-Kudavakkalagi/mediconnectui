/* eslint-disable react/prop-types */

const STATUS_CFG = {
  Active: { tone: 'active', icon: 'verified' },
  'On Leave': { tone: 'on-leave', icon: 'event_busy' },
  Inactive: { tone: 'inactive', icon: 'pause_circle' },
  Draft: { tone: 'draft', icon: 'edit_note' },
  Verified: { tone: 'active', icon: 'verified_user' },
  Pending: { tone: 'on-leave', icon: 'hourglass_top' },
  Rejected: { tone: 'rejected', icon: 'gpp_bad' },
  Approved: { tone: 'active', icon: 'check_circle' },
};

const DoctorStatusBadge = ({ status = 'Active', className = '' }) => {
  const cfg = STATUS_CFG[status] || STATUS_CFG.Active;
  return (
    <span className={`hp-doc-status-badge status-${cfg.tone} ${className}`.trim()}>
      <span className="material-symbols-outlined" aria-hidden="true">
        {cfg.icon}
      </span>
      <span>{status}</span>
    </span>
  );
};

export default DoctorStatusBadge;
