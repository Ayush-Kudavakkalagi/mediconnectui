/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../../shared/components/modals';
import { Badge, Button } from '../../../shared/components/ui-elements';
import { AlertMessage } from '../../../shared/components/feedback';
import {
  FormDatePicker,
  FormInput,
  FormSelect,
  FormTextarea,
  SearchInput,
} from '../../../shared/components/formelements';
import {
  APPOINTMENT_PRIORITIES,
  APPOINTMENT_TYPES,
  CONSULTATION_MODES,
  formatLocalIsoDate,
  generateDoctorTimeSlots,
  getDoctorSlotAvailabilityReason,
} from '../../../shared/services/hospitalAppointmentService';
import { isValidEmail, isValidPhone } from '../../../shared/utils/validators';

const availToneMap = {
  Available: 'green',
  'In Consultation': 'blue',
  'On Leave': 'amber',
};

const emptyNewPatient = {
  name: '',
  phone: '',
  email: '',
  age: '',
  gender: 'Male',
  bloodGroup: 'O+',
  ward: 'General OPD',
};

const NewAppointmentModal = ({
  isOpen,
  onClose,
  editingAppointment = null,
  initialDate = '',
  initialPatientId = '',
  patients = [],
  doctors = [],
  departments = [],
  appointments = [],
  onCreatePatient,
  onSaveAppointment,
}) => {
  const isEditMode = Boolean(editingAppointment);

  const [patientMode, setPatientMode] = useState('existing');
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [newPatient, setNewPatient] = useState(emptyNewPatient);

  const [department, setDepartment] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(formatLocalIsoDate());
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [appointmentType, setAppointmentType] = useState('General Consultation');
  const [consultationMode, setConsultationMode] = useState('In-Person');
  const [priority, setPriority] = useState('Normal');
  const [meetingLink, setMeetingLink] = useState('');
  const [reasonForVisit, setReasonForVisit] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setPatientSearch('');

    if (editingAppointment) {
      setPatientMode('existing');
      setSelectedPatientId(editingAppointment.patientId || patients[0]?.id || '');
      setNewPatient(emptyNewPatient);
      setDepartment(editingAppointment.department || departments[0] || 'Cardiology');
      setDoctorId(editingAppointment.doctorId || '');
      setAppointmentDate(
        editingAppointment.appointmentDate || editingAppointment.date || formatLocalIsoDate()
      );
      setStartTime(editingAppointment.startTime || editingAppointment.time || '');
      setEndTime(editingAppointment.endTime || '');
      setAppointmentType(
        editingAppointment.appointmentType || editingAppointment.type || 'General Consultation'
      );
      setConsultationMode(editingAppointment.consultationMode || 'In-Person');
      setPriority(editingAppointment.priority || 'Normal');
      setMeetingLink(editingAppointment.meetingLink || '');
      setReasonForVisit(editingAppointment.reasonForVisit || '');
      setAdditionalNotes(
        editingAppointment.additionalNotes || editingAppointment.notes || ''
      );
    } else {
      const defaultDept = departments[0] || 'Cardiology';
      const matchingDocs = doctors.filter(
        (d) =>
          (d.department || d.specialization) === defaultDept &&
          d.active &&
          d.availability !== 'On Leave'
      );
      const firstDoc =
        matchingDocs[0] ||
        doctors.find((d) => (d.department || d.specialization) === defaultDept) ||
        doctors[0];

      const defaultActivePatient =
        patients.find((p) => p.id === initialPatientId) ||
        patients.find((p) => p.status !== 'Inactive') ||
        patients[0];

      setPatientMode('existing');
      setSelectedPatientId(defaultActivePatient?.id || '');
      setNewPatient(emptyNewPatient);
      setDepartment(defaultDept);
      setDoctorId(firstDoc?.id || '');
      setAppointmentDate(initialDate || formatLocalIsoDate());
      setStartTime('');
      setEndTime('');
      setAppointmentType('General Consultation');
      setConsultationMode('In-Person');
      setPriority('Normal');
      setMeetingLink('');
      setReasonForVisit('');
      setAdditionalNotes('');
    }
  }, [isOpen, editingAppointment, initialDate, initialPatientId, patients, doctors, departments]);

  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        String(p.phone || '').toLowerCase().includes(q)
    );
  }, [patients, patientSearch]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const departmentDoctors = useMemo(() => {
    if (!department) return doctors;
    return doctors.filter(
      (d) => (d.department || d.specialization) === department
    );
  }, [doctors, department]);

  const selectedDoctor = useMemo(
    () =>
      departmentDoctors.find((d) => d.id === doctorId) ||
      doctors.find((d) => d.id === doctorId) ||
      null,
    [departmentDoctors, doctors, doctorId]
  );

  const slotUnavailableReason = useMemo(
    () =>
      selectedDoctor && appointmentDate
        ? getDoctorSlotAvailabilityReason(selectedDoctor, appointmentDate)
        : '',
    [selectedDoctor, appointmentDate]
  );

  const availableSlots = useMemo(
    () =>
      generateDoctorTimeSlots({
        doctor: selectedDoctor,
        dateStr: appointmentDate,
        appointments,
        excludeAppointmentId: editingAppointment?.id || null,
      }),
    [selectedDoctor, appointmentDate, appointments, editingAppointment]
  );

  const handleDepartmentChange = (nextDept) => {
    setDepartment(nextDept);
    const docsForDept = doctors.filter(
      (d) => (d.department || d.specialization) === nextDept
    );
    const preferred =
      docsForDept.find((d) => d.active && d.availability !== 'On Leave') ||
      docsForDept[0] ||
      null;
    setDoctorId(preferred?.id || '');
    setStartTime('');
    setEndTime('');
    setErrors((prev) => ({ ...prev, department: '', doctorId: '', slot: '' }));
  };

  const handleDoctorChange = (nextDocId) => {
    setDoctorId(nextDocId);
    setStartTime('');
    setEndTime('');
    setErrors((prev) => ({ ...prev, doctorId: '', slot: '' }));
  };

  const handleSubmitBooking = (desiredStatus) => {
    const nextErrs = {};

    if (patientMode === 'existing') {
      if (!selectedPatient) {
        nextErrs.patientId = 'Please select an existing patient or add a new patient.';
      } else if (!isEditMode && selectedPatient.status === 'Inactive') {
        nextErrs.patientId =
          'This patient is Inactive. Reactivate the patient profile before booking.';
      }
    } else {
      if (!newPatient.name.trim()) nextErrs.newName = 'Patient full name is required';
      if (!isValidPhone(newPatient.phone)) {
        nextErrs.newPhone = 'Valid patient phone number is required';
      }
      if (!newPatient.age || Number(newPatient.age) <= 0) {
        nextErrs.newAge = 'Valid patient age is required';
      }
      if (newPatient.email.trim() && !isValidEmail(newPatient.email)) {
        nextErrs.newEmail = 'Enter a valid email address';
      }
    }

    if (!department) nextErrs.department = 'Department is required';
    if (!selectedDoctor) nextErrs.doctorId = 'Please select a doctor in this department';
    if (!appointmentDate) nextErrs.appointmentDate = 'Appointment date is required';
    if (!startTime) nextErrs.slot = 'Please select an available time slot';
    if (!reasonForVisit.trim()) nextErrs.reasonForVisit = 'Reason for visit is required';

    const matchedSlot = availableSlots.find((s) => s.startTime === startTime);
    if (startTime && (!matchedSlot || !matchedSlot.available)) {
      nextErrs.slot = 'Selected time slot is unavailable or already booked.';
    }

    if (Object.keys(nextErrs).length > 0) {
      setErrors(nextErrs);
      return;
    }

    let resolvedPatient = selectedPatient;
    if (patientMode === 'new') {
      resolvedPatient = onCreatePatient({
        name: newPatient.name.trim(),
        phone: newPatient.phone.trim(),
        email: newPatient.email.trim(),
        age: Number(newPatient.age),
        gender: newPatient.gender,
        bloodGroup: newPatient.bloodGroup || 'O+',
        ward: newPatient.ward || 'General OPD',
        status: 'Outpatient',
      });
    }

    const payload = {
      patientId: resolvedPatient.id,
      patientName: resolvedPatient.name,
      patientPhone: resolvedPatient.phone,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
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
            `https://meet.mediconnect.health/${selectedDoctor.id.toLowerCase()}-${Date.now().toString().slice(-4)}`
          : '',
      reasonForVisit: reasonForVisit.trim(),
      additionalNotes: additionalNotes.trim(),
      notes: additionalNotes.trim(),
      status: isEditMode ? editingAppointment.status : desiredStatus,
    };

    const ok = onSaveAppointment(payload, editingAppointment?.id || null);
    if (ok) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Appointment' : 'Book New Appointment'}
      icon="calendar_add_on"
      size="lg"
    >
      <p className="hp-appt-modal-desc">
        Schedule a patient consultation with the appropriate doctor.
      </p>

      <div className="hp-appt-booking-form">
        {/* Section A: Patient Information */}
        <section className="hp-appt-form-section">
          <div className="hp-appt-section-head">
            <div>
              <h4>A. Patient Information</h4>
              <small>Select a registered patient or create a new patient record</small>
            </div>

            {!isEditMode && (
              <div className="hp-appt-view-switch" role="group" aria-label="Patient mode">
                <button
                  type="button"
                  className={`hp-appt-switch-btn ${patientMode === 'existing' ? 'is-active' : ''}`}
                  onClick={() => {
                    setPatientMode('existing');
                    setErrors({});
                  }}
                >
                  Existing Patient
                </button>
                <button
                  type="button"
                  className={`hp-appt-switch-btn ${patientMode === 'new' ? 'is-active' : ''}`}
                  onClick={() => {
                    setPatientMode('new');
                    setErrors({});
                  }}
                >
                  + Add New Patient
                </button>
              </div>
            )}
          </div>

          {patientMode === 'existing' ? (
            <>
              <div className="hp-form-grid-2">
                <SearchInput
                  id="bookingPatientSearch"
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  placeholder="Search patient by name, ID, phone..."
                />
                <FormSelect
                  id="bookingPatientSelect"
                  icon="person"
                  value={selectedPatientId}
                  placeholder="Select Existing Patient"
                  options={filteredPatients.map((p) => ({
                    value: p.id,
                    label:
                      p.status === 'Inactive'
                        ? `${p.name} (${p.id}) · Inactive`
                        : `${p.name} (${p.id}) · ${p.phone}`,
                  }))}
                  onChange={(e) => {
                    setSelectedPatientId(e.target.value);
                    setErrors((prev) => ({ ...prev, patientId: '' }));
                  }}
                  error={errors.patientId}
                />
              </div>

              {selectedPatient && selectedPatient.status === 'Inactive' && !isEditMode && (
                <AlertMessage type="error">
                  {selectedPatient.name} is currently marked <strong>Inactive</strong>. Reactivate them in the Patients Directory before booking new consultations.
                </AlertMessage>
              )}

              {selectedPatient && (
                <div className="hp-appt-summary-grid">
                  <div>
                    <span>Patient ID</span>
                    <strong>{selectedPatient.id}</strong>
                  </div>
                  <div>
                    <span>Full Name</span>
                    <strong>{selectedPatient.name}</strong>
                  </div>
                  <div>
                    <span>Phone Number</span>
                    <strong>{selectedPatient.phone}</strong>
                  </div>
                  <div>
                    <span>Email</span>
                    <strong>{selectedPatient.email || '—'}</strong>
                  </div>
                  <div>
                    <span>Age / Gender</span>
                    <strong>
                      {selectedPatient.age} yrs · {selectedPatient.gender}
                    </strong>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="hp-appt-new-patient-box">
              <div className="hp-form-grid-2">
                <FormInput
                  id="newPatName"
                  label="Patient Name *"
                  icon="person"
                  placeholder="Enter full name"
                  value={newPatient.name}
                  onChange={(e) =>
                    setNewPatient((p) => ({ ...p, name: e.target.value }))
                  }
                  error={errors.newName}
                />
                <FormInput
                  id="newPatPhone"
                  label="Phone Number *"
                  icon="call"
                  placeholder="+91 98765 43210"
                  value={newPatient.phone}
                  onChange={(e) =>
                    setNewPatient((p) => ({ ...p, phone: e.target.value }))
                  }
                  error={errors.newPhone}
                />
              </div>

              <div className="hp-form-grid-3">
                <FormInput
                  id="newPatEmail"
                  label="Email"
                  type="email"
                  icon="mail"
                  placeholder="patient@example.com"
                  value={newPatient.email}
                  onChange={(e) =>
                    setNewPatient((p) => ({ ...p, email: e.target.value }))
                  }
                  error={errors.newEmail}
                />
                <FormInput
                  id="newPatAge"
                  label="Age *"
                  type="number"
                  min="0"
                  max="120"
                  placeholder="Years"
                  value={newPatient.age}
                  onChange={(e) =>
                    setNewPatient((p) => ({ ...p, age: e.target.value }))
                  }
                  error={errors.newAge}
                />
                <FormSelect
                  id="newPatGender"
                  label="Gender"
                  value={newPatient.gender}
                  options={['Male', 'Female', 'Other']}
                  onChange={(e) =>
                    setNewPatient((p) => ({ ...p, gender: e.target.value }))
                  }
                />
              </div>
              <small className="hp-appt-helper-note">
                Patient will automatically be registered in the shared Patients Directory with a new Patient ID.
              </small>
            </div>
          )}
        </section>

        {/* Section B: Doctor & Department */}
        <section className="hp-appt-form-section">
          <div className="hp-appt-section-head">
            <div>
              <h4>B. Doctor &amp; Department</h4>
              <small>Select a hospital department to view matching doctors &amp; schedules</small>
            </div>
          </div>

          <div className="hp-form-grid-2">
            <FormSelect
              id="bookingDept"
              label="Select Department *"
              icon="domain"
              value={department}
              placeholder="Choose Department"
              options={departments}
              onChange={(e) => handleDepartmentChange(e.target.value)}
              error={errors.department}
            />

            <FormSelect
              id="bookingDoctor"
              label="Select Doctor *"
              icon="stethoscope"
              value={doctorId}
              placeholder={
                departmentDoctors.length > 0
                  ? 'Select Doctor'
                  : 'No doctors configured in department'
              }
              options={departmentDoctors.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.availability})`,
              }))}
              onChange={(e) => handleDoctorChange(e.target.value)}
              error={errors.doctorId}
            />
          </div>

          {selectedDoctor && (
            <div className="hp-appt-doc-strip">
              <div>
                <span>Specialization</span>
                <strong>{selectedDoctor.specialization}</strong>
              </div>
              <div>
                <span>Availability</span>
                <div>
                  <Badge tone={availToneMap[selectedDoctor.availability] || 'blue'}>
                    {selectedDoctor.availability}
                  </Badge>
                </div>
              </div>
              <div>
                <span>Configured OPD Schedule</span>
                <strong>
                  {selectedDoctor.schedule?.workingDays || 'Mon – Sat · 09:00 AM – 05:00 PM'}
                </strong>
              </div>
            </div>
          )}
        </section>

        {/* Section C: Appointment Details */}
        <section className="hp-appt-form-section">
          <div className="hp-appt-section-head">
            <div>
              <h4>C. Appointment Details</h4>
              <small>Choose an available non-overlapping time slot and visit details</small>
            </div>
          </div>

          <div className="hp-form-grid-3">
            <FormDatePicker
              id="bookingDate"
              label="Appointment Date *"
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
              id="bookingType"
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
              id="bookingMode"
              label="Consultation Mode"
              icon="videocam"
              value={consultationMode}
              options={CONSULTATION_MODES}
              onChange={(e) => setConsultationMode(e.target.value)}
            />
          </div>

          {/* Available Time Slot Picker */}
          <div className="hp-form-group">
            <label className="hp-form-label">Available Time Slot *</label>

            {!selectedDoctor ? (
              <AlertMessage type="info">
                Select a department and doctor to load configured consultation slots.
              </AlertMessage>
            ) : slotUnavailableReason ? (
              <AlertMessage type="error">
                {selectedDoctor.name}: {slotUnavailableReason}. Choose another date or active physician.
              </AlertMessage>
            ) : availableSlots.length === 0 ? (
              <AlertMessage type="info">
                No bookable time slots available for this schedule window.
              </AlertMessage>
            ) : (
              <div className="hp-appt-slots-grid" role="listbox" aria-label="Doctor time slots">
                {availableSlots.map((slot) => {
                  const isPicked = startTime === slot.startTime;
                  return (
                    <button
                      key={slot.startTime}
                      type="button"
                      disabled={!slot.available}
                      aria-selected={isPicked}
                      className={`hp-appt-slot-chip ${isPicked ? 'is-selected' : ''} ${
                        !slot.available ? 'is-booked' : ''
                      }`.trim()}
                      title={
                        slot.available
                          ? `Book ${slot.label}`
                          : `Booked (${slot.conflictId})`
                      }
                      onClick={() => {
                        setStartTime(slot.startTime);
                        setEndTime(slot.endTime);
                        setErrors((prev) => ({ ...prev, slot: '' }));
                      }}
                    >
                      <span>{slot.startTime}</span>
                      {!slot.available && <small>Booked</small>}
                    </button>
                  );
                })}
              </div>
            )}
            {errors.slot && <p className="hp-form-error">{errors.slot}</p>}
          </div>

          <div className="hp-form-grid-2">
            <FormSelect
              id="bookingPriority"
              label="Appointment Priority"
              icon="priority_high"
              value={priority}
              options={APPOINTMENT_PRIORITIES}
              onChange={(e) => setPriority(e.target.value)}
            />

            {consultationMode === 'Online' ? (
              <FormInput
                id="bookingMeetingLink"
                label="Online Meeting Link (Optional)"
                icon="link"
                placeholder="Auto-generated if left blank"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
              />
            ) : (
              <FormInput
                id="bookingReason"
                label="Reason for Visit *"
                icon="clinical_notes"
                placeholder="Primary symptom or follow-up reason"
                value={reasonForVisit}
                onChange={(e) => {
                  setReasonForVisit(e.target.value);
                  setErrors((prev) => ({ ...prev, reasonForVisit: '' }));
                }}
                error={errors.reasonForVisit}
              />
            )}
          </div>

          {consultationMode === 'Online' && (
            <FormInput
              id="bookingReasonOnline"
              label="Reason for Visit *"
              icon="clinical_notes"
              placeholder="Primary symptom or follow-up reason"
              value={reasonForVisit}
              onChange={(e) => {
                setReasonForVisit(e.target.value);
                setErrors((prev) => ({ ...prev, reasonForVisit: '' }));
              }}
              error={errors.reasonForVisit}
            />
          )}

          <FormTextarea
            id="bookingNotes"
            label="Additional Notes"
            placeholder="Special preparation, wheelchair needs, lab reports to carry..."
            value={additionalNotes}
            onChange={(e) => setAdditionalNotes(e.target.value)}
          />
        </section>

        {/* Section D: Booking Actions */}
        <div className="hp-modal-actions">
          <Button type="button" variant="glass" onClick={onClose}>
            Cancel
          </Button>
          {isEditMode ? (
            <Button
              type="button"
              variant="primary"
              icon="save"
              onClick={() => handleSubmitBooking(editingAppointment.status)}
            >
              Save Changes
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="glass"
                icon="event"
                onClick={() => handleSubmitBooking('Scheduled')}
              >
                Save as Scheduled
              </Button>
              <Button
                type="button"
                variant="primary"
                icon="check_circle"
                onClick={() => handleSubmitBooking('Confirmed')}
              >
                Confirm Appointment
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default NewAppointmentModal;
