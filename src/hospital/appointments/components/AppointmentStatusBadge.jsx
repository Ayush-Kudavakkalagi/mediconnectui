/* eslint-disable react/prop-types */

const STATUS_STYLE_MAP = {
  Scheduled: { tone: 'scheduled', icon: 'event' },
  Confirmed: { tone: 'confirmed', icon: 'check_circle' },
  'Checked In': { tone: 'checked-in', icon: 'how_to_reg' },
  'In Consultation': { tone: 'in-consultation', icon: 'stethoscope' },
  Completed: { tone: 'completed', icon: 'task_alt' },
  Cancelled: { tone: 'cancelled', icon: 'cancel' },
  'No Show': { tone: 'no-show', icon: 'person_off' },
};

const AppointmentStatusBadge = ({ status = 'Scheduled', className = '' }) => {
  const config = STATUS_STYLE_MAP[status] || STATUS_STYLE_MAP.Scheduled;

  return (
    <span
      className={`hp-appt-status-badge status-${config.tone} ${className}`.trim()}
    >
      <span className="material-symbols-outlined" aria-hidden="true">
        {config.icon}
      </span>
      <span>{status}</span>
    </span>
  );
};

export default AppointmentStatusBadge;
