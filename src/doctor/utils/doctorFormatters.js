export const getDoctorDisplayName = (doctor = {}) => {
  const raw = String(doctor?.name || 'Physician').trim();
  if (/^dr\.?\s/i.test(raw)) return raw;
  return `Dr. ${raw}`;
};

export const formatRelativeClinicalTime = (isoString = '') => {
  if (!isoString) return 'Recorded';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return isoString;
  const diffMins = Math.round((Date.now() - parsed.getTime()) / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

export const getPriorityTone = (priority = 'Normal') => {
  const val = String(priority).toLowerCase();
  if (val === 'emergency' || val === 'critical') return 'red';
  if (val === 'urgent' || val === 'high') return 'amber';
  return 'blue';
};

export const getAppointmentStatusTone = (status = 'Scheduled') => {
  switch (status) {
    case 'Completed':
      return 'green';
    case 'In Consultation':
      return 'purple';
    case 'Checked In':
      return 'blue';
    case 'Confirmed':
      return 'green';
    case 'Cancelled':
    case 'No Show':
      return 'red';
    default:
      return 'gray';
  }
};
