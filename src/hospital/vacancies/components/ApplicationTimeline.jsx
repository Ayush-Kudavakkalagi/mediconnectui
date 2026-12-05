/* eslint-disable react/prop-types */
import VacancyStatusBadge from './VacancyStatusBadge';

const formatDateTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const ApplicationTimeline = ({ history = [] }) => {
  const ordered = [...history].reverse();

  if (ordered.length === 0) {
    return (
      <div className="hp-app-timeline-empty">
        <span className="material-symbols-outlined">history</span>
        <p>No application status history recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="hp-app-timeline-list">
      {ordered.map((entry, idx) => (
        <div key={entry.id || idx} className="hp-app-timeline-item">
          <div className="hp-app-timeline-rail" aria-hidden="true">
            <span className="hp-app-timeline-dot" />
            {idx < ordered.length - 1 && <span className="hp-app-timeline-line" />}
          </div>

          <div className="hp-app-timeline-card">
            <div className="hp-app-timeline-top">
              <div className="hp-app-timeline-badges">
                {entry.previousStatus ? (
                  <>
                    <VacancyStatusBadge status={entry.previousStatus} variant="applicant" />
                    <span className="material-symbols-outlined hp-app-arrow">
                      arrow_forward
                    </span>
                  </>
                ) : (
                  <span className="hp-app-origin-tag">Initial Submission</span>
                )}
                <VacancyStatusBadge status={entry.newStatus} variant="applicant" />
              </div>

              <span className="hp-app-timeline-time">{formatDateTime(entry.timestamp)}</span>
            </div>

            {entry.remarks && <p className="hp-app-timeline-remarks">{entry.remarks}</p>}

            <div className="hp-app-timeline-actor">
              <span className="material-symbols-outlined">admin_panel_settings</span>
              <span>Performed by: {entry.actor || 'Hospital Admin'}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ApplicationTimeline;
