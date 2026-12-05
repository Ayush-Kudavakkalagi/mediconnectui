/* eslint-disable react/prop-types */
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import { formatDate } from '../../../shared/utils/formatters';
import {
  getPatientAppointmentMetrics,
  isPatientFollowUpRequired,
} from '../../../shared/services/hospitalPatientService';
import PatientTimeline from './PatientTimeline';

const PatientOverview = ({
  patient,
  appointments = [],
  onOpenAppointments,
  onBookAppointment,
}) => {
  const metrics = getPatientAppointmentMetrics(patient.id, appointments);
  const followUpNeeded = isPatientFollowUpRequired(patient, appointments);

  const summaryItems = [
    {
      label: 'Registration Date',
      value: formatDate(patient.registrationDate),
      icon: 'how_to_reg',
    },
    {
      label: 'Last Visit',
      value: formatDate(metrics.latestVisitDate || patient.lastVisit),
      icon: 'history',
    },
    {
      label: 'Next Scheduled Visit',
      value: metrics.nextAppointment
        ? `${formatDate(metrics.nextAppointment.appointmentDate || metrics.nextAppointment.date)} · ${metrics.nextAppointment.startTime || metrics.nextAppointment.time}`
        : 'None scheduled',
      icon: 'event',
    },
    {
      label: 'Total Appointments',
      value: String(metrics.totalCount),
      icon: 'calendar_month',
    },
    {
      label: 'Completed Visits',
      value: String(metrics.completedCount),
      icon: 'check_circle',
    },
    {
      label: 'Cancelled / No Show',
      value: String(metrics.cancelledCount),
      icon: 'event_busy',
    },
  ];

  return (
    <div className="hp-pat-overview-stack">
      <div className="hp-pat-overview-kpis">
        {summaryItems.map((item) => (
          <GlassCard key={item.label} className="hp-pat-ov-card">
            <span className="material-symbols-outlined hp-pat-ov-icon" aria-hidden="true">
              {item.icon}
            </span>
            <div>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="hp-pat-section-card">
        <div className="hp-pat-section-card-head">
          <div>
            <h3>Follow-up &amp; Continuity of Care</h3>
            <small>
              {followUpNeeded
                ? 'Active follow-up flag or upcoming follow-up appointment recorded'
                : 'No pending follow-up requirement currently recorded'}
            </small>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Button size="sm" variant="glass" onClick={onOpenAppointments}>
              View Appointments
            </Button>
            <Button size="sm" variant="primary" icon="calendar_add_on" onClick={onBookAppointment}>
              Book Follow-up
            </Button>
          </div>
        </div>

        <div className="hp-pat-detail-grid">
          <div>
            <span>Follow-up Status</span>
            <strong>{followUpNeeded ? 'Follow-up Required' : 'Routine / None Recorded'}</strong>
          </div>
          <div>
            <span>Target Follow-up Date</span>
            <strong>{patient.followUpDate ? formatDate(patient.followUpDate) : 'Not set'}</strong>
          </div>
          <div>
            <span>Care Instructions</span>
            <strong>{patient.followUpNote || 'None recorded'}</strong>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="hp-pat-section-card">
        <div className="hp-pat-section-card-head">
          <div>
            <h3>Chronological Patient Activity Timeline</h3>
            <small>Combined registrations, consultations, documents, and profile audits</small>
          </div>
        </div>
        <PatientTimeline patient={patient} appointments={appointments} />
      </GlassCard>
    </div>
  );
};

export default PatientOverview;
