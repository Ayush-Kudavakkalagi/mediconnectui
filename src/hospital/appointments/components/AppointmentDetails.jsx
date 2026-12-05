/* eslint-disable react/prop-types */
import { Modal } from '../../../shared/components/modals';
import { Button } from '../../../shared/components/ui-elements';
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import AppointmentStatusBadge from './AppointmentStatusBadge';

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

const escapeHtml = (val = '') =>
  String(val)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const AppointmentDetails = ({
  isOpen,
  onClose,
  appointment,
  patientRecord,
  doctorRecord,
  hospitalName = 'MediConnect Partner Hospital',
  onEdit,
  onReschedule,
  onCancel,
}) => {
  if (!appointment) return null;

  const canModify =
    appointment.status !== 'Completed' &&
    appointment.status !== 'Cancelled' &&
    appointment.status !== 'No Show';

  const handlePrint = () => {
    const win = window.open('', '_blank', 'width=760,height=640');
    if (!win) {
      window.print();
      return;
    }

    const html = `<!doctype html>
<html>
  <head>
    <title>${escapeHtml(appointment.appointmentNumber || appointment.id)} - Appointment Slip</title>
    <style>
      body { font-family: Arial, sans-serif; color: #0b2b5c; padding: 28px; line-height: 1.5; }
      h1 { margin: 0 0 4px; font-size: 20px; }
      .sub { color: #4a658d; font-size: 13px; margin-bottom: 18px; }
      .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px 16px; margin-bottom: 14px; }
      .box h3 { margin: 0 0 8px; font-size: 14px; color: #1474e6; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; font-size: 13px; }
      .lbl { color: #5b78a0; font-size: 12px; display: block; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(hospitalName)}</h1>
    <div class="sub">Appointment Confirmation Slip · ${escapeHtml(appointment.appointmentNumber || appointment.id)}</div>
    <div class="box">
      <h3>Appointment Information</h3>
      <div class="grid">
        <div><span class="lbl">Status</span><strong>${escapeHtml(appointment.status)}</strong></div>
        <div><span class="lbl">Priority / Mode</span><strong>${escapeHtml(appointment.priority || 'Normal')} · ${escapeHtml(appointment.consultationMode || 'In-Person')}</strong></div>
        <div><span class="lbl">Date</span><strong>${escapeHtml(formatDate(appointment.appointmentDate || appointment.date))}</strong></div>
        <div><span class="lbl">Time Slot</span><strong>${escapeHtml(appointment.startTime || appointment.time)}${appointment.endTime ? ` – ${escapeHtml(appointment.endTime)}` : ''}</strong></div>
        <div><span class="lbl">Type</span><strong>${escapeHtml(appointment.appointmentType || appointment.type)}</strong></div>
        <div><span class="lbl">Department</span><strong>${escapeHtml(appointment.department)}</strong></div>
      </div>
    </div>
    <div class="box">
      <h3>Patient & Doctor Details</h3>
      <div class="grid">
        <div><span class="lbl">Patient</span><strong>${escapeHtml(appointment.patientName)} (${escapeHtml(appointment.patientId || 'New')})</strong></div>
        <div><span class="lbl">Phone</span><strong>${escapeHtml(patientRecord?.phone || appointment.patientPhone || '—')}</strong></div>
        <div><span class="lbl">Doctor</span><strong>${escapeHtml(appointment.doctorName)}</strong></div>
        <div><span class="lbl">Specialization</span><strong>${escapeHtml(doctorRecord?.specialization || appointment.department)}</strong></div>
      </div>
    </div>
    <div class="box">
      <h3>Visit Notes</h3>
      <p style="margin:0 0 6px;font-size:13px;"><strong>Reason:</strong> ${escapeHtml(appointment.reasonForVisit || '—')}</p>
      <p style="margin:0;font-size:13px;"><strong>Notes:</strong> ${escapeHtml(appointment.additionalNotes || appointment.notes || 'None')}</p>
    </div>
  </body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Appointment ${appointment.appointmentNumber || appointment.id}`}
      icon="calendar_month"
      size="lg"
    >
      <div className="hp-appt-details-stack">
        {/* Appointment Information */}
        <section className="hp-appt-detail-panel">
          <div className="hp-appt-detail-panel-head">
            <h4>Appointment Information</h4>
            <AppointmentStatusBadge status={appointment.status} />
          </div>

          <div className="hp-appt-detail-grid">
            <div>
              <span>Appointment ID</span>
              <strong>{appointment.appointmentNumber || appointment.id}</strong>
            </div>
            <div>
              <span>Date</span>
              <strong>{formatDate(appointment.appointmentDate || appointment.date)}</strong>
            </div>
            <div>
              <span>Time Slot</span>
              <strong>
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
              <span>Priority</span>
              <strong>{appointment.priority || 'Normal'}</strong>
            </div>
          </div>

          {appointment.consultationMode === 'Online' && appointment.meetingLink && (
            <div className="hp-appt-meeting-row">
              <span className="material-symbols-outlined">videocam</span>
              <span>Meeting Link:</span>
              <a href={appointment.meetingLink} target="_blank" rel="noreferrer">
                {appointment.meetingLink}
              </a>
            </div>
          )}
        </section>

        {/* Patient & Doctor Panels */}
        <div className="hp-appt-detail-two-col">
          <section className="hp-appt-detail-panel">
            <div className="hp-appt-detail-panel-head">
              <h4>Patient Information</h4>
            </div>

            <div className="hp-appt-person-cell" style={{ marginBottom: '0.75rem' }}>
              <span className="hp-appt-avatar is-patient is-lg">
                {getInitials(appointment.patientName)}
              </span>
              <div className="hp-appt-person-info">
                <strong>{appointment.patientName}</strong>
                <small>Patient ID: {appointment.patientId || '—'}</small>
              </div>
            </div>

            <div className="hp-appt-detail-grid is-compact">
              <div>
                <span>Age / Gender</span>
                <strong>
                  {patientRecord
                    ? `${patientRecord.age} yrs · ${patientRecord.gender}`
                    : '—'}
                </strong>
              </div>
              <div>
                <span>Contact Number</span>
                <strong>
                  {patientRecord?.phone || appointment.patientPhone || '—'}
                </strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{patientRecord?.email || '—'}</strong>
              </div>
            </div>
          </section>

          <section className="hp-appt-detail-panel">
            <div className="hp-appt-detail-panel-head">
              <h4>Doctor Information</h4>
            </div>

            <div className="hp-appt-person-cell" style={{ marginBottom: '0.75rem' }}>
              <span className="hp-appt-avatar is-doctor is-lg">
                {doctorRecord?.avatar ? (
                  <img src={doctorRecord.avatar} alt={appointment.doctorName} />
                ) : (
                  getInitials(appointment.doctorName)
                )}
              </span>
              <div className="hp-appt-person-info">
                <strong>{appointment.doctorName}</strong>
                <small>{doctorRecord?.qualification || 'MediConnect Specialist'}</small>
              </div>
            </div>

            <div className="hp-appt-detail-grid is-compact">
              <div>
                <span>Specialization</span>
                <strong>
                  {doctorRecord?.specialization || appointment.department}
                </strong>
              </div>
              <div>
                <span>Department</span>
                <strong>{appointment.department}</strong>
              </div>
            </div>
          </section>
        </div>

        {/* Additional Information & Status History */}
        <section className="hp-appt-detail-panel">
          <div className="hp-appt-detail-panel-head">
            <h4>Additional Information &amp; Audit History</h4>
          </div>

          <div className="hp-appt-detail-grid">
            <div>
              <span>Reason for Visit</span>
              <strong>{appointment.reasonForVisit || '—'}</strong>
            </div>
            <div>
              <span>Additional Notes</span>
              <strong>{appointment.additionalNotes || appointment.notes || 'None'}</strong>
            </div>
            <div>
              <span>Booked On</span>
              <strong>{formatDateTimeStamp(appointment.createdAt)}</strong>
            </div>
            <div>
              <span>Last Updated</span>
              <strong>{formatDateTimeStamp(appointment.updatedAt)}</strong>
            </div>
          </div>

          {Array.isArray(appointment.statusHistory) &&
            appointment.statusHistory.length > 0 && (
              <div className="hp-appt-history-list">
                <h5>Lifecycle Timeline</h5>
                {appointment.statusHistory.map((entry, idx) => (
                  <div key={`${entry.status}-${idx}`} className="hp-appt-history-item">
                    <AppointmentStatusBadge status={entry.status} />
                    <div className="hp-appt-history-body">
                      <strong>{entry.note}</strong>
                      <small>
                        {formatDateTimeStamp(entry.timestamp)} · by{' '}
                        {entry.by || 'Hospital Admin'}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </section>

        {/* Actions Footer */}
        <div className="hp-modal-actions">
          <Button type="button" variant="glass" icon="print" onClick={handlePrint}>
            Print Details
          </Button>
          {canModify && (
            <>
              <Button
                type="button"
                variant="glass"
                icon="event_repeat"
                onClick={() => {
                  onClose();
                  onReschedule(appointment);
                }}
              >
                Reschedule
              </Button>
              <Button
                type="button"
                variant="glass"
                icon="edit"
                onClick={() => {
                  onClose();
                  onEdit(appointment);
                }}
              >
                Edit
              </Button>
              <Button
                type="button"
                variant="danger"
                icon="cancel"
                onClick={() => {
                  onClose();
                  onCancel(appointment);
                }}
              >
                Cancel
              </Button>
            </>
          )}
          <Button type="button" variant="primary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AppointmentDetails;
