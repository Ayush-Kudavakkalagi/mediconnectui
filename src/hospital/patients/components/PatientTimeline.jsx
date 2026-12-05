/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { EmptyState } from '../../../shared/components/feedback';
import { buildPatientActivityTimeline } from '../../../shared/services/hospitalPatientService';

const formatStamp = (iso = '') => {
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

const PatientTimeline = ({ patient, appointments = [] }) => {
  const events = useMemo(
    () => buildPatientActivityTimeline(patient, appointments),
    [patient, appointments]
  );

  if (events.length === 0) {
    return (
      <EmptyState
        icon="timeline"
        title="No activity recorded yet"
        description="Registrations, appointments, medical updates, and document uploads will appear here chronologically."
      />
    );
  }

  return (
    <div className="hp-pat-timeline">
      {events.map((ev) => (
        <div key={ev.id} className="hp-pat-timeline-item">
          <span className={`hp-pat-timeline-icon tone-${ev.tone}`} aria-hidden="true">
            <span className="material-symbols-outlined">{ev.icon}</span>
          </span>
          <div className="hp-pat-timeline-body">
            <div className="hp-pat-timeline-top">
              <strong>{ev.title}</strong>
              <small>{formatStamp(ev.timestamp)}</small>
            </div>
            {ev.details && <p>{ev.details}</p>}
            <span className="hp-pat-timeline-actor">Recorded by {ev.actor}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PatientTimeline;
