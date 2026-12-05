/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard, Button } from '../../../../shared/components/ui-elements';
import { EmptyState } from '../../../../shared/components/feedback';
import { formatDate, getInitials } from '../../../../shared/utils/formatters';
import {
  formatLocalIsoDate,
  parseTimeToMinutes,
} from '../../../../shared/services/hospitalAppointmentService';
import { getDoctorValidNextStatuses } from '../../../services/doctorDataService';
import {
  AppointmentPriorityPill,
  AppointmentStatusPill,
} from './AppointmentStatusPill';

const QUICK_ACTION_MAP = {
  Scheduled: { status: 'Confirmed', label: 'Confirm', icon: 'check_circle' },
  Confirmed: { status: 'Checked In', label: 'Check In', icon: 'how_to_reg' },
  'Checked In': { status: 'In Consultation', label: 'Start Consult', icon: 'stethoscope' },
  Waiting: { status: 'In Consultation', label: 'Start Consult', icon: 'stethoscope' },
  'In Consultation': { status: 'Completed', label: 'Complete', icon: 'task_alt' },
};

const AppointmentTimelineView = ({
  appointments = [],
  patientsById = {},
  initialDate = '',
  onSelectAppointment,
  onStatusAction,
  onReschedule,
  onNewAppointment,
}) => {
  const todayIso = formatLocalIsoDate();
  const [timelineDate, setTimelineDate] = useState(initialDate || todayIso);

  const nowDate = new Date();
  const nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();
  const isViewingToday = timelineDate === todayIso;
  const isPastDay = timelineDate < todayIso;

  const dayAppointments = useMemo(
    () =>
      appointments
        .filter((a) => (a.appointmentDate || a.date) === timelineDate)
        .sort(
          (a, b) =>
            parseTimeToMinutes(a.startTime || a.time) -
            parseTimeToMinutes(b.startTime || b.time)
        ),
    [appointments, timelineDate]
  );

  const shiftDate = (delta) => {
    const d = new Date(`${timelineDate}T12:00:00`);
    d.setDate(d.getDate() + delta);
    setTimelineDate(formatLocalIsoDate(d));
  };

  const classifyTiming = (appt) => {
    if (appt.status === 'In Consultation') return 'active';
    if (['Completed', 'Cancelled', 'No Show'].includes(appt.status)) return 'past';
    if (isPastDay) return 'past';
    if (!isViewingToday) return 'upcoming';

    const startMins = parseTimeToMinutes(appt.startTime || appt.time);
    const endMins = appt.endTime ? parseTimeToMinutes(appt.endTime) : startMins + 30;
    if (nowMinutes >= startMins && nowMinutes <= endMins) return 'current';
    if (nowMinutes < startMins) return 'upcoming';
    return 'overdue';
  };

  const formatCurrentTimeLabel = () =>
    nowDate.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <GlassCard className="dp-appt-timeline-card">
      <div className="dp-appt-timeline-head">
        <div>
          <div className="dp-appt-timeline-title-row">
            <h2>Daily Clinical Timeline</h2>
            {isViewingToday && (
              <span className="dp-appt-now-pill">
                <span className="dp-appt-now-dot" aria-hidden="true" />
                Live · {formatCurrentTimeLabel()}
              </span>
            )}
          </div>
          <p>
            Chronological schedule for {formatDate(timelineDate)} ·{' '}
            {dayAppointments.length} appointment(s)
          </p>
        </div>

        <div className="dp-appt-timeline-nav">
          <button
            type="button"
            className="dp-appt-cal-icon-btn"
            aria-label="Previous day"
            onClick={() => shiftDate(-1)}
          >
            <span className="material-symbols-outlined">chevron_left</span>
          </button>

          <input
            type="date"
            className="dp-appt-inline-date"
            aria-label="Timeline date"
            value={timelineDate}
            onChange={(e) => e.target.value && setTimelineDate(e.target.value)}
          />

          <button
            type="button"
            className="dp-appt-cal-icon-btn"
            aria-label="Next day"
            onClick={() => shiftDate(1)}
          >
            <span className="material-symbols-outlined">chevron_right</span>
          </button>

          {!isViewingToday && (
            <Button
              size="sm"
              variant="glass"
              onClick={() => setTimelineDate(todayIso)}
            >
              Today
            </Button>
          )}
        </div>
      </div>

      {dayAppointments.length === 0 ? (
        <EmptyState
          icon="schedule"
          title={`No appointments on ${formatDate(timelineDate)}`}
          description="Switch dates above or schedule a consultation for an open clinic slot."
          action={
            timelineDate >= todayIso ? (
              <Button
                variant="primary"
                icon="add"
                onClick={() => onNewAppointment(timelineDate)}
              >
                + Schedule for {formatDate(timelineDate)}
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="dp-appt-timeline-track">
          {dayAppointments.map((appt) => {
            const timingState = classifyTiming(appt);
            const patient = patientsById[appt.patientId];
            const validNext = getDoctorValidNextStatuses(appt.status);
            const quick = QUICK_ACTION_MAP[appt.status];
            const canReschedule =
              !['Completed', 'Cancelled', 'No Show'].includes(appt.status);

            return (
              <div
                key={appt.id}
                className={`dp-appt-tl-item is-${timingState}`.trim()}
              >
                <div className="dp-appt-tl-rail" aria-hidden="true">
                  <span className={`dp-appt-tl-node is-${timingState}`.trim()} />
                </div>

                <div className="dp-appt-tl-time">
                  <strong>{appt.startTime || appt.time}</strong>
                  <small>{appt.endTime || ''}</small>
                  {timingState === 'active' && (
                    <span className="dp-appt-tl-tag is-active">In Session</span>
                  )}
                  {timingState === 'current' && (
                    <span className="dp-appt-tl-tag is-current">Current Slot</span>
                  )}
                  {timingState === 'upcoming' && (
                    <span className="dp-appt-tl-tag is-upcoming">Upcoming</span>
                  )}
                  {timingState === 'overdue' && (
                    <span className="dp-appt-tl-tag is-overdue">Pending</span>
                  )}
                </div>

                <div className="dp-appt-tl-body">
                  <div className="dp-appt-tl-top">
                    <div className="dp-appt-patient-cell">
                      <span className="dp-appt-avatar">
                        {getInitials(appt.patientName)}
                      </span>
                      <div className="dp-appt-patient-meta">
                        <button
                          type="button"
                          className="dp-patient-btn"
                          onClick={() => onSelectAppointment(appt)}
                        >
                          {appt.patientName}
                        </button>
                        <small>
                          {appt.appointmentNumber || appt.id}
                          {patient?.age ? ` · ${patient.age} yrs` : ''}
                          {patient?.gender && patient.gender !== 'Prefer not to say'
                            ? ` · ${patient.gender}`
                            : ''}
                        </small>
                      </div>
                    </div>

                    <div className="dp-appt-tl-badges">
                      <AppointmentStatusPill status={appt.status} />
                      <AppointmentPriorityPill priority={appt.priority || 'Normal'} />
                    </div>
                  </div>

                  <div className="dp-appt-tl-details">
                    <span>
                      <strong>{appt.appointmentType || appt.type}</strong> ·{' '}
                      {appt.consultationMode || 'In-Person'}
                    </span>
                    <p>{appt.reasonForVisit || 'No consultation reason noted'}</p>
                  </div>

                  <div className="dp-appt-tl-actions">
                    {quick && validNext.includes(quick.status) && (
                      <button
                        type="button"
                        className="dp-mini-btn is-teal"
                        onClick={() => onStatusAction(appt, quick.status)}
                      >
                        <span className="material-symbols-outlined">{quick.icon}</span>
                        {quick.label}
                      </button>
                    )}

                    <button
                      type="button"
                      className="dp-mini-btn"
                      onClick={() => onSelectAppointment(appt)}
                    >
                      <span className="material-symbols-outlined">visibility</span>
                      Details
                    </button>

                    {canReschedule && (
                      <button
                        type="button"
                        className="dp-mini-btn"
                        onClick={() => onReschedule(appt)}
                      >
                        <span className="material-symbols-outlined">event_repeat</span>
                        Reschedule
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
};

export default AppointmentTimelineView;
