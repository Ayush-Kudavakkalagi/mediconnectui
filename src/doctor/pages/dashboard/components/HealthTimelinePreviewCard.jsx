/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom';
import { InfoCard } from '../../../../shared/components/cards';
import { EmptyState } from '../../../../shared/components/feedback';
import { formatDate } from '../../../../shared/utils/formatters';

const HealthTimelinePreviewCard = ({ patient, events = [] }) => {
  const visibleEvents = events.slice(0, 5);

  return (
    <InfoCard
      title={
        patient
          ? `Care Continuity · ${patient.name}`
          : 'Patient Health Timeline'
      }
      icon="timeline"
      action={
        <Link to="/DoctorDashboard/health-timeline" className="dp-card-link">
          Full Timeline
          <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
      }
    >
      {visibleEvents.length === 0 ? (
        <EmptyState
          icon="history"
          title="No timeline events recorded"
          description="Visits, diagnostic reports, and medical record updates for the selected patient appear chronologically here."
        />
      ) : (
        <div className="dp-continuity-list">
          {visibleEvents.map((evt) => (
            <div className="dp-continuity-row" key={evt.id}>
              <span
                className={`dp-continuity-icon tone-${evt.tone || 'blue'}`.trim()}
                aria-hidden="true"
              >
                <span className="material-symbols-outlined">{evt.icon}</span>
              </span>
              <div className="dp-continuity-body">
                <div className="dp-continuity-head">
                  <strong>{evt.title}</strong>
                  <span>{evt.date ? formatDate(evt.date) : 'Recent'}</span>
                </div>
                <p>{evt.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </InfoCard>
  );
};

export default HealthTimelinePreviewCard;
