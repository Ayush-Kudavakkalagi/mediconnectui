/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import { FormSelect } from '../../../shared/components/formelements';
import { EmptyState } from '../../../shared/components/feedback';
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import {
  formatLocalIsoDate,
  parseTimeToMinutes,
  PENDING_STATUSES,
} from '../../../shared/services/hospitalAppointmentService';
import AppointmentStatusBadge from './AppointmentStatusBadge';

const QUICK_NEXT_BTN = {
  Scheduled: { status: 'Confirmed', label: 'Confirm', icon: 'check_circle' },
  Confirmed: { status: 'Checked In', label: 'Check In', icon: 'how_to_reg' },
  'Checked In': { status: 'In Consultation', label: 'Start Consult', icon: 'stethoscope' },
  'In Consultation': { status: 'Completed', label: 'Complete', icon: 'task_alt' },
};

const TodaySchedule = ({
  appointments = [],
  doctors = [],
  onViewDetails,
  onStatusAction,
  onBookNew,
}) => {
  const todayIso = formatLocalIsoDate();
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [groupMode, setGroupMode] = useState('time');

  const todaysAll = useMemo(
    () =>
      appointments.filter(
        (a) => (a.appointmentDate || a.date) === todayIso
      ),
    [appointments, todayIso]
  );

  const summary = useMemo(() => {
    let scheduled = 0;
    let confirmed = 0;
    let checkedIn = 0;
    let completed = 0;
    let pending = 0;

    todaysAll.forEach((a) => {
      if (a.status === 'Scheduled') scheduled += 1;
      if (a.status === 'Confirmed') confirmed += 1;
      if (a.status === 'Checked In') checkedIn += 1;
      if (a.status === 'Completed') completed += 1;
      if (PENDING_STATUSES.has(a.status)) pending += 1;
    });

    return {
      totalScheduled: todaysAll.filter((a) => a.status !== 'Cancelled').length,
      scheduled,
      confirmed,
      checkedIn,
      completed,
      pending,
    };
  }, [todaysAll]);

  const filteredList = useMemo(() => {
    const base = selectedDoctorId
      ? todaysAll.filter((a) => a.doctorId === selectedDoctorId)
      : todaysAll;
    return [...base].sort(
      (a, b) =>
        parseTimeToMinutes(a.startTime || a.time) -
        parseTimeToMinutes(b.startTime || b.time)
    );
  }, [todaysAll, selectedDoctorId]);

  const groupedByDoctor = useMemo(() => {
    const map = new Map();
    filteredList.forEach((item) => {
      const key = item.doctorName || 'Assigned Doctor';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    });
    return Array.from(map.entries());
  }, [filteredList]);

  const renderTimelineItem = (appt) => {
    const quick = QUICK_NEXT_BTN[appt.status];
    return (
      <div key={appt.id} className="hp-today-slot-row">
        <div className="hp-today-time-col">
          <strong>{appt.startTime || appt.time}</strong>
          <small>{appt.endTime || ''}</small>
        </div>

        <div className="hp-today-slot-main">
          <div className="hp-today-slot-top">
            <div className="hp-appt-person-cell">
              <span className="hp-appt-avatar is-patient">
                {getInitials(appt.patientName)}
              </span>
              <div>
                <div className="hp-today-patient-name">
                  <strong>{appt.patientName}</strong>
                  <span className="hp-appt-id-chip">{appt.appointmentNumber || appt.id}</span>
                </div>
                <small style={{ color: '#4a658d' }}>
                  {appt.doctorName} · {appt.department} ·{' '}
                  {appt.consultationMode || 'In-Person'}
                </small>
              </div>
            </div>

            <AppointmentStatusBadge status={appt.status} />
          </div>

          {appt.reasonForVisit && (
            <p className="hp-today-reason">{appt.reasonForVisit}</p>
          )}
        </div>

        <div className="hp-today-slot-actions">
          {quick && (
            <Button
              size="sm"
              variant="primary"
              icon={quick.icon}
              onClick={() => onStatusAction(appt, quick.status)}
            >
              {quick.label}
            </Button>
          )}
          <Button
            size="sm"
            variant="glass"
            icon="visibility"
            onClick={() => onViewDetails(appt)}
          >
            Details
          </Button>
        </div>
      </div>
    );
  };

  return (
    <GlassCard className="hp-today-schedule-card">
      <div className="hp-today-head">
        <div>
          <span className="hp-dash-badge" style={{ marginBottom: '0.4rem' }}>
            <span className="material-symbols-outlined">today</span>
            Today&apos;s OPD Schedule · {formatDate(todayIso)}
          </span>
          <h2 className="hp-today-title">Daily Consultation Queue</h2>
        </div>

        <div className="hp-today-controls">
          <div style={{ minWidth: '220px' }}>
            <FormSelect
              id="todayDoctorFilter"
              icon="stethoscope"
              value={selectedDoctorId}
              placeholder="All Today's Doctors"
              options={doctors.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.specialization})`,
              }))}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
            />
          </div>

          <div className="hp-appt-view-switch" role="group" aria-label="Group today schedule">
            <button
              type="button"
              className={`hp-appt-switch-btn ${groupMode === 'time' ? 'is-active' : ''}`}
              onClick={() => setGroupMode('time')}
            >
              By Time
            </button>
            <button
              type="button"
              className={`hp-appt-switch-btn ${groupMode === 'doctor' ? 'is-active' : ''}`}
              onClick={() => setGroupMode('doctor')}
            >
              By Doctor
            </button>
          </div>
        </div>
      </div>

      {/* Live Today Metrics Bar */}
      <div className="hp-today-kpi-strip">
        <div className="hp-today-kpi">
          <span>Active Today</span>
          <strong>{summary.totalScheduled}</strong>
        </div>
        <div className="hp-today-kpi">
          <span>Confirmed</span>
          <strong>{summary.confirmed}</strong>
        </div>
        <div className="hp-today-kpi">
          <span>Checked In</span>
          <strong>{summary.checkedIn}</strong>
        </div>
        <div className="hp-today-kpi">
          <span>Completed</span>
          <strong>{summary.completed}</strong>
        </div>
        <div className="hp-today-kpi">
          <span>Pending Queue</span>
          <strong>{summary.pending}</strong>
        </div>
      </div>

      {filteredList.length === 0 ? (
        <EmptyState
          icon="event_available"
          title="No consultations on today's schedule"
          description="Book a consultation for today or switch doctors above."
          action={
            <Button icon="add" onClick={onBookNew}>
              Book Today&apos;s Appointment
            </Button>
          }
        />
      ) : groupMode === 'time' ? (
        <div className="hp-today-timeline">{filteredList.map(renderTimelineItem)}</div>
      ) : (
        <div className="hp-today-doctor-groups">
          {groupedByDoctor.map(([doctorName, items]) => (
            <div key={doctorName} className="hp-today-doc-group">
              <div className="hp-today-doc-group-head">
                <strong>{doctorName}</strong>
                <span>{items.length} consultations</span>
              </div>
              <div className="hp-today-timeline">
                {items.map(renderTimelineItem)}
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
};

export default TodaySchedule;
