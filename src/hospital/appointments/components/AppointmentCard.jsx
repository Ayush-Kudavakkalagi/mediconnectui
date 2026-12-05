/* eslint-disable react/prop-types */
import AppointmentStatusBadge from './AppointmentStatusBadge';
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import { getValidNextStatuses } from '../../../shared/services/hospitalAppointmentService';

const NEXT_PRIMARY_ACTION = {
  Scheduled: { status: 'Confirmed', label: 'Confirm', icon: 'check_circle' },
  Confirmed: { status: 'Checked In', label: 'Check In', icon: 'how_to_reg' },
  'Checked In': { status: 'In Consultation', label: 'Start Consult', icon: 'stethoscope' },
  'In Consultation': { status: 'Completed', label: 'Complete', icon: 'task_alt' },
};

const AppointmentCard = ({
  appointment,
  patientRecord,
  doctorRecord,
  onViewDetails,
  onEdit,
  onReschedule,
  onStatusAction,
  onCancel,
}) => {
  const validNext = getValidNextStatuses(appointment.status);
  const canModify =
    appointment.status !== 'Completed' &&
    appointment.status !== 'Cancelled' &&
    appointment.status !== 'No Show';
  const primaryNext = NEXT_PRIMARY_ACTION[appointment.status];
  const phone = patientRecord?.phone || appointment.patientPhone || 'No phone on file';
  const specialization =
    doctorRecord?.specialization || appointment.department || 'General';

  return (
    <article className="hp-appt-mobile-card hp-glass-card">
      <div className="hp-appt-mobile-top">
        <div>
          <span className="hp-appt-id-chip">
            {appointment.appointmentNumber || appointment.id}
          </span>
          {appointment.priority && appointment.priority !== 'Normal' && (
            <span
              className={`hp-appt-priority-pill is-${appointment.priority.toLowerCase()}`}
            >
              {appointment.priority}
            </span>
          )}
        </div>
        <AppointmentStatusBadge status={appointment.status} />
      </div>

      <div className="hp-appt-mobile-entities">
        <div className="hp-appt-entity-row">
          <div className="hp-appt-avatar is-patient">
            {getInitials(appointment.patientName)}
          </div>
          <div className="hp-appt-entity-text">
            <strong>{appointment.patientName}</strong>
            <small>
              {appointment.patientId || 'Walk-in'} · {phone}
            </small>
          </div>
        </div>

        <div className="hp-appt-entity-row">
          <div className="hp-appt-avatar is-doctor">
            {doctorRecord?.avatar ? (
              <img src={doctorRecord.avatar} alt={appointment.doctorName} />
            ) : (
              getInitials(appointment.doctorName)
            )}
          </div>
          <div className="hp-appt-entity-text">
            <strong>{appointment.doctorName}</strong>
            <small>
              {appointment.department} · {specialization}
            </small>
          </div>
        </div>
      </div>

      <div className="hp-appt-mobile-meta">
        <span>
          <span className="material-symbols-outlined" aria-hidden="true">
            calendar_today
          </span>
          {formatDate(appointment.appointmentDate || appointment.date)}
        </span>
        <span>
          <span className="material-symbols-outlined" aria-hidden="true">
            schedule
          </span>
          {appointment.startTime || appointment.time}
        </span>
        <span>
          <span className="material-symbols-outlined" aria-hidden="true">
            {appointment.consultationMode === 'Online' ? 'videocam' : 'local_hospital'}
          </span>
          {appointment.appointmentType || appointment.type}
        </span>
      </div>

      <div className="hp-appt-mobile-actions">
        <button
          type="button"
          className="hp-btn hp-btn-glass hp-btn-sm"
          onClick={() => onViewDetails(appointment)}
        >
          <span className="material-symbols-outlined">visibility</span>
          Details
        </button>

        {primaryNext && validNext.includes(primaryNext.status) && (
          <button
            type="button"
            className="hp-btn hp-btn-primary hp-btn-sm"
            onClick={() => onStatusAction(appointment, primaryNext.status)}
          >
            <span className="material-symbols-outlined">{primaryNext.icon}</span>
            {primaryNext.label}
          </button>
        )}

        {canModify && (
          <>
            <button
              type="button"
              className="hp-btn hp-btn-glass hp-btn-sm"
              onClick={() => onReschedule(appointment)}
            >
              <span className="material-symbols-outlined">event_repeat</span>
              Reschedule
            </button>
            <button
              type="button"
              className="hp-btn hp-btn-glass hp-btn-sm"
              onClick={() => onEdit(appointment)}
            >
              <span className="material-symbols-outlined">edit</span>
              Edit
            </button>
          </>
        )}

        {validNext.includes('Cancelled') && (
          <button
            type="button"
            className="hp-btn hp-btn-danger hp-btn-sm"
            onClick={() => onCancel(appointment)}
          >
            <span className="material-symbols-outlined">cancel</span>
            Cancel
          </button>
        )}
      </div>
    </article>
  );
};

export default AppointmentCard;
