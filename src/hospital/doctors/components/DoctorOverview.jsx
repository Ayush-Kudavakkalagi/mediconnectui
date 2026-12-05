/* eslint-disable react/prop-types */
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import { formatCurrency } from '../../../shared/utils/formatters';
import {
  computeDoctorLiveAvailability,
  DISPLAY_WEEKDAYS,
  formatMinsTo12H,
  getDoctorAppointmentMetrics,
  getTodayIsoDate,
  parseTimeToMins,
  WEEKDAY_FULL_LABELS,
} from '../../../shared/services/hospitalDoctorService';
import DoctorAvailabilityBadge from './DoctorAvailabilityBadge';

const DoctorOverview = ({
  doctor,
  appointments = [],
  onOpenAppointments,
  onManageSchedule,
}) => {
  const todayIso = getTodayIsoDate();
  const metrics = getDoctorAppointmentMetrics(doctor, appointments);
  const liveAvail = computeDoctorLiveAvailability(doctor, appointments, todayIso);

  const kpis = [
    { label: 'Total Appointments', value: metrics.total, icon: 'calendar_month' },
    { label: 'Upcoming Bookings', value: metrics.upcomingCount, icon: 'upcoming' },
    { label: 'Completed Consults', value: metrics.completedCount, icon: 'check_circle' },
    { label: 'Cancelled / No Show', value: metrics.cancelledCount, icon: 'event_busy' },
  ];

  const weekly = doctor.schedule?.weeklyAvailability || {};

  return (
    <div className="hp-doc-overview-stack">
      <div className="hp-doc-overview-kpis">
        {kpis.map((item) => (
          <GlassCard key={item.label} className="hp-doc-ov-card">
            <span className="material-symbols-outlined hp-doc-ov-icon" aria-hidden="true">
              {item.icon}
            </span>
            <div>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="hp-doc-section-card">
        <div className="hp-doc-section-card-head">
          <div>
            <h3>Clinical Profile Snapshot</h3>
            <small>Core consultation settings &amp; live availability</small>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Button size="sm" variant="glass" onClick={onOpenAppointments}>
              View Appointments
            </Button>
            <Button size="sm" variant="primary" icon="calendar_month" onClick={onManageSchedule}>
              Manage Schedule
            </Button>
          </div>
        </div>

        <div className="hp-doc-detail-grid">
          <div>
            <span>Department</span>
            <strong>{doctor.department}</strong>
          </div>
          <div>
            <span>Specialization</span>
            <strong>{doctor.specialization}</strong>
          </div>
          <div>
            <span>Years of Experience</span>
            <strong>{doctor.experience}</strong>
          </div>
          <div>
            <span>Consultation Fee</span>
            <strong>
              {formatCurrency(doctor.employmentInfo?.consultationFee ?? 0)}
            </strong>
          </div>
          <div>
            <span>Follow-up Fee</span>
            <strong>
              {formatCurrency(doctor.consultationInfo?.followUpFee ?? 0)}
            </strong>
          </div>
          <div>
            <span>Real-Time Availability</span>
            <div>
              <DoctorAvailabilityBadge status={liveAvail} />
            </div>
          </div>
        </div>

        {doctor.professionalInfo?.biography && (
          <div className="hp-doc-bio-box">
            <span>Biography</span>
            <p>{doctor.professionalInfo.biography}</p>
          </div>
        )}
      </GlassCard>

      <GlassCard className="hp-doc-section-card">
        <div className="hp-doc-section-card-head">
          <div>
            <h3>Weekly Clinic Hours Overview</h3>
            <small>
              Slot duration: {doctor.consultationInfo?.consultationDuration || 30} minutes
            </small>
          </div>
        </div>

        <div className="hp-doc-week-summary-grid">
          {DISPLAY_WEEKDAYS.map((day) => {
            const cfg = weekly[day];
            return (
              <div
                key={day}
                className={`hp-doc-week-summary-cell ${!cfg?.enabled ? 'is-off' : ''}`}
              >
                <strong>{WEEKDAY_FULL_LABELS[day]}</strong>
                {cfg?.enabled ? (
                  <>
                    <span>
                      {formatMinsTo12H(parseTimeToMins(cfg.startTime))} –{' '}
                      {formatMinsTo12H(parseTimeToMins(cfg.endTime))}
                    </span>
                    <small>
                      {cfg.breakStart && cfg.breakEnd
                        ? `Break: ${cfg.breakStart}–${cfg.breakEnd}`
                        : `Max ${cfg.maxSlots} slots`}
                    </small>
                  </>
                ) : (
                  <span>Unavailable / Off</span>
                )}
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};

export default DoctorOverview;
