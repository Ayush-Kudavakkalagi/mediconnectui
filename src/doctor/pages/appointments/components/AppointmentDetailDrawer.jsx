/* eslint-disable react/prop-types */
import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button } from '../../../../shared/components/ui-elements';
import { formatDate, getInitials } from '../../../../shared/utils/formatters';
import { getDoctorValidNextStatuses } from '../../../services/doctorDataService';
import {
  AppointmentPriorityPill,
  AppointmentStatusPill,
} from './AppointmentStatusPill';

const formatDateTimeStamp = (iso) => {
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

const AppointmentDetailDrawer = ({
  isOpen,
  onClose,
  appointment,
  patientRecord,
  isAuthorizedClinicalAccess = false,
  doctorNotes = [],
  previousVisits = [],
  onSelectPatient,
  onStatusAction,
  onReschedule,
  onCancel,
}) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const patientNotes = useMemo(() => {
    if (!isAuthorizedClinicalAccess || !appointment?.patientId) return [];
    return doctorNotes.filter((n) => n.patientId === appointment.patientId);
  }, [isAuthorizedClinicalAccess, appointment, doctorNotes]);

  const priorCompletedVisit = useMemo(() => {
    if (!isAuthorizedClinicalAccess || !appointment) return null;
    return (
      previousVisits.find(
        (v) =>
          v.id !== appointment.id &&
          v.patientId === appointment.patientId &&
          v.status === 'Completed'
      ) || null
    );
  }, [isAuthorizedClinicalAccess, appointment, previousVisits]);

  if (!isOpen || !appointment) return null;

  const validNext = getDoctorValidNextStatuses(appointment.status);
  const canModify =
    appointment.status !== 'Completed' &&
    appointment.status !== 'Cancelled' &&
    appointment.status !== 'No Show';

  const allergies = Array.isArray(patientRecord?.medicalInfo?.allergies)
    ? patientRecord.medicalInfo.allergies.filter(Boolean)
    : [];
  const conditions = Array.isArray(patientRecord?.medicalInfo?.conditions)
    ? patientRecord.medicalInfo.conditions.filter(Boolean)
    : [];
  const medications = Array.isArray(patientRecord?.medicalInfo?.medications)
    ? patientRecord.medicalInfo.medications.filter(Boolean)
    : [];
  const chartClinicalNotes = patientRecord?.medicalInfo?.clinicalNotes || '';

  const ageGender =
    patientRecord && (patientRecord.age || patientRecord.gender)
      ? [
          patientRecord.age ? `${patientRecord.age} yrs` : '',
          patientRecord.gender && patientRecord.gender !== 'Prefer not to say'
            ? patientRecord.gender
            : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : '—';

  const patientPhone = patientRecord?.phone || appointment.patientPhone || '—';
  const patientPhoto = patientRecord?.personalInfo?.profilePhoto || null;

  const handleStartOrOpenConsultation = () => {
    if (onSelectPatient && appointment.patientId) {
      onSelectPatient(appointment.patientId);
    }
    if (validNext.includes('In Consultation')) {
      onStatusAction(appointment, 'In Consultation');
      return;
    }
    if (appointment.status === 'In Consultation') {
      onClose();
      navigate('/DoctorDashboard/consultations', {
        state: {
          appointmentId: appointment.id,
          patientId: appointment.patientId,
        },
      });
    }
  };

  const handleNavigateWithPatient = (path) => {
    if (onSelectPatient && appointment.patientId) {
      onSelectPatient(appointment.patientId);
    }
    onClose();
    navigate(path, {
      state: {
        patientId: appointment.patientId,
        appointmentId: appointment.id,
      },
    });
  };

  return (
    <div
      className="dp-appt-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Appointment details for ${appointment.appointmentNumber || appointment.id}`}
      onClick={onClose}
    >
      <aside
        className="dp-appt-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dp-appt-drawer-head">
          <div>
            <span className="dp-appt-drawer-kicker">
              Clinical Appointment Details
            </span>
            <h2>{appointment.appointmentNumber || appointment.id}</h2>
          </div>

          <div className="dp-appt-drawer-head-right">
            <AppointmentStatusPill status={appointment.status} />
            <button
              type="button"
              className="hp-modal-close-btn"
              aria-label="Close appointment details"
              onClick={onClose}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        <div className="dp-appt-drawer-body">
          {/* Patient Information */}
          <section className="dp-appt-drawer-section">
            <div className="dp-appt-drawer-sec-head">
              <h3>
                <span className="material-symbols-outlined">person</span>
                Patient Information
              </h3>
              {patientRecord?.bloodGroup && patientRecord.bloodGroup !== 'Unknown' && (
                <Badge tone="blue" icon="bloodtype">
                  {patientRecord.bloodGroup}
                </Badge>
              )}
            </div>

            <div className="dp-appt-drawer-person">
              <span className="dp-appt-avatar is-lg">
                {patientPhoto ? (
                  <img src={patientPhoto} alt={appointment.patientName} />
                ) : (
                  getInitials(appointment.patientName)
                )}
              </span>
              <div>
                <strong>{appointment.patientName}</strong>
                <small>Patient ID: {appointment.patientId || '—'}</small>
              </div>
            </div>

            <div className="dp-appt-drawer-grid">
              <div>
                <span>Age &amp; Gender</span>
                <strong>{ageGender}</strong>
              </div>
              <div>
                <span>Phone Number</span>
                <strong>{patientPhone}</strong>
              </div>
              {patientRecord?.email && (
                <div>
                  <span>Email</span>
                  <strong>{patientRecord.email}</strong>
                </div>
              )}
            </div>
          </section>

          {/* Appointment Information */}
          <section className="dp-appt-drawer-section">
            <div className="dp-appt-drawer-sec-head">
              <h3>
                <span className="material-symbols-outlined">calendar_month</span>
                Appointment Information
              </h3>
              <AppointmentPriorityPill priority={appointment.priority || 'Normal'} />
            </div>

            <div className="dp-appt-drawer-grid">
              <div>
                <span>Appointment ID</span>
                <strong>{appointment.appointmentNumber || appointment.id}</strong>
              </div>
              <div>
                <span>Date &amp; Time</span>
                <strong>
                  {formatDate(appointment.appointmentDate || appointment.date)} ·{' '}
                  {appointment.startTime || appointment.time}
                  {appointment.endTime ? ` – ${appointment.endTime}` : ''}
                </strong>
              </div>
              <div>
                <span>Appointment Type</span>
                <strong>{appointment.appointmentType || appointment.type}</strong>
              </div>
              <div>
                <span>Consultation Mode</span>
                <strong>{appointment.consultationMode || 'In-Person'}</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>{appointment.department}</strong>
              </div>
              <div>
                <span>Assigned Doctor</span>
                <strong>{appointment.doctorName}</strong>
              </div>
              <div className="is-full">
                <span>Consultation Reason</span>
                <strong>{appointment.reasonForVisit || '—'}</strong>
              </div>
              {(appointment.additionalNotes || appointment.notes) && (
                <div className="is-full">
                  <span>Visit Notes</span>
                  <strong>{appointment.additionalNotes || appointment.notes}</strong>
                </div>
              )}
              {appointment.consultationMode === 'Online' && appointment.meetingLink && (
                <div className="is-full">
                  <span>Tele-Consult Link</span>
                  <a
                    href={appointment.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="dp-appt-meeting-link"
                  >
                    {appointment.meetingLink}
                  </a>
                </div>
              )}
            </div>
          </section>

          {/* Clinical Context */}
          <section className="dp-appt-drawer-section">
            <div className="dp-appt-drawer-sec-head">
              <h3>
                <span className="material-symbols-outlined">clinical_notes</span>
                Clinical Context
              </h3>
              {isAuthorizedClinicalAccess && patientRecord && (
                <span className="dp-source-tag">
                  Source: Patient Chart {patientRecord.patientId || patientRecord.id}
                </span>
              )}
            </div>

            {!isAuthorizedClinicalAccess || !patientRecord ? (
              <p className="dp-appt-muted-note">
                Clinical chart details are only displayed for patients directly assigned to your care.
              </p>
            ) : (
              <div className="dp-appt-clinical-stack">
                <div className="dp-appt-clinical-grid">
                  <div
                    className={`dp-appt-clinical-box ${
                      allergies.length > 0 ? 'is-alert' : ''
                    }`.trim()}
                  >
                    <span>Allergies</span>
                    <div className="dp-appt-chip-list">
                      {allergies.length > 0 ? (
                        allergies.map((item) => (
                          <span key={item} className="dp-appt-chip is-danger">
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className="dp-appt-chip-empty">None documented</span>
                      )}
                    </div>
                  </div>

                  <div className="dp-appt-clinical-box">
                    <span>Existing Conditions</span>
                    <div className="dp-appt-chip-list">
                      {conditions.length > 0 ? (
                        conditions.map((item) => (
                          <span key={item} className="dp-appt-chip">
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className="dp-appt-chip-empty">None recorded</span>
                      )}
                    </div>
                  </div>

                  <div className="dp-appt-clinical-box">
                    <span>Current Medications</span>
                    <div className="dp-appt-chip-list">
                      {medications.length > 0 ? (
                        medications.map((item) => (
                          <span key={item} className="dp-appt-chip">
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className="dp-appt-chip-empty">None recorded</span>
                      )}
                    </div>
                  </div>
                </div>

                {priorCompletedVisit && (
                  <div className="dp-appt-context-box">
                    <div className="dp-appt-context-head">
                      <strong>Previous Visit Summary</strong>
                      <span className="dp-source-tag">
                        {priorCompletedVisit.appointmentNumber || priorCompletedVisit.id} ·{' '}
                        {formatDate(
                          priorCompletedVisit.appointmentDate || priorCompletedVisit.date
                        )}
                      </span>
                    </div>
                    <p>
                      {priorCompletedVisit.reasonForVisit}
                      {priorCompletedVisit.additionalNotes
                        ? ` — ${priorCompletedVisit.additionalNotes}`
                        : ''}
                    </p>
                  </div>
                )}

                {(patientNotes.length > 0 || chartClinicalNotes) && (
                  <div className="dp-appt-context-box">
                    <div className="dp-appt-context-head">
                      <strong>Authorized Clinical Notes</strong>
                      <span className="dp-source-tag">Doctor Workspace</span>
                    </div>
                    {chartClinicalNotes && <p>{chartClinicalNotes}</p>}
                    {patientNotes.map((note) => (
                      <div key={note.id} className="dp-appt-note-entry">
                        <div className="dp-appt-note-top">
                          <span>
                            {note.noteType} ({note.id})
                          </span>
                          <Badge tone={note.status === 'Signed' ? 'green' : 'amber'}>
                            {note.status}
                          </Badge>
                        </div>
                        <p>{note.draftSummary || note.chiefComplaint}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Status Lifecycle History */}
          {Array.isArray(appointment.statusHistory) &&
            appointment.statusHistory.length > 0 && (
              <section className="dp-appt-drawer-section">
                <div className="dp-appt-drawer-sec-head">
                  <h3>
                    <span className="material-symbols-outlined">history</span>
                    Lifecycle Audit History
                  </h3>
                </div>
                <div className="dp-appt-history-list">
                  {appointment.statusHistory.map((entry, idx) => (
                    <div
                      key={`${entry.status}-${idx}`}
                      className="dp-appt-history-item"
                    >
                      <AppointmentStatusPill status={entry.status} />
                      <div>
                        <strong>{entry.note}</strong>
                        <small>
                          {formatDateTimeStamp(entry.timestamp)} · by{' '}
                          {entry.by || 'Clinician'}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
        </div>

        {/* Drawer Actions Footer */}
        <div className="dp-appt-drawer-footer">
          <div className="dp-appt-drawer-quick-links">
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="person"
              onClick={() => handleNavigateWithPatient('/DoctorDashboard/patients')}
            >
              View Patient Profile
            </Button>
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="folder_shared"
              onClick={() => handleNavigateWithPatient('/DoctorDashboard/medical-records')}
            >
              View Medical Records
            </Button>
          </div>

          <div className="dp-appt-drawer-primary-actions">
            {validNext.includes('Confirmed') && (
              <Button
                type="button"
                size="sm"
                variant="glass"
                icon="check_circle"
                onClick={() => onStatusAction(appointment, 'Confirmed')}
              >
                Confirm
              </Button>
            )}
            {validNext.includes('Checked In') && (
              <Button
                type="button"
                size="sm"
                variant="glass"
                icon="how_to_reg"
                onClick={() => onStatusAction(appointment, 'Checked In')}
              >
                Check In
              </Button>
            )}
            {(validNext.includes('In Consultation') ||
              appointment.status === 'In Consultation') && (
              <Button
                type="button"
                size="sm"
                variant="primary"
                icon="stethoscope"
                onClick={handleStartOrOpenConsultation}
              >
                {appointment.status === 'In Consultation'
                  ? 'Open Consultation'
                  : 'Start Consultation'}
              </Button>
            )}
            {validNext.includes('Completed') && (
              <Button
                type="button"
                size="sm"
                variant="primary"
                icon="task_alt"
                onClick={() => onStatusAction(appointment, 'Completed')}
              >
                Complete Visit
              </Button>
            )}
            {canModify && (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="glass"
                  icon="event_repeat"
                  onClick={() => {
                    onClose();
                    onReschedule(appointment);
                  }}
                >
                  Reschedule
                </Button>
                {validNext.includes('No Show') && (
                  <Button
                    type="button"
                    size="sm"
                    variant="glass"
                    icon="person_off"
                    onClick={() => onStatusAction(appointment, 'No Show')}
                  >
                    No Show
                  </Button>
                )}
                {validNext.includes('Cancelled') && (
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    icon="cancel"
                    onClick={() => onCancel(appointment)}
                  >
                    Cancel Appointment
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};

export default AppointmentDetailDrawer;
