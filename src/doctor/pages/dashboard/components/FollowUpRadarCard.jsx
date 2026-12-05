/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom';
import { InfoCard } from '../../../../shared/components/cards';
import { Badge } from '../../../../shared/components/ui-elements';
import { EmptyState } from '../../../../shared/components/feedback';
import { formatDate } from '../../../../shared/utils/formatters';

const FollowUpRadarCard = ({
  patients = [],
  contactedFollowUps = {},
  onMarkContacted,
  onSelectPatient,
}) => {
  const followUpPatients = patients.filter(
    (p) => p.followUpRequired || p.followUpNote || p.followUpDate
  );

  return (
    <InfoCard
      title="Follow-up Radar"
      icon="event_repeat"
      action={
        <Link to="/DoctorDashboard/follow-ups" className="dp-card-link">
          Tracker
          <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
      }
    >
      {followUpPatients.length === 0 ? (
        <EmptyState
          icon="event_available"
          title="No overdue follow-ups"
          description="Patients requiring clinical re-evaluation or post-discharge follow-up appear here."
        />
      ) : (
        <div className="dp-stack-list">
          {followUpPatients.map((patient) => {
            const contactedAt = contactedFollowUps[patient.id];
            return (
              <div className="dp-attention-row" key={patient.id}>
                <div className="dp-attention-main">
                  <div className="dp-attention-top">
                    <button
                      type="button"
                      className="dp-patient-btn"
                      onClick={() => onSelectPatient(patient.id)}
                    >
                      {patient.name}
                    </button>
                    <Badge tone={contactedAt ? 'green' : 'amber'}>
                      {contactedAt ? 'Outreach Logged' : 'Due'}
                    </Badge>
                  </div>
                  <p>{patient.followUpNote || 'Scheduled clinical review required'}</p>
                  <small>
                    {patient.followUpDate ? `Target ${formatDate(patient.followUpDate)} · ` : ''}
                    {patient.phone || patient.patientId || patient.id}
                  </small>
                </div>

                <div className="dp-visit-actions">
                  {!contactedAt ? (
                    <button
                      type="button"
                      className="dp-mini-btn is-teal"
                      onClick={() => onMarkContacted(patient.id)}
                    >
                      Log Outreach
                    </button>
                  ) : (
                    <span className="dp-source-tag">Contacted</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </InfoCard>
  );
};

export default FollowUpRadarCard;
