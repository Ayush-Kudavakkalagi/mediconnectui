/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../../shared/components/modals';
import { Button } from '../../../shared/components/ui-elements';
import { AlertMessage } from '../../../shared/components/feedback';
import {
  FileUpload,
  FormDatePicker,
  FormInput,
  FormSelect,
  FormTextarea,
} from '../../../shared/components/formelements';
import {
  CONSULTATION_TYPES,
  createDefaultWeeklyAvailability,
  DISPLAY_WEEKDAYS,
  DOCTOR_DOCUMENT_CATEGORIES,
  DOC_VERIFICATION_STATUSES,
  EMPLOYMENT_STATUSES,
  EMPLOYMENT_TYPES,
  generateNextDoctorIds,
  getTodayIsoDate,
  summarizeWeeklySchedule,
  validateWeeklyScheduleMap,
  WEEKDAY_FULL_LABELS,
} from '../../../shared/services/hospitalDoctorService';
import {
  formatFileSizeLabel,
  validatePatientDocumentFile,
} from '../../../shared/services/hospitalPatientService';
import { isValidEmail, isValidPhone } from '../../../shared/utils/validators';
import { getInitials } from '../../../shared/utils/formatters';

const DURATION_OPTIONS = [
  { value: '15', label: '15 Minutes' },
  { value: '20', label: '20 Minutes' },
  { value: '30', label: '30 Minutes' },
  { value: '45', label: '45 Minutes' },
  { value: '60', label: '60 Minutes' },
];

const splitCsv = (val = '') =>
  String(val)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const buildInitialState = (doctor, departments, todayIso) => {
  if (!doctor) {
    const firstDept = departments[0] || 'Cardiology';
    return {
      profilePhoto: null,
      firstName: '',
      middleName: '',
      lastName: '',
      title: 'Dr.',
      gender: 'Male',
      dateOfBirth: '',
      phone: '',
      email: '',
      department: firstDept,
      specialization: firstDept,
      additionalSpecializationsText: '',
      qualificationsText: '',
      medicalDegree: '',
      university: '',
      graduationYear: '',
      registrationNumber: '',
      licensingAuthority: '',
      experienceYears: '',
      previousExperienceText: '',
      employmentType: 'Full-Time',
      joiningDate: todayIso,
      employmentStatus: 'Active',
      designation: '',
      departmentAssignment: firstDept,
      consultationFee: '800',
      reportingManager: '',
      consultationType: 'Both',
      followUpFee: '500',
      consultationDuration: '30',
      weeklyAvailability: createDefaultWeeklyAvailability('09:00', '17:00', 30),
      documents: [],
      biography: '',
      languagesText: 'English',
      expertiseText: '',
      notes: '',
    };
  }

  return {
    profilePhoto: doctor.personalInfo?.profilePhoto || doctor.avatar || null,
    firstName: doctor.personalInfo?.firstName || '',
    middleName: doctor.personalInfo?.middleName || '',
    lastName: doctor.personalInfo?.lastName || '',
    title: doctor.professionalInfo?.title || doctor.personalInfo?.title || 'Dr.',
    gender: doctor.personalInfo?.gender || 'Prefer not to say',
    dateOfBirth: doctor.personalInfo?.dateOfBirth || '',
    phone: doctor.personalInfo?.phone || doctor.phone || '',
    email: doctor.personalInfo?.email || doctor.email || '',
    department: doctor.department || departments[0] || 'Cardiology',
    specialization: doctor.specialization || doctor.department || '',
    additionalSpecializationsText: (
      doctor.professionalInfo?.additionalSpecializations || []
    ).join(', '),
    qualificationsText: (
      doctor.professionalInfo?.qualifications || []
    ).join(', '),
    medicalDegree: doctor.professionalInfo?.medicalDegree || '',
    university: doctor.professionalInfo?.university || '',
    graduationYear: doctor.professionalInfo?.graduationYear || '',
    registrationNumber: doctor.professionalInfo?.registrationNumber || '',
    licensingAuthority: doctor.professionalInfo?.licensingAuthority || '',
    experienceYears: String(doctor.experienceYears ?? ''),
    previousExperienceText: (
      doctor.professionalInfo?.previousExperience || []
    ).join(', '),
    employmentType: doctor.employmentInfo?.employmentType || 'Full-Time',
    joiningDate: doctor.employmentInfo?.joiningDate || todayIso,
    employmentStatus: doctor.employmentInfo?.status || 'Active',
    designation: doctor.employmentInfo?.designation || '',
    departmentAssignment:
      doctor.employmentInfo?.departmentAssignment || doctor.department || '',
    consultationFee: String(doctor.employmentInfo?.consultationFee ?? 800),
    reportingManager: doctor.employmentInfo?.reportingManager || '',
    consultationType: doctor.consultationInfo?.consultationType || 'Both',
    followUpFee: String(doctor.consultationInfo?.followUpFee ?? 500),
    consultationDuration: String(
      doctor.consultationInfo?.consultationDuration ?? 30
    ),
    weeklyAvailability:
      doctor.schedule?.weeklyAvailability ||
      createDefaultWeeklyAvailability('09:00', '17:00', 30),
    documents: doctor.documents || [],
    biography: doctor.professionalInfo?.biography || '',
    languagesText: (doctor.professionalInfo?.languages || []).join(', '),
    expertiseText: (doctor.professionalInfo?.expertise || []).join(', '),
    notes: doctor.notes || '',
  };
};

const DoctorRegistrationModal = ({
  isOpen,
  onClose,
  editingDoctor = null,
  doctors = [],
  departments = [],
  onSaveDoctor,
}) => {
  const isEditMode = Boolean(editingDoctor);
  const todayIso = getTodayIsoDate();

  const [form, setForm] = useState(() =>
    buildInitialState(editingDoctor, departments, todayIso)
  );
  const [errors, setErrors] = useState({});
  const [photoError, setPhotoError] = useState('');
  const [docCategory, setDocCategory] = useState(DOCTOR_DOCUMENT_CATEGORIES[0]);
  const [docVerifStatus, setDocVerifStatus] = useState('Pending');
  const [docError, setDocError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setForm(buildInitialState(editingDoctor, departments, todayIso));
    setErrors({});
    setPhotoError('');
    setDocError('');
  }, [isOpen, editingDoctor, departments, todayIso]);

  const previewDoctorCode = useMemo(
    () =>
      isEditMode
        ? editingDoctor.doctorId || editingDoctor.id
        : generateNextDoctorIds(doctors).doctorId,
    [isEditMode, editingDoctor, doctors]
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
    reader.onload = () => setField('profilePhoto', String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleCredentialUpload = (file) => {
    const err = validatePatientDocumentFile(file);
    if (err) {
      setDocError(err);
      return;
    }
    setDocError('');
    const reader = new FileReader();
    reader.onload = () => {
      const nextDoc = {
        id: `DOC-FILE-${Date.now()}`,
        name: file.name,
        category: docCategory,
        uploadDate: todayIso,
        uploadedBy: 'Hospital Admin',
        fileType: file.type,
        fileSize: formatFileSizeLabel(file.size),
        verificationStatus: docVerifStatus,
        dataUrl: String(reader.result || ''),
      };
      setField('documents', [nextDoc, ...form.documents]);
    };
    reader.readAsDataURL(file);
  };

  const updateWeekdayField = (dayKey, key, val) => {
    setForm((prev) => ({
      ...prev,
      weeklyAvailability: {
        ...prev.weeklyAvailability,
        [dayKey]: {
          ...prev.weeklyAvailability[dayKey],
          [key]: val,
        },
      },
    }));
    if (errors.schedule) {
      setErrors((prev) => ({ ...prev, schedule: '' }));
    }
  };

  const validateForm = (asDraft = false) => {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = 'First name is required';
    if (!form.lastName.trim()) errs.lastName = 'Last name is required';
    if (!form.department) errs.department = 'Primary department is required';

    if (!asDraft) {
      if (!isValidPhone(form.phone)) {
        errs.phone = 'Valid contact number is required';
      }
      if (!isValidEmail(form.email)) {
        errs.email = 'Valid professional email is required';
      }
      if (!form.specialization.trim()) {
        errs.specialization = 'Medical specialization is required';
      }
      if (!form.qualificationsText.trim()) {
        errs.qualificationsText = 'At least one qualification is required';
      }
      if (form.consultationFee === '' || Number(form.consultationFee) < 0) {
        errs.consultationFee = 'Enter a valid consultation fee';
      }
      const schedErr = validateWeeklyScheduleMap(form.weeklyAvailability);
      if (schedErr) errs.schedule = schedErr;
    } else if (form.email.trim() && !isValidEmail(form.email)) {
      errs.email = 'Enter a valid email address';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitDoctor = (asDraft = false) => {
    if (!validateForm(asDraft)) return;

    const cleanTitle = (form.title || 'Dr.').trim();
    const coreName = [form.firstName, form.middleName, form.lastName]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' ');
    const fullName = cleanTitle
      ? `${cleanTitle.replace(/\.$/, '')}. ${coreName}`
      : coreName;

    const quals = splitCsv(form.qualificationsText);
    const expYears = Number(form.experienceYears) || 0;
    const fee = Number(form.consultationFee) || 0;
    const followFee = Number(form.followUpFee) || 0;
    const duration = Number(form.consultationDuration) || 30;

    const payload = {
      name: fullName,
      department: form.department,
      specialization: form.specialization.trim() || form.department,
      qualification: quals.join(', ') || form.medicalDegree.trim(),
      experience: `${expYears} ${expYears === 1 ? 'Year' : 'Years'}`,
      experienceYears: expYears,
      phone: form.phone.trim(),
      email: form.email.trim(),
      avatar: form.profilePhoto || '',
      active: form.employmentStatus !== 'Inactive' && !asDraft,
      isDraft: asDraft,
      availability:
        form.employmentStatus === 'Inactive'
          ? 'Inactive'
          : form.employmentStatus === 'On Leave'
          ? 'On Leave'
          : 'Available',
      credentialName: form.documents[0]?.name || editingDoctor?.credentialName || '',
      personalInfo: {
        firstName: form.firstName.trim(),
        middleName: form.middleName.trim(),
        lastName: form.lastName.trim(),
        profilePhoto: form.profilePhoto,
        title: cleanTitle,
        gender: form.gender,
        dateOfBirth: form.dateOfBirth,
        phone: form.phone.trim(),
        email: form.email.trim(),
      },
      professionalInfo: {
        title: cleanTitle,
        departmentId: form.department,
        specialization: form.specialization.trim() || form.department,
        additionalSpecializations: splitCsv(form.additionalSpecializationsText),
        qualifications: quals,
        medicalDegree: form.medicalDegree.trim() || quals[0] || '',
        university: form.university.trim(),
        graduationYear: form.graduationYear.trim(),
        registrationNumber: form.registrationNumber.trim(),
        licensingAuthority: form.licensingAuthority.trim(),
        experienceYears: expYears,
        previousExperience: splitCsv(form.previousExperienceText),
        biography: form.biography.trim(),
        languages: splitCsv(form.languagesText),
        expertise: splitCsv(form.expertiseText),
      },
      employmentInfo: {
        employmentType: form.employmentType,
        joiningDate: form.joiningDate || todayIso,
        designation: form.designation.trim() || `Consultant · ${form.department}`,
        departmentAssignment: form.departmentAssignment || form.department,
        status: form.employmentStatus,
        consultationFee: fee,
        reportingManager: form.reportingManager.trim(),
      },
      consultationInfo: {
        consultationType: form.consultationType,
        consultationFee: fee,
        followUpFee: followFee,
        consultationDuration: duration,
      },
      schedule: {
        ...(editingDoctor?.schedule || {}),
        weeklyAvailability: form.weeklyAvailability,
        slotMinutes: duration,
        startHour: form.weeklyAvailability.Mon?.startTime || '09:00',
        endHour: form.weeklyAvailability.Mon?.endTime || '17:00',
        workingDays:
          form.employmentStatus === 'On Leave'
            ? 'On Approved Leave'
            : summarizeWeeklySchedule(form.weeklyAvailability),
      },
      documents: form.documents,
      notes: form.notes.trim(),
    };

    onSaveDoctor(payload, editingDoctor?.id || null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? `Edit Doctor · ${previewDoctorCode}` : 'Register New Doctor'}
      icon="stethoscope"
      size="lg"
    >
      <p className="hp-doc-modal-desc">
        {isEditMode
          ? 'Update physician profile, credentials, employment terms, and weekly consultation schedule.'
          : 'Add a medical professional to the MediConnect hospital team.'}
      </p>

      <div className="hp-doc-reg-form">
        {/* A. Doctor Profile */}
        <section className="hp-doc-form-section">
          <div className="hp-doc-section-head">
            <div>
              <h4>A. Doctor Profile</h4>
              <small>Core identity &amp; contact details</small>
            </div>
            <span className="hp-doc-id-chip">Doctor ID: {previewDoctorCode}</span>
          </div>

          <div className="hp-doc-photo-row">
            <div className="hp-doc-portrait is-xl">
              {form.profilePhoto ? (
                <img src={form.profilePhoto} alt="Doctor portrait preview" />
              ) : (
                <span>
                  {getInitials(`${form.firstName} ${form.lastName}`.trim() || 'DR')}
                </span>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <FileUpload
                id="docPhotoUpload"
                label="Doctor Profile Photo (Optional)"
                accept="image/png,image/jpeg,image/webp"
                fileName={form.profilePhoto ? 'Portrait photo attached' : ''}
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

          <div className="hp-form-grid-4">
            <FormInput
              id="docTitle"
              label="Professional Title"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
            />
            <FormInput
              id="docFirst"
              label="First Name *"
              value={form.firstName}
              onChange={(e) => setField('firstName', e.target.value)}
              error={errors.firstName}
            />
            <FormInput
              id="docMiddle"
              label="Middle Name"
              value={form.middleName}
              onChange={(e) => setField('middleName', e.target.value)}
            />
            <FormInput
              id="docLast"
              label="Last Name *"
              value={form.lastName}
              onChange={(e) => setField('lastName', e.target.value)}
              error={errors.lastName}
            />
          </div>

          <div className="hp-form-grid-4">
            <FormSelect
              id="docGender"
              label="Gender"
              value={form.gender}
              options={['Male', 'Female', 'Other', 'Prefer not to say']}
              onChange={(e) => setField('gender', e.target.value)}
            />
            <FormDatePicker
              id="docDob"
              label="Date of Birth (Optional)"
              value={form.dateOfBirth}
              onChange={(e) => setField('dateOfBirth', e.target.value)}
            />
            <FormInput
              id="docPhone"
              label="Contact Number *"
              icon="call"
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              error={errors.phone}
            />
            <FormInput
              id="docEmail"
              label="Email Address *"
              type="email"
              icon="mail"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              error={errors.email}
            />
          </div>
        </section>

        {/* B. Professional Information */}
        <section className="hp-doc-form-section">
          <div className="hp-doc-section-head">
            <div>
              <h4>B. Professional Information</h4>
              <small>Department assignment, specialization &amp; verified qualifications</small>
            </div>
          </div>

          <div className="hp-form-grid-3">
            <FormSelect
              id="docPrimaryDept"
              label="Primary Department *"
              icon="domain"
              value={form.department}
              options={departments}
              onChange={(e) => {
                const nextDept = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  department: nextDept,
                  departmentAssignment: nextDept,
                  specialization: prev.specialization || nextDept,
                }));
              }}
              error={errors.department}
            />
            <FormInput
              id="docSpec"
              label="Medical Specialization *"
              icon="medical_services"
              value={form.specialization}
              onChange={(e) => setField('specialization', e.target.value)}
              error={errors.specialization}
            />
            <FormInput
              id="docAddSpec"
              label="Additional Specializations"
              placeholder="Comma-separated"
              value={form.additionalSpecializationsText}
              onChange={(e) =>
                setField('additionalSpecializationsText', e.target.value)
              }
            />
          </div>

          <div className="hp-form-grid-3">
            <FormInput
              id="docQuals"
              label="Qualifications (comma-separated) *"
              icon="school"
              placeholder="e.g. MBBS, MD, DM"
              value={form.qualificationsText}
              onChange={(e) => setField('qualificationsText', e.target.value)}
              error={errors.qualificationsText}
            />
            <FormInput
              id="docDegree"
              label="Primary Medical Degree"
              value={form.medicalDegree}
              onChange={(e) => setField('medicalDegree', e.target.value)}
            />
            <FormInput
              id="docExpYrs"
              label="Years of Experience"
              type="number"
              min="0"
              max="65"
              value={form.experienceYears}
              onChange={(e) => setField('experienceYears', e.target.value)}
            />
          </div>

          <div className="hp-form-grid-4">
            <FormInput
              id="docUniversity"
              label="University / Institution"
              value={form.university}
              onChange={(e) => setField('university', e.target.value)}
            />
            <FormInput
              id="docGradYear"
              label="Graduation Year"
              value={form.graduationYear}
              onChange={(e) => setField('graduationYear', e.target.value)}
            />
            <FormInput
              id="docRegNum"
              label="Medical Registration No."
              value={form.registrationNumber}
              onChange={(e) => setField('registrationNumber', e.target.value)}
            />
            <FormInput
              id="docLicAuth"
              label="Licensing Authority"
              value={form.licensingAuthority}
              onChange={(e) => setField('licensingAuthority', e.target.value)}
            />
          </div>

          <FormInput
            id="docPrevHosp"
            label="Previous Hospital / Organization"
            placeholder="Comma-separated history"
            value={form.previousExperienceText}
            onChange={(e) => setField('previousExperienceText', e.target.value)}
          />
        </section>

        {/* C & D. Employment & Consultation */}
        <section className="hp-doc-form-section">
          <div className="hp-doc-section-head">
            <div>
              <h4>C &amp; D. Employment &amp; Consultation Settings</h4>
              <small>Employment status, fees, and slot duration</small>
            </div>
          </div>

          <div className="hp-form-grid-4">
            <FormSelect
              id="docEmpType"
              label="Employment Type"
              value={form.employmentType}
              options={EMPLOYMENT_TYPES}
              onChange={(e) => setField('employmentType', e.target.value)}
            />
            <FormDatePicker
              id="docJoinDate"
              label="Joining Date"
              value={form.joiningDate}
              onChange={(e) => setField('joiningDate', e.target.value)}
            />
            <FormSelect
              id="docEmpStatus"
              label="Employment Status"
              value={form.employmentStatus}
              options={EMPLOYMENT_STATUSES}
              onChange={(e) => setField('employmentStatus', e.target.value)}
            />
            <FormInput
              id="docDesignation"
              label="Designation"
              value={form.designation}
              onChange={(e) => setField('designation', e.target.value)}
            />
          </div>

          <div className="hp-form-grid-4">
            <FormSelect
              id="docConsultType"
              label="Consultation Type"
              value={form.consultationType}
              options={CONSULTATION_TYPES}
              onChange={(e) => setField('consultationType', e.target.value)}
            />
            <FormInput
              id="docConsultFee"
              label="Consultation Fee (₹) *"
              type="number"
              min="0"
              value={form.consultationFee}
              onChange={(e) => setField('consultationFee', e.target.value)}
              error={errors.consultationFee}
            />
            <FormInput
              id="docFollowFee"
              label="Follow-up Fee (₹)"
              type="number"
              min="0"
              value={form.followUpFee}
              onChange={(e) => setField('followUpFee', e.target.value)}
            />
            <FormSelect
              id="docDuration"
              label="Slot Duration"
              value={form.consultationDuration}
              options={DURATION_OPTIONS}
              onChange={(e) => setField('consultationDuration', e.target.value)}
            />
          </div>

          <FormInput
            id="docRepMgr"
            label="Reporting Manager (Optional)"
            value={form.reportingManager}
            onChange={(e) => setField('reportingManager', e.target.value)}
          />
        </section>

        {/* E. Weekly Schedule */}
        <section className="hp-doc-form-section">
          <div className="hp-doc-section-head">
            <div>
              <h4>E. Weekly Doctor Availability</h4>
              <small>Configure active OPD days, breaks, and maximum slot capacity</small>
            </div>
          </div>

          {errors.schedule && <AlertMessage type="error">{errors.schedule}</AlertMessage>}

          <div className="hp-doc-weekly-editor">
            {DISPLAY_WEEKDAYS.map((day) => {
              const cfg = form.weeklyAvailability[day] || {};
              return (
                <div
                  key={day}
                  className={`hp-doc-weekday-row ${!cfg.enabled ? 'is-off' : ''}`}
                >
                  <label className="hp-doc-day-toggle">
                    <input
                      type="checkbox"
                      checked={Boolean(cfg.enabled)}
                      onChange={(e) =>
                        updateWeekdayField(day, 'enabled', e.target.checked)
                      }
                    />
                    <strong>{WEEKDAY_FULL_LABELS[day]}</strong>
                  </label>

                  {cfg.enabled ? (
                    <div className="hp-doc-day-inputs">
                      <label>
                        <span>Start</span>
                        <input
                          type="time"
                          value={cfg.startTime || '09:00'}
                          onChange={(e) =>
                            updateWeekdayField(day, 'startTime', e.target.value)
                          }
                        />
                      </label>
                      <label>
                        <span>End</span>
                        <input
                          type="time"
                          value={cfg.endTime || '17:00'}
                          onChange={(e) =>
                            updateWeekdayField(day, 'endTime', e.target.value)
                          }
                        />
                      </label>
                      <label>
                        <span>Break Start</span>
                        <input
                          type="time"
                          value={cfg.breakStart || ''}
                          onChange={(e) =>
                            updateWeekdayField(day, 'breakStart', e.target.value)
                          }
                        />
                      </label>
                      <label>
                        <span>Break End</span>
                        <input
                          type="time"
                          value={cfg.breakEnd || ''}
                          onChange={(e) =>
                            updateWeekdayField(day, 'breakEnd', e.target.value)
                          }
                        />
                      </label>
                      <label>
                        <span>Max Slots</span>
                        <input
                          type="number"
                          min="1"
                          max="48"
                          value={cfg.maxSlots ?? 12}
                          onChange={(e) =>
                            updateWeekdayField(day, 'maxSlots', Number(e.target.value))
                          }
                        />
                      </label>
                    </div>
                  ) : (
                    <span className="hp-doc-day-off-label">Day Off / Unavailable</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* F. Documents & Verification */}
        <section className="hp-doc-form-section">
          <div className="hp-doc-section-head">
            <div>
              <h4>F. Documents &amp; Credential Verification</h4>
              <small>Upload degrees, registration certificates, and identity documents</small>
            </div>
          </div>

          <div className="hp-form-grid-3">
            <FormSelect
              id="regDocCat"
              label="Document Category"
              value={docCategory}
              options={DOCTOR_DOCUMENT_CATEGORIES}
              onChange={(e) => setDocCategory(e.target.value)}
            />
            <FormSelect
              id="regDocVerif"
              label="Verification Status"
              value={docVerifStatus}
              options={DOC_VERIFICATION_STATUSES}
              onChange={(e) => setDocVerifStatus(e.target.value)}
            />
            <FileUpload
              id="regDocUpload"
              label="Attach Document"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              fileName=""
              hint="PDF or Image · Max 5 MB"
              onFileSelect={handleCredentialUpload}
            />
          </div>
          {docError && <p className="hp-form-error">{docError}</p>}

          {form.documents.length > 0 && (
            <div className="hp-doc-mini-files">
              {form.documents.map((d) => (
                <div key={d.id} className="hp-doc-mini-file-pill">
                  <span>
                    {d.name} · <strong>{d.category}</strong> ({d.verificationStatus})
                  </span>
                  <button
                    type="button"
                    aria-label="Remove attachment"
                    onClick={() =>
                      setField(
                        'documents',
                        form.documents.filter((x) => x.id !== d.id)
                      )
                    }
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* G. Additional Information */}
        <section className="hp-doc-form-section">
          <div className="hp-doc-section-head">
            <div>
              <h4>G. Additional Profile Information</h4>
              <small>Biography, spoken languages, and clinical expertise</small>
            </div>
          </div>

          <FormTextarea
            id="docBio"
            label="Professional Biography"
            placeholder="Brief clinical background and care focus..."
            value={form.biography}
            onChange={(e) => setField('biography', e.target.value)}
          />

          <div className="hp-form-grid-2">
            <FormInput
              id="docLangs"
              label="Languages Spoken (comma-separated)"
              value={form.languagesText}
              onChange={(e) => setField('languagesText', e.target.value)}
            />
            <FormInput
              id="docExpertise"
              label="Areas of Expertise (comma-separated)"
              value={form.expertiseText}
              onChange={(e) => setField('expertiseText', e.target.value)}
            />
          </div>

          <FormTextarea
            id="docNotes"
            label="Additional Notes"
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
              onClick={() => submitDoctor(true)}
            >
              Save as Draft
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            icon="check_circle"
            onClick={() => submitDoctor(false)}
          >
            {isEditMode ? 'Save Changes' : 'Register Doctor'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DoctorRegistrationModal;
