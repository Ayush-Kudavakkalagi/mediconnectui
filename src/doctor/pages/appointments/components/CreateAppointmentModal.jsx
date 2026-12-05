/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../../../shared/components/modals';
import { Badge, Button } from '../../../../shared/components/ui-elements';
import { AlertMessage } from '../../../../shared/components/feedback';
import {
  FormDatePicker,
  FormInput,
  FormSelect,
  FormTextarea,
  SearchInput,
} from '../../../../shared/components/formelements';
import {
  APPOINTMENT_PRIORITIES,
  APPOINTMENT_TYPES,
  CONSULTATION_MODES,
  formatLocalIsoDate,
  generateDoctorTimeSlots,
  getDoctorSlotAvailabilityReason,
  INACTIVE_SLOT_STATUSES,
  parseTimeToMinutes,
} from '../../../../shared/services/hospitalAppointmentService';

const CreateAppointmentModal = ({
  isOpen,
  onClose,
  initialDate = '',
  activeDoctor,
  patients = [],
  appointments = [],
  departments = [],
  onCreateAppointment,
}) => {
  const todayIso = formatLocalIsoDate();

  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(todayIso);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [appointmentType, setAppointmentType] = useState('General Consultation');
  const [consultationMode, setConsultationMode] = useState('In-Person');
  const [department, setDepartment] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [reasonForVisit, setReasonForVisit] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [initialStatus, setInitialStatus] = useState('Confirmed');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const activePatients = useMemo(
    () => patients.filter((p) => p.status !== 'Inactive'),
    [patients]
  );

  useEffect(() => {
    if (!isOpen) return;
    const safeDate =
      initialDate && initialDate >= todayIso ? initialDate : todayIso;
    const defaultPatient = activePatients[0];
    const defaultDept =
      activeDoctor?.department ||
      activeDoctor?.specialization ||
      departments[0] ||
      'General Medicine';

    setPatientSearch('');
    setSelectedPatientId(defaultPatient?.id || '');
    setAppointmentDate(safeDate);
    setStartTime('');
    setEndTime('');
    setAppointmentType('General Consultation');
    setConsultationMode('In-Person');
    setDepartment(defaultDept);
    setPriority('Normal');
    setReasonForVisit('');
    setAdditionalNotes('');
    setMeetingLink('');
    setInitialStatus('Confirmed');
    setErrors({});
    setSubmitError('');
  }, [isOpen, initialDate, todayIso, activePatients, activeDoctor, departments]);

  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return activePatients;
    return activePatients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        String(p.id || '').toLowerCase().includes(q) ||
        String(p.phone || '').toLowerCase().includes(q)
    );
  }, [activePatients, patientSearch]);

  const selectedPatient = useMemo(
    () => activePatients.find((p) => p.id === selectedPatientId) || null,
    [activePatients, selectedPatientId]
  );

  const departmentOptions = useMemo(() => {
    const set = new Set(departments);
    if (activeDoctor?.department) set.add(activeDoctor.department);
    if (activeDoctor?.specialization) set.add(activeDoctor.specialization);
    return Array.from(set);
  }, [departments, activeDoctor]);

  const scheduleUnavailableReason = useMemo(() => {
    if (!activeDoctor || !appointmentDate) return '';
    if (appointmentDate < todayIso) {
      return 'Appointments cannot be scheduled in the past.';
    }
    return getDoctorSlotAvailabilityReason(activeDoctor, appointmentDate);
  }, [activeDoctor, appointmentDate, todayIso]);

  const availableSlots = useMemo(() => {
    if (!activeDoctor || !appointmentDate || appointmentDate < todayIso) {
      return [];
    }
    const rawSlots = generateDoctorTimeSlots({
      doctor: activeDoctor,
      dateStr: appointmentDate,
      appointments,
    });

    if (appointmentDate !== todayIso) return rawSlots;

    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    return rawSlots.map((slot) => {
      const slotMins = parseTimeToMinutes(slot.startTime);
      if (slotMins <= currentMins) {
        return {
          ...slot,
          available: false,
          pastSlot: true,
        };
      }
      return slot;
    });
  }, [activeDoctor, appointmentDate, todayIso, appointments]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');
    const nextErrors = {};

    if (!selectedPatient) {
      nextErrors.patientId = 'Please select a registered patient.';
    }
    if (!appointmentDate) {
      nextErrors.appointmentDate = 'Appointment date is required.';
    } else if (appointmentDate < todayIso) {
      nextErrors.appointmentDate = 'Cannot schedule an appointment on a past date.';
    }

    if (!department) {
      nextErrors.department = 'Department / specialization is required.';
    }

    if (scheduleUnavailableReason) {
      nextErrors.slot = scheduleUnavailableReason;
    } else if (!startTime) {
      nextErrors.slot = 'Please select an available time slot.';
    } else {
      const pickedSlot = availableSlots.find((s) => s.startTime === startTime);
      if (!pickedSlot || !pickedSlot.available) {
        nextErrors.slot = pickedSlot?.pastSlot
          ? 'Selected time has already passed today. Choose a future slot.'
          : 'Selected time slot is already booked.';
      }
    }

    if (!reasonForVisit.trim()) {
      nextErrors.reasonForVisit = 'Consultation reason is required.';
    }

    if (selectedPatient && appointmentDate && startTime) {
      const duplicatePatient = appointments.find(
        (appt) =>
          !INACTIVE_SLOT_STATUSES.has(appt.status) &&
          appt.patientId === selectedPatient.id &&
          (appt.appointmentDate || appt.date) === appointmentDate &&
          (appt.startTime || appt.time) === startTime
      );
      if (duplicatePatient) {
        nextErrors.slot = `${selectedPatient.name} already has an active appointment at ${startTime} on this date.`;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const matchedSlot = availableSlots.find((s) => s.startTime === startTime);

    const payload = {
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      patientPhone: selectedPatient.phone || '',
      doctorId: activeDoctor?.id || '',
      doctorName: activeDoctor?.name || 'Attending Physician',
      department,
      appointmentDate,
      date: appointmentDate,
      startTime,
      endTime: endTime || matchedSlot?.endTime || '',
      time: startTime,
      appointmentType,
      type: appointmentType,
      consultationMode,
      priority,
      meetingLink:
        consultationMode === 'Online'
          ? meetingLink.trim() ||
            `https://meet.mediconnect.health/${(activeDoctor?.id || 'doc').toLowerCase()}-${Date.now().toString().slice(-4)}`
          : '',
      reasonForVisit: reasonForVisit.trim(),
      additionalNotes: additionalNotes.trim(),
      notes: additionalNotes.trim(),
      status: initialStatus,
    };

    const res = onCreateAppointment(payload);
    if (res?.ok) {
      onClose();
    } else if (res?.error) {
      setSubmitError(res.error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule New Appointment"
      icon="calendar_add_on"
      size="lg"
    >
      <form className="dp-appt-modal-form" onSubmit={handleSubmit} noValidate>
        {activeDoctor && (
          <div className="dp-appt-doc-context-strip">
            <div>
              <span>Attending Physician</span>
              <strong>{activeDoctor.name}</strong>
            </div>
            <div>
              <span>Specialization</span>
              <strong>{activeDoctor.specialization || activeDoctor.department}</strong>
            </div>
            <div>
              <span>Availability</span>
              <Badge
                tone={
                  activeDoctor.availability === 'Available'
                    ? 'green'
                    : activeDoctor.availability === 'Busy'
                      ? 'amber'
                      : 'red'
                }
              >
                {activeDoctor.availability || 'Available'}
              </Badge>
            </div>
          </div>
        )}

        {/* Patient Selection */}
        <section className="dp-appt-form-section">
          <h4>1. Patient Selection</h4>
          <div className="dp-appt-form-grid-2">
            <SearchInput
              id="docBookingPatientSearch"
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
              placeholder="Filter patients by name, ID, phone..."
            />
            <FormSelect
              id="docBookingPatient"
              icon="person"
              value={selectedPatientId}
              placeholder="Select Patient *"
              options={filteredPatients.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.id})${p.phone ? ` · ${p.phone}` : ''}`,
              }))}
              onChange={(e) => {
                setSelectedPatientId(e.target.value);
                setErrors((prev) => ({ ...prev, patientId: '' }));
              }}
              error={errors.patientId}
            />
          </div>
        </section>

        {/* Schedule & Slot Picker */}
        <section className="dp-appt-form-section">
          <h4>2. Date, Department &amp; Time Slot</h4>
          <div className="dp-appt-form-grid-3">
            <FormDatePicker
              id="docBookingDate"
              label="Appointment Date *"
              min={todayIso}
              value={appointmentDate}
              onChange={(e) => {
                setAppointmentDate(e.target.value);
                setStartTime('');
                setEndTime('');
                setErrors((prev) => ({ ...prev, appointmentDate: '', slot: '' }));
              }}
              error={errors.appointmentDate}
            />

            <FormSelect
              id="docBookingDept"
              label="Department / Specialization *"
              icon="domain"
              value={department}
              options={departmentOptions}
              onChange={(e) => {
                setDepartment(e.target.value);
                setErrors((prev) => ({ ...prev, department: '' }));
              }}
              error={errors.department}
            />

            <FormSelect
              id="docBookingStatus"
              label="Initial Status"
              icon="check_circle"
              value={initialStatus}
              options={['Scheduled', 'Confirmed']}
              onChange={(e) => setInitialStatus(e.target.value)}
            />
          </div>

          <div className="hp-form-group">
            <label className="hp-form-label">Available Time Slot *</label>
            {scheduleUnavailableReason ? (
              <AlertMessage type="error">{scheduleUnavailableReason}</AlertMessage>
            ) : availableSlots.length === 0 ? (
              <AlertMessage type="info">
                No bookable time slots are configured for this date.
              </AlertMessage>
            ) : (
              <div
                className="dp-appt-slots-grid"
                role="listbox"
                aria-label="Available doctor appointment slots"
              >
                {availableSlots.map((slot) => {
                  const isPicked = startTime === slot.startTime;
                  return (
                    <button
                      key={slot.startTime}
                      type="button"
                      disabled={!slot.available}
                      aria-selected={isPicked}
                      className={`dp-appt-slot-chip ${isPicked ? 'is-selected' : ''} ${
                        !slot.available ? 'is-booked' : ''
                      }`.trim()}
                      title={
                        slot.available
                          ? slot.label
                          : slot.pastSlot
                            ? 'Time slot already passed'
                            : `Booked (${slot.conflictId})`
                      }
                      onClick={() => {
                        setStartTime(slot.startTime);
                        setEndTime(slot.endTime);
                        setErrors((prev) => ({ ...prev, slot: '' }));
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
            {errors.slot && <p className="hp-form-error">{errors.slot}</p>}
          </div>
        </section>

        {/* Visit Details */}
        <section className="dp-appt-form-section">
          <h4>3. Visit Details</h4>
          <div className="dp-appt-form-grid-3">
            <FormSelect
              id="docBookingType"
              label="Appointment Type *"
              icon="medical_services"
              value={appointmentType}
              options={APPOINTMENT_TYPES}
              onChange={(e) => {
                const nextType = e.target.value;
                setAppointmentType(nextType);
                if (nextType === 'Online Consultation') {
                  setConsultationMode('Online');
                }
              }}
            />

            <FormSelect
              id="docBookingMode"
              label="Consultation Mode"
              icon="videocam"
              value={consultationMode}
              options={CONSULTATION_MODES}
              onChange={(e) => setConsultationMode(e.target.value)}
            />

            <FormSelect
              id="docBookingPriority"
              label="Priority"
              icon="priority_high"
              value={priority}
              options={APPOINTMENT_PRIORITIES}
              onChange={(e) => setPriority(e.target.value)}
            />
          </div>

          {consultationMode === 'Online' && (
            <FormInput
              id="docBookingLink"
              label="Online Meeting Link (Optional)"
              icon="link"
              placeholder="Auto-generated if left blank"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
            />
          )}

          <FormInput
            id="docBookingReason"
            label="Consultation Reason *"
            icon="clinical_notes"
            placeholder="Primary symptom, diagnostic review, or follow-up agenda"
            value={reasonForVisit}
            onChange={(e) => {
              setReasonForVisit(e.target.value);
              setErrors((prev) => ({ ...prev, reasonForVisit: '' }));
            }}
            error={errors.reasonForVisit}
          />

          <FormTextarea
            id="docBookingNotes"
            label="Clinical Preparation Notes"
            placeholder="Optional instructions, tests to review, or arrival notes..."
            value={additionalNotes}
            onChange={(e) => setAdditionalNotes(e.target.value)}
          />
        </section>

        {submitError && <AlertMessage type="error">{submitError}</AlertMessage>}

        <div className="hp-modal-actions">
          <Button type="button" variant="glass" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" icon="check_circle">
            Create Appointment
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateAppointmentModal;
