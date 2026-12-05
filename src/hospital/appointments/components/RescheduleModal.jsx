/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../../shared/components/modals';
import { Button } from '../../../shared/components/ui-elements';
import { AlertMessage } from '../../../shared/components/feedback';
import {
  FormDatePicker,
  FormInput,
} from '../../../shared/components/formelements';
import { formatDate } from '../../../shared/utils/formatters';
import {
  formatLocalIsoDate,
  generateDoctorTimeSlots,
  getDoctorSlotAvailabilityReason,
} from '../../../shared/services/hospitalAppointmentService';

const RescheduleModal = ({
  isOpen,
  onClose,
  appointment,
  doctors = [],
  appointments = [],
  onConfirmReschedule,
}) => {
  const [nextDate, setNextDate] = useState(formatLocalIsoDate());
  const [selectedStart, setSelectedStart] = useState('');
  const [selectedEnd, setSelectedEnd] = useState('');
  const [reason, setReason] = useState('');
  const [confirmStep, setConfirmStep] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen || !appointment) return;
    setNextDate(appointment.appointmentDate || appointment.date || formatLocalIsoDate());
    setSelectedStart('');
    setSelectedEnd('');
    setReason('');
    setConfirmStep(false);
    setErrorMsg('');
  }, [isOpen, appointment]);

  const doctor = useMemo(() => {
    if (!appointment) return null;
    return (
      doctors.find(
        (d) =>
          d.id === appointment.doctorId ||
          d.name.toLowerCase() === String(appointment.doctorName || '').toLowerCase()
      ) || null
    );
  }, [appointment, doctors]);

  const unavailableReason = useMemo(() => {
    if (!doctor || !nextDate) return '';
    return getDoctorSlotAvailabilityReason(doctor, nextDate);
  }, [doctor, nextDate]);

  const slots = useMemo(() => {
    if (!doctor || !nextDate || !appointment) return [];
    return generateDoctorTimeSlots({
      doctor,
      dateStr: nextDate,
      appointments,
      excludeAppointmentId: appointment.id,
    });
  }, [doctor, nextDate, appointments, appointment]);

  if (!appointment) return null;

  const handleProceed = () => {
    if (!nextDate) {
      setErrorMsg('Please choose a new appointment date.');
      return;
    }
    if (!selectedStart) {
      setErrorMsg('Please select an available time slot.');
      return;
    }
    setErrorMsg('');
    setConfirmStep(true);
  };

  const handleFinalize = () => {
    const ok = onConfirmReschedule(appointment.id, {
      appointmentDate: nextDate,
      startTime: selectedStart,
      endTime: selectedEnd,
      reason: reason.trim(),
    });
    if (ok) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Reschedule ${appointment.appointmentNumber || appointment.id}`}
      icon="event_repeat"
    >
      <div className="hp-appt-resched-stack">
        <div className="hp-appt-detail-panel">
          <div className="hp-appt-detail-panel-head">
            <h4>Current Appointment Schedule</h4>
          </div>
          <div className="hp-appt-detail-grid is-compact">
            <div>
              <span>Patient</span>
              <strong>{appointment.patientName}</strong>
            </div>
            <div>
              <span>Doctor</span>
              <strong>{appointment.doctorName}</strong>
            </div>
            <div>
              <span>Current Date &amp; Time</span>
              <strong>
                {formatDate(appointment.appointmentDate || appointment.date)} ·{' '}
                {appointment.startTime || appointment.time}
              </strong>
            </div>
          </div>
        </div>

        <FormDatePicker
          id="reschedDate"
          label="Select New Date *"
          value={nextDate}
          onChange={(e) => {
            setNextDate(e.target.value);
            setSelectedStart('');
            setSelectedEnd('');
            setConfirmStep(false);
            setErrorMsg('');
          }}
        />

        <div className="hp-form-group">
          <label className="hp-form-label">Available Doctor Slots *</label>
          {!doctor || unavailableReason ? (
            <AlertMessage type="error">
              {unavailableReason || 'Doctor is currently unavailable for rescheduling.'}
            </AlertMessage>
          ) : (
            <div className="hp-appt-slots-grid">
              {slots.map((slot) => {
                const isPicked = selectedStart === slot.startTime;
                return (
                  <button
                    key={slot.startTime}
                    type="button"
                    disabled={!slot.available}
                    className={`hp-appt-slot-chip ${isPicked ? 'is-selected' : ''} ${
                      !slot.available ? 'is-booked' : ''
                    }`.trim()}
                    onClick={() => {
                      setSelectedStart(slot.startTime);
                      setSelectedEnd(slot.endTime);
                      setConfirmStep(false);
                      setErrorMsg('');
                    }}
                  >
                    <span>{slot.startTime}</span>
                    {!slot.available && <small>Booked</small>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <FormInput
          id="reschedReason"
          label="Reschedule Note / Reason (Optional)"
          icon="notes"
          placeholder="e.g. Patient requested afternoon slot"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />

        {errorMsg && <AlertMessage type="error">{errorMsg}</AlertMessage>}

        {confirmStep && (
          <AlertMessage type="info">
            Confirm moving <strong>{appointment.patientName}</strong> to{' '}
            <strong>
              {formatDate(nextDate)} at {selectedStart}
            </strong>
            ? Previous slot history will be preserved.
          </AlertMessage>
        )}

        <div className="hp-modal-actions">
          <Button type="button" variant="glass" onClick={onClose}>
            Cancel
          </Button>
          {!confirmStep ? (
            <Button
              type="button"
              variant="primary"
              icon="event_repeat"
              onClick={handleProceed}
            >
              Review &amp; Reschedule
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              icon="check_circle"
              onClick={handleFinalize}
            >
              Confirm New Schedule
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default RescheduleModal;
