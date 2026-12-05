/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom';
import { InfoCard } from '../../../../shared/components/cards';
import { Badge } from '../../../../shared/components/ui-elements';
import { EmptyState } from '../../../../shared/components/feedback';
import { parseTimeToMinutes } from '../../../../shared/services/hospitalAppointmentService';
import {
  getAppointmentStatusTone,
  getPriorityTone,
} from '../../../utils/doctorFormatters';

const AppointmentTimelineCard = ({
  appointments = [],
  selectedPatientId,
  onSelectPatient,
  onTransitionStatus,
}) => {
  const sorted = [...appointments].sort(
    (a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime)
  );

  return (
    <InfoCard
      title="Today's Appointment Timeline"
      icon="calendar_month"
      action={
        <Link to="/DoctorDashboard/appointments" className="dp-card-link">
          All Visits
          <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
      }
    >
      {sorted.length === 0 ? (
        <EmptyState
          icon="event_busy"
          title="No appointments scheduled today"
          description="Your scheduled outpatient and tele-consult sessions for today will appear chronologically here."
        />
      ) : (
        <div className="dp-stack-list">
          {sorted.map((appt) => {
            const isSelected = appt.patientId === selectedPatientId;
            return (
              <div
                key={appt.id}
                className={`dp-timeline-item ${isSelected ? 'is-selected' : ''}`.trim()}
              >
                <div className="dp-timeline-left">
                  <div className="dp-time-block">
                    <strong>{appt.startTime}</strong>
                    <small>{appt.consultationMode}</small>
                  </div>

                  <div className="dp-visit-main">
                    <div className="dp-visit-top">
                      <button
                        type="button"
                        className="dp-patient-btn"
                        onClick={() => onSelectPatient(appt.patientId)}
                      >
                        {appt.patientName}
                      </button>
                      <Badge tone={getAppointmentStatusTone(appt.status)}>
                        {appt.status}
                      </Badge>
                      {appt.priority !== 'Normal' && (
                        <Badge tone={getPriorityTone(appt.priority)}>
                          {appt.priority}
                        </Badge>
                      )}
                    </div>
                    <p className="dp-visit-reason">{appt.reasonForVisit}</p>
                  </div>
                </div>

                <div className="dp-visit-actions">
                  <button
                    type="button"
                    className="dp-mini-btn"
                    onClick={() => onSelectPatient(appt.patientId)}
                  >
                    <span className="material-symbols-outlined">assignment</span>
                    Prep Brief
                  </button>

                  {appt.status === 'Scheduled' && (
                    <button
                      type="button"
                      className="dp-mini-btn"
                      onClick={() =>
                        onTransitionStatus(appt.id, 'Checked In', 'Checked in by physician desk')
                      }
                    >
                      Check In
                    </button>
                  )}

                  {(appt.status === 'Confirmed' || appt.status === 'Checked In') && (
                    <button
                      type="button"
                      className="dp-mini-btn is-teal"
                      onClick={() =>
                        onTransitionStatus(appt.id, 'In Consultation', 'Physician started consultation')
                      }
                    >
                      Start Consult
                    </button>
                  )}

                  {appt.status === 'In Consultation' && (
                    <button
                      type="button"
                      className="dp-mini-btn is-teal"
                      onClick={() =>
                        onTransitionStatus(appt.id, 'Completed', 'Consultation completed by physician')
                      }
                    >
                      Complete
                    </button>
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

export default AppointmentTimelineCard;
