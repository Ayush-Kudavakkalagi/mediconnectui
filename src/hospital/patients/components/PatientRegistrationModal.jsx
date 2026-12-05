/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../../shared/components/modals';
import { Button } from '../../../shared/components/ui-elements';
import {
  FileUpload,
  FormDatePicker,
  FormInput,
  FormSelect,
  FormTextarea,
} from '../../../shared/components/formelements';
import {
  BLOOD_GROUPS,
  calculateAgeFromDob,
  formatFileSizeLabel,
  generateNextPatientId,
  getTodayIso,
  MARITAL_STATUSES,
  PATIENT_GENDERS,
  validatePatientDocumentFile,
} from '../../../shared/services/hospitalPatientService';
import { isValidEmail, isValidPhone } from '../../../shared/utils/validators';
import { getInitials } from '../../../shared/utils/formatters';

const buildInitialForm = (patient, todayIso) => {
  if (!patient) {
    return {
      profilePhoto: null,
      firstName: '',
      middleName: '',
      lastName: '',
      dateOfBirth: '',
      gender: 'Male',
      bloodGroup: 'Unknown',
      maritalStatus: '',
      nationality: 'Indian',
      preferredLanguage: '',
      phone: '',
      alternatePhone: '',
      email: '',
      address: '',
      city: '',
      state: '',
      pinCode: '',
      country: 'India',
      emergencyName: '',
      emergencyRelationship: '',
      emergencyPhone: '',
      emergencyAlternatePhone: '',
      allergiesText: '',
      conditionsText: '',
      medicationsText: '',
      surgeriesText: '',
      medicalHistory: '',
      primaryDoctorId: '',
      followUpRequired: false,
      followUpDate: '',
      followUpNote: '',
      insuranceProvider: '',
      insurancePolicyNumber: '',
      insurancePolicyHolder: '',
      insuranceExpiryDate: '',
      insuranceDoc: null,
      notes: '',
      registrationDate: todayIso,
      status: 'Active',
    };
  }

  return {
    profilePhoto: patient.personalInfo?.profilePhoto || null,
    firstName: patient.personalInfo?.firstName || '',
    middleName: patient.personalInfo?.middleName || '',
    lastName: patient.personalInfo?.lastName || '',
    dateOfBirth: patient.personalInfo?.dateOfBirth || '',
    gender: patient.personalInfo?.gender || patient.gender || 'Male',
    bloodGroup: patient.personalInfo?.bloodGroup || patient.bloodGroup || 'Unknown',
    maritalStatus: patient.personalInfo?.maritalStatus || '',
    nationality: patient.personalInfo?.nationality || 'Indian',
    preferredLanguage: patient.personalInfo?.preferredLanguage || '',
    phone: patient.contactInfo?.phone || patient.phone || '',
    alternatePhone: patient.contactInfo?.alternatePhone || '',
    email: patient.contactInfo?.email || patient.email || '',
    address: patient.contactInfo?.address || '',
    city: patient.contactInfo?.city || '',
    state: patient.contactInfo?.state || '',
    pinCode: patient.contactInfo?.pinCode || '',
    country: patient.contactInfo?.country || 'India',
    emergencyName: patient.emergencyContact?.name || '',
    emergencyRelationship: patient.emergencyContact?.relationship || '',
    emergencyPhone: patient.emergencyContact?.phone || '',
    emergencyAlternatePhone: patient.emergencyContact?.alternatePhone || '',
    allergiesText: (patient.medicalInfo?.allergies || []).join(', '),
    conditionsText: (patient.medicalInfo?.conditions || []).join(', '),
    medicationsText: (patient.medicalInfo?.medications || []).join(', '),
    surgeriesText: (patient.medicalInfo?.previousSurgeries || []).join(', '),
    medicalHistory: patient.medicalInfo?.medicalHistory || '',
    primaryDoctorId: patient.medicalInfo?.primaryDoctorId || '',
    followUpRequired: Boolean(patient.followUpRequired),
    followUpDate: patient.followUpDate || '',
    followUpNote: patient.followUpNote || '',
    insuranceProvider: patient.insuranceInfo?.provider || '',
    insurancePolicyNumber: patient.insuranceInfo?.policyNumber || '',
    insurancePolicyHolder: patient.insuranceInfo?.policyHolder || '',
    insuranceExpiryDate: patient.insuranceInfo?.expiryDate || '',
    insuranceDoc: patient.insuranceInfo?.documents?.[0] || null,
    notes: patient.notes || '',
    registrationDate: patient.registrationDate || todayIso,
    status: patient.status || 'Active',
  };
};

const splitCsvTags = (text = '') =>
  String(text)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const PatientRegistrationModal = ({
  isOpen,
  onClose,
  editingPatient = null,
  patients = [],
  doctors = [],
  onSavePatient,
}) => {
  const isEditMode = Boolean(editingPatient);
  const todayIso = getTodayIso();

  const [form, setForm] = useState(() => buildInitialForm(editingPatient, todayIso));
  const [errors, setErrors] = useState({});
  const [photoError, setPhotoError] = useState('');
  const [insDocError, setInsDocError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setForm(buildInitialForm(editingPatient, todayIso));
    setErrors({});
    setPhotoError('');
    setInsDocError('');
  }, [isOpen, editingPatient, todayIso]);

  const previewPatientId = useMemo(
    () => (isEditMode ? editingPatient.id : generateNextPatientId(patients)),
    [isEditMode, editingPatient, patients]
  );

  const computedAge = useMemo(
    () => calculateAgeFromDob(form.dateOfBirth),
    [form.dateOfBirth]
  );

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handlePhotoSelect = (file) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      setPhotoError('Profile photo must be PNG, JPG, or WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Photo size must be under 5 MB.');
      return;
    }
    setPhotoError('');
    const reader = new FileReader();
    reader.onload = () => {
      setField('profilePhoto', String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleInsuranceFileSelect = (file) => {
    const err = validatePatientDocumentFile(file);
    if (err) {
      setInsDocError(err);
      return;
    }
    setInsDocError('');
    const reader = new FileReader();
    reader.onload = () => {
      setField('insuranceDoc', {
        id: `INS-DOC-${Date.now()}`,
        name: file.name,
        category: 'Insurance Documents',
        fileType: file.type,
        fileSize: formatFileSizeLabel(file.size),
        uploadDate: todayIso,
        dataUrl: String(reader.result || ''),
      });
    };
    reader.readAsDataURL(file);
  };

  const validateForm = (asDraft = false) => {
    const errs = {};

    if (!form.firstName.trim()) errs.firstName = 'First name is required';
    if (!form.lastName.trim()) errs.lastName = 'Last name is required';

    if (!asDraft) {
      if (!form.dateOfBirth) {
        errs.dateOfBirth = 'Date of birth is required';
      } else {
        const dobDate = new Date(form.dateOfBirth);
        if (Number.isNaN(dobDate.getTime()) || dobDate > new Date()) {
          errs.dateOfBirth = 'Enter a valid past date of birth';
        }
      }

      if (!isValidPhone(form.phone)) {
        errs.phone = 'Valid mobile number is required (7-15 digits)';
      }
      if (!form.emergencyName.trim()) {
        errs.emergencyName = 'Emergency contact name is required';
      }
      if (!form.emergencyRelationship.trim()) {
        errs.emergencyRelationship = 'Emergency relationship is required';
      }
      if (!isValidPhone(form.emergencyPhone)) {
        errs.emergencyPhone = 'Valid emergency phone number is required';
      }
    } else if (form.phone.trim() && !isValidPhone(form.phone)) {
      errs.phone = 'Enter a valid mobile number';
    }

    if (form.email.trim() && !isValidEmail(form.email)) {
      errs.email = 'Enter a valid email address';
    }
    if (form.alternatePhone.trim() && !isValidPhone(form.alternatePhone)) {
      errs.alternatePhone = 'Enter a valid alternate number';
    }
    if (
      form.emergencyAlternatePhone.trim() &&
      !isValidPhone(form.emergencyAlternatePhone)
    ) {
      errs.emergencyAlternatePhone = 'Enter a valid alternate number';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitForm = (asDraft = false) => {
    if (!validateForm(asDraft)) return;

    const fullName = [form.firstName, form.middleName, form.lastName]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' ');

    const payload = {
      name: fullName,
      age: computedAge !== '' ? computedAge : editingPatient?.age ?? '',
      gender: form.gender,
      bloodGroup: form.bloodGroup,
      phone: form.phone.trim(),
      email: form.email.trim(),
      ward: form.city.trim() || editingPatient?.ward || 'General OPD',
      status: form.status,
      isDraft: asDraft,
      registrationDate: form.registrationDate || todayIso,
      followUpRequired: form.followUpRequired,
      followUpDate: form.followUpRequired ? form.followUpDate : '',
      followUpNote: form.followUpRequired ? form.followUpNote.trim() : '',
      notes: form.notes.trim(),
      personalInfo: {
        firstName: form.firstName.trim(),
        middleName: form.middleName.trim(),
        lastName: form.lastName.trim(),
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        maritalStatus: form.maritalStatus,
        nationality: form.nationality.trim(),
        preferredLanguage: form.preferredLanguage.trim(),
        profilePhoto: form.profilePhoto,
      },
      contactInfo: {
        phone: form.phone.trim(),
        alternatePhone: form.alternatePhone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pinCode: form.pinCode.trim(),
        country: form.country.trim(),
      },
      emergencyContact: {
        name: form.emergencyName.trim(),
        relationship: form.emergencyRelationship.trim(),
        phone: form.emergencyPhone.trim(),
        alternatePhone: form.emergencyAlternatePhone.trim(),
      },
      medicalInfo: {
        ...(editingPatient?.medicalInfo || {}),
        allergies: splitCsvTags(form.allergiesText),
        conditions: splitCsvTags(form.conditionsText),
        medications: splitCsvTags(form.medicationsText),
        previousSurgeries: splitCsvTags(form.surgeriesText),
        medicalHistory: form.medicalHistory.trim(),
        primaryDoctorId: form.primaryDoctorId || null,
      },
      insuranceInfo: {
        provider: form.insuranceProvider.trim(),
        policyNumber: form.insurancePolicyNumber.trim(),
        policyHolder: form.insurancePolicyHolder.trim(),
        expiryDate: form.insuranceExpiryDate,
        documents: form.insuranceDoc ? [form.insuranceDoc] : [],
      },
    };

    onSavePatient(payload, editingPatient?.id || null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? `Edit Patient · ${editingPatient.id}` : 'Register New Patient'}
      icon="person_add"
      size="lg"
    >
      <p className="hp-pat-modal-desc">
        {isEditMode
          ? 'Update patient registration, emergency contacts, medical history, and insurance details.'
          : 'Add a new patient to MediConnect Hospital.'}
      </p>

      <div className="hp-pat-reg-form">
        {/* A. Personal Information */}
        <section className="hp-pat-form-section">
          <div className="hp-pat-section-head">
            <div>
              <h4>A. Personal Information</h4>
              <small>Patient identity &amp; demographic profile</small>
            </div>
            <span className="hp-pat-id-chip">Patient ID: {previewPatientId}</span>
          </div>

          <div className="hp-pat-photo-row">
            <div className="hp-pat-avatar is-xl">
              {form.profilePhoto ? (
                <img src={form.profilePhoto} alt="Patient preview" />
              ) : (
                getInitials(`${form.firstName} ${form.lastName}`.trim() || 'NP')
              )}
            </div>
            <div style={{ flex: 1 }}>
              <FileUpload
                id="patPhotoUpload"
                label="Patient Profile Photo (Optional)"
                accept="image/png,image/jpeg,image/webp"
                fileName={form.profilePhoto ? 'Profile photo uploaded' : ''}
                hint="PNG, JPG or WEBP · Max 5 MB"
                onFileSelect={handlePhotoSelect}
              />
              {photoError && <p className="hp-form-error">{photoError}</p>}
            </div>
            {form.profilePhoto && (
              <Button
                type="button"
                variant="glass"
                size="sm"
                onClick={() => setField('profilePhoto', null)}
              >
                Remove
              </Button>
            )}
          </div>

          <div className="hp-form-grid-3">
            <FormInput
              id="regFirstName"
              label="First Name *"
              icon="person"
              placeholder="e.g. Rahul"
              value={form.firstName}
              onChange={(e) => setField('firstName', e.target.value)}
              error={errors.firstName}
            />
            <FormInput
              id="regMiddleName"
              label="Middle Name"
              placeholder="Optional"
              value={form.middleName}
              onChange={(e) => setField('middleName', e.target.value)}
            />
            <FormInput
              id="regLastName"
              label="Last Name *"
              placeholder="e.g. Sharma"
              value={form.lastName}
              onChange={(e) => setField('lastName', e.target.value)}
              error={errors.lastName}
            />
          </div>

          <div className="hp-form-grid-3">
            <FormDatePicker
              id="regDob"
              label={isEditMode ? 'Date of Birth' : 'Date of Birth *'}
              value={form.dateOfBirth}
              onChange={(e) => setField('dateOfBirth', e.target.value)}
              error={errors.dateOfBirth}
            />
            <FormInput
              id="regAge"
              label="Age (Auto-calculated)"
              value={computedAge !== '' ? `${computedAge} Years` : 'Select Date of Birth'}
              readOnly
            />
            <FormSelect
              id="regGender"
              label="Gender *"
              icon="wc"
              value={form.gender}
              options={PATIENT_GENDERS}
              onChange={(e) => setField('gender', e.target.value)}
            />
          </div>

          <div className="hp-form-grid-4">
            <FormSelect
              id="regBloodGroup"
              label="Blood Group"
              icon="bloodtype"
              value={form.bloodGroup}
              options={BLOOD_GROUPS}
              onChange={(e) => setField('bloodGroup', e.target.value)}
            />
            <FormSelect
              id="regMarital"
              label="Marital Status"
              value={form.maritalStatus}
              placeholder="Select"
              options={MARITAL_STATUSES}
              onChange={(e) => setField('maritalStatus', e.target.value)}
            />
            <FormInput
              id="regNationality"
              label="Nationality"
              value={form.nationality}
              onChange={(e) => setField('nationality', e.target.value)}
            />
            <FormInput
              id="regLanguage"
              label="Preferred Language"
              placeholder="e.g. English, Hindi"
              value={form.preferredLanguage}
              onChange={(e) => setField('preferredLanguage', e.target.value)}
            />
          </div>
        </section>

        {/* B. Contact Information */}
        <section className="hp-pat-form-section">
          <div className="hp-pat-section-head">
            <div>
              <h4>B. Contact Information</h4>
              <small>Verified phone, email &amp; residential address</small>
            </div>
          </div>

          <div className="hp-form-grid-3">
            <FormInput
              id="regPhone"
              label={isEditMode ? 'Mobile Number' : 'Mobile Number *'}
              icon="call"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              error={errors.phone}
            />
            <FormInput
              id="regAltPhone"
              label="Alternate Mobile Number"
              icon="phone_in_talk"
              placeholder="Optional"
              value={form.alternatePhone}
              onChange={(e) => setField('alternatePhone', e.target.value)}
              error={errors.alternatePhone}
            />
            <FormInput
              id="regEmail"
              label="Email Address"
              type="email"
              icon="mail"
              placeholder="patient@example.com"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              error={errors.email}
            />
          </div>

          <FormInput
            id="regAddress"
            label="Residential Address"
            icon="home"
            placeholder="Street address, apartment, landmark"
            value={form.address}
            onChange={(e) => setField('address', e.target.value)}
          />

          <div className="hp-form-grid-4">
            <FormInput
              id="regCity"
              label="City"
              value={form.city}
              onChange={(e) => setField('city', e.target.value)}
            />
            <FormInput
              id="regState"
              label="State"
              value={form.state}
              onChange={(e) => setField('state', e.target.value)}
            />
            <FormInput
              id="regPin"
              label="PIN Code"
              value={form.pinCode}
              onChange={(e) => setField('pinCode', e.target.value)}
            />
            <FormInput
              id="regCountry"
              label="Country"
              value={form.country}
              onChange={(e) => setField('country', e.target.value)}
            />
          </div>
        </section>

        {/* C. Emergency Contact */}
        <section className="hp-pat-form-section">
          <div className="hp-pat-section-head">
            <div>
              <h4>C. Emergency Contact</h4>
              <small>Next-of-kin or emergency guardian details</small>
            </div>
          </div>

          <div className="hp-form-grid-4">
            <FormInput
              id="regEmergName"
              label="Contact Name *"
              icon="contact_emergency"
              value={form.emergencyName}
              onChange={(e) => setField('emergencyName', e.target.value)}
              error={errors.emergencyName}
            />
            <FormInput
              id="regEmergRel"
              label="Relationship *"
              placeholder="Spouse, Parent..."
              value={form.emergencyRelationship}
              onChange={(e) => setField('emergencyRelationship', e.target.value)}
              error={errors.emergencyRelationship}
            />
            <FormInput
              id="regEmergPhone"
              label="Mobile Number *"
              icon="call"
              value={form.emergencyPhone}
              onChange={(e) => setField('emergencyPhone', e.target.value)}
              error={errors.emergencyPhone}
            />
            <FormInput
              id="regEmergAlt"
              label="Alternate Number"
              value={form.emergencyAlternatePhone}
              onChange={(e) => setField('emergencyAlternatePhone', e.target.value)}
              error={errors.emergencyAlternatePhone}
            />
          </div>
        </section>

        {/* D. Medical Information */}
        <section className="hp-pat-form-section">
          <div className="hp-pat-section-head">
            <div>
              <h4>D. Medical Information</h4>
              <small>Leave blank if not yet screened — missing entries are marked Not Recorded</small>
            </div>
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="regAllergies"
              label="Known Allergies (comma-separated)"
              placeholder="Leave blank if unrecorded"
              value={form.allergiesText}
              onChange={(e) => setField('allergiesText', e.target.value)}
            />
            <FormInput
              id="regConditions"
              label="Existing Medical Conditions (comma-separated)"
              placeholder="e.g. Hypertension, Type 2 Diabetes"
              value={form.conditionsText}
              onChange={(e) => setField('conditionsText', e.target.value)}
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="regMeds"
              label="Current Medications (comma-separated)"
              placeholder="e.g. Metformin 500mg BD"
              value={form.medicationsText}
              onChange={(e) => setField('medicationsText', e.target.value)}
            />
            <FormInput
              id="regSurgeries"
              label="Previous Surgeries (comma-separated)"
              placeholder="e.g. Appendectomy (2021)"
              value={form.surgeriesText}
              onChange={(e) => setField('surgeriesText', e.target.value)}
            />
          </div>

          <div className="hp-form-grid-2">
            <FormSelect
              id="regPrimaryDoc"
              label="Primary Care Doctor (Optional)"
              icon="stethoscope"
              value={form.primaryDoctorId}
              placeholder="Not Assigned"
              options={doctors.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.specialization})`,
              }))}
              onChange={(e) => setField('primaryDoctorId', e.target.value)}
            />
            <div className="hp-form-group">
              <label className="hp-form-label">Follow-up Care</label>
              <label className="hp-pat-checkbox-pill">
                <input
                  type="checkbox"
                  checked={form.followUpRequired}
                  onChange={(e) => setField('followUpRequired', e.target.checked)}
                />
                <span>Requires scheduled follow-up review</span>
              </label>
            </div>
          </div>

          {form.followUpRequired && (
            <div className="hp-form-grid-2">
              <FormDatePicker
                id="regFollowUpDate"
                label="Target Follow-up Date"
                value={form.followUpDate}
                onChange={(e) => setField('followUpDate', e.target.value)}
              />
              <FormInput
                id="regFollowUpNote"
                label="Follow-up Note"
                placeholder="Reason for scheduled follow-up"
                value={form.followUpNote}
                onChange={(e) => setField('followUpNote', e.target.value)}
              />
            </div>
          )}

          <FormTextarea
            id="regMedHistory"
            label="Relevant Medical History"
            placeholder="Recorded baseline health notes..."
            value={form.medicalHistory}
            onChange={(e) => setField('medicalHistory', e.target.value)}
          />
        </section>

        {/* E. Insurance Information (Optional) */}
        <section className="hp-pat-form-section">
          <div className="hp-pat-section-head">
            <div>
              <h4>E. Insurance Information (Optional)</h4>
              <small>Policy details &amp; insurance card scan</small>
            </div>
          </div>

          <div className="hp-form-grid-4">
            <FormInput
              id="regInsProvider"
              label="Insurance Provider"
              value={form.insuranceProvider}
              onChange={(e) => setField('insuranceProvider', e.target.value)}
            />
            <FormInput
              id="regInsPolicy"
              label="Policy Number"
              value={form.insurancePolicyNumber}
              onChange={(e) => setField('insurancePolicyNumber', e.target.value)}
            />
            <FormInput
              id="regInsHolder"
              label="Policy Holder Name"
              value={form.insurancePolicyHolder}
              onChange={(e) => setField('insurancePolicyHolder', e.target.value)}
            />
            <FormDatePicker
              id="regInsExpiry"
              label="Expiry Date"
              value={form.insuranceExpiryDate}
              onChange={(e) => setField('insuranceExpiryDate', e.target.value)}
            />
          </div>

          <FileUpload
            id="regInsUpload"
            label="Upload Insurance Card (Optional)"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            fileName={form.insuranceDoc?.name || ''}
            hint="PDF, PNG, JPG or WEBP · Max 5 MB"
            onFileSelect={handleInsuranceFileSelect}
          />
          {insDocError && <p className="hp-form-error">{insDocError}</p>}
        </section>

        {/* F. Additional Information */}
        <section className="hp-pat-form-section">
          <div className="hp-pat-section-head">
            <div>
              <h4>F. Additional Information</h4>
              <small>Administrative preferences &amp; status</small>
            </div>
          </div>

          <div className="hp-form-grid-2">
            <FormDatePicker
              id="regDate"
              label="Registration Date"
              value={form.registrationDate}
              onChange={(e) => setField('registrationDate', e.target.value)}
            />
            <FormSelect
              id="regStatus"
              label="Patient Status"
              value={form.status}
              options={['Active', 'Inactive']}
              onChange={(e) => setField('status', e.target.value)}
            />
          </div>

          <FormTextarea
            id="regNotes"
            label="Patient Notes"
            placeholder="Accessibility needs, communication preferences..."
            value={form.notes}
            onChange={(e) => setField('notes', e.target.value)}
          />
        </section>

        <div className="hp-modal-actions">
          <Button type="button" variant="glass" onClick={onClose}>
            Cancel
          </Button>
          {!isEditMode && (
            <Button
              type="button"
              variant="glass"
              icon="save_as"
              onClick={() => submitForm(true)}
            >
              Save as Draft
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            icon="check_circle"
            onClick={() => submitForm(false)}
          >
            {isEditMode ? 'Save Changes' : 'Register Patient'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PatientRegistrationModal;
