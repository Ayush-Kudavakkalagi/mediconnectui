/* eslint-disable react/prop-types */

const VACANCY_BADGE_MAP = {
  Published: { cls: 'vac-published', icon: 'podcasts', dot: true },
  Draft: { cls: 'vac-draft', icon: 'edit_document', dot: false },
  Closed: { cls: 'vac-closed', icon: 'lock', dot: false },
  Archived: { cls: 'vac-archived', icon: 'inventory_2', dot: false },
};

const APPLICANT_BADGE_MAP = {
  New: { cls: 'app-new', icon: 'fiber_new' },
  'Under Review': { cls: 'app-review', icon: 'fact_check' },
  Shortlisted: { cls: 'app-shortlisted', icon: 'verified' },
  'Interview Scheduled': { cls: 'app-interview', icon: 'event_available' },
  Selected: { cls: 'app-selected', icon: 'workspace_premium' },
  Rejected: { cls: 'app-rejected', icon: 'cancel' },
};

const INTERVIEW_BADGE_MAP = {
  Scheduled: { cls: 'app-interview', icon: 'event_available' },
  Rescheduled: { cls: 'vac-draft', icon: 'update' },
  Cancelled: { cls: 'app-rejected', icon: 'event_busy' },
  Completed: { cls: 'app-selected', icon: 'task_alt' },
};

export const VacancyStatusBadge = ({ status = 'Published', variant = 'vacancy' }) => {
  const map =
    variant === 'applicant'
      ? APPLICANT_BADGE_MAP
      : variant === 'interview'
      ? INTERVIEW_BADGE_MAP
      : VACANCY_BADGE_MAP;
  const meta = map[status] || { cls: 'vac-draft', icon: 'label', dot: false };

  return (
    <span className={`hp-vac-status-pill ${meta.cls}`}>
      {meta.dot ? (
        <span className="hp-vac-live-dot" aria-hidden="true" />
      ) : (
        <span className="material-symbols-outlined" aria-hidden="true">
          {meta.icon}
        </span>
      )}
      <span>{status}</span>
    </span>
  );
};

export default VacancyStatusBadge;
