/* eslint-disable react/prop-types */

const STATUS_CONFIG = {
  Scheduled: { cls: 'scheduled', icon: 'event' },
  Confirmed: { cls: 'confirmed', icon: 'check_circle' },
  'Checked In': { cls: 'checked-in', icon: 'how_to_reg' },
  Waiting: { cls: 'waiting', icon: 'hourglass_top' },
  'In Consultation': { cls: 'in-consultation', icon: 'stethoscope' },
  Completed: { cls: 'completed', icon: 'task_alt' },
  Cancelled: { cls: 'cancelled', icon: 'cancel' },
  'No Show': { cls: 'no-show', icon: 'person_off' },
};

const PRIORITY_CONFIG = {
  Normal: { cls: 'normal', icon: 'low_priority' },
  Urgent: { cls: 'urgent', icon: 'priority_high' },
  Emergency: { cls: 'emergency', icon: 'emergency' },
};

export const AppointmentStatusPill = ({ status = 'Scheduled', className = '' }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Scheduled;
  return (
    <span className={`dp-appt-status-pill is-${cfg.cls} ${className}`.trim()}>
      <span className="material-symbols-outlined" aria-hidden="true">
        {cfg.icon}
      </span>
      <span>{status}</span>
    </span>
  );
};

export const AppointmentPriorityPill = ({ priority = 'Normal', className = '' }) => {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.Normal;
  return (
    <span className={`dp-appt-priority-pill is-${cfg.cls} ${className}`.trim()}>
      <span className="material-symbols-outlined" aria-hidden="true">
        {cfg.icon}
      </span>
      <span>{priority}</span>
    </span>
  );
};
