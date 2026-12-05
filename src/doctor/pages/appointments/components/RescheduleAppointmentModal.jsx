/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../../../shared/components/modals';
import { Button } from '../../../../shared/components/ui-elements';
import { AlertMessage } from '../../../../shared/components/feedback';
import {
  FormDatePicker,
  FormInput,
} from '../../../../shared/components/formelements';
import { formatDate } from '../../../../shared/utils/formatters';
import {
  formatLocalIsoDate,
  generateDoctorTimeSlots,
  getDoctorSlotAvailabilityReason,
  parseTimeToMinutes,
} from '../../../../shared/services/hospitalAppointmentService';

const RescheduleAppointmentModal = ({
  isOpen,
  onClose,
  appointment,
  activeDoctor,
  appointments = [],
  onConfirmReschedule,
}) => {
  const todayIso = formatLocalIsoDate();
  const [nextDate, setNextDate] = useState(todayIso);
  const [selectedStart, setSelectedStart] = useState('');
  const [selectedEnd, setSelectedEnd] = useState('');
  const [reason, setReason] = useState('');
  const [confirmStep, setConfirmStep] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen || !appointment) return;
    const origDate = appointment.appointmentDate || appointment.date || todayIso;
    setNextDate(origDate < todayIso ? todayIso : origDate);
    setSelectedStart('');
    setSelectedEnd('');
    setReason('');
    setConfirmStep(false);
    setErrorMsg('');
  }, [isOpen, appointment, todayIso]);

  const unavailableReason = useMemo(() => {
    if (!activeDoctor || !nextDate) return '';
    if (nextDate < todayIso) {
      return 'Cannot reschedule to a past date.';
    }
    return getDoctorSlotAvailabilityReason(activeDoctor, nextDate);
  }, [activeDoctor, nextDate, todayIso]);

  const slots = useMemo(() => {
    if (!activeDoctor || !nextDate || !appointment || nextDate < todayIso) return [];
    const raw = generateDoctorTimeSlots({
      doctor: activeDoctor,
      dateStr: nextDate,
      appointments,
      excludeAppointmentId: appointment.id,
    });
    if (nextDate !== todayIso) return raw;

    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    return raw.map((slot) =>
      parseTimeToMinutes(slot.startTime) <= currentMins
        ? { ...slot, available: false, pastSlot: true }
        : slot
    );
  }, [activeDoctor, nextDate, todayIso, appointments, appointment]);

  if (!appointment) return null;

  const handleProceed = () => {
    if (!nextDate || nextDate < todayIso) {
      setErrorMsg('Please select today or a future date.');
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
    const res = onConfirmReschedule(appointment.id, {
      appointmentDate: nextDate,
      startTime: selectedStart,
      endTime: selectedEnd,
      reason: reason.trim(),
    });
    if (res?.ok) {
      onClose();
    } else if (res?.error) {
      setErrorMsg(res.error);
      setConfirmStep(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Reschedule ${appointment.appointmentNumber || appointment.id}`}
      icon="event_repeat"
    >
      <div className="dp-appt-resched-stack">
        <div className="dp-appt-resched-summary">
          <div>
            <span>Patient</span>
            <strong>{appointment.patientName}</strong>
          </div>
          <div>
            <span>Current Schedule</span>
            <strong>
              {formatDate(appointment.appointmentDate || appointment.date)} ·{' '}
              {appointment.startTime || appointment.time}
            </strong>
          </div>
        </div>

        <FormDatePicker
          id="docReschedDate"
          label="New Appointment Date *"
          min={todayIso}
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
          <label className="hp-form-label">Available Time Slots *</label>
          {!activeDoctor || unavailableReason ? (
            <AlertMessage type="error">
              {unavailableReason || 'Doctor schedule is currently unavailable.'}
            </AlertMessage>
          ) : slots.length === 0 ? (
            <AlertMessage type="info">
              No available slots configured for this date.
            </AlertMessage>
          ) : (
            <div className="dp-appt-slots-grid">
              {slots.map((slot) => {
                const isPicked = selectedStart === slot.startTime;
                return (
                  <button
                    key={slot.startTime}
                    type="button"
                    disabled={!slot.available}
                    className={`dp-appt-slot-chip ${isPicked ? 'is-selected' : ''} ${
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
                    {!slot.available && (
                      <small>{slot.pastSlot ? 'Passed' : 'Booked'}</small>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <FormInput
          id="docReschedReason"
          label="Reschedule Reason (Optional)"
          icon="notes"
          placeholder="e.g. Patient requested afternoon consultation"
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
            ? Status audit history will be preserved.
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
              Review Schedule
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              icon="check_circle"
              onClick={handleFinalize}
            >
              Confirm Reschedule
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default RescheduleAppointmentModal;
