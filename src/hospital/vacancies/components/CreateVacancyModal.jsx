/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { Button } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormInput,
  FormSelect,
  FormTextarea,
} from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';
import {
  deriveExperienceLevel,
  generateNextVacancyId,
  getTodayIso,
  JOB_CATEGORIES,
  SALARY_TYPES,
  VACANCY_DEPARTMENTS,
  VACANCY_EMPLOYMENT_TYPES,
  WORK_MODES,
} from '../../../shared/services/hospitalVacancyService';

const buildInitialForm = (editingVacancy, existingVacancies, hospitalProfile) => {
  const todayIso = getTodayIso();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 21);
  const defaultClosing = `${futureDate.getFullYear()}-${String(
    futureDate.getMonth() + 1
  ).padStart(2, '0')}-${String(futureDate.getDate()).padStart(2, '0')}`;

  if (editingVacancy) {
    return {
      vacancyId: editingVacancy.vacancyId || editingVacancy.id,
      title: editingVacancy.title || '',
      department: editingVacancy.department || 'Cardiology',
      jobCategory: editingVacancy.jobCategory || 'Medical Specialist',
      openings: String(editingVacancy.openings || 1),
      description: editingVacancy.description || '',
      responsibilitiesText: (editingVacancy.responsibilities || []).join('\n'),
      requiredSkillsText: (editingVacancy.requiredSkills || []).join(', '),
      minExperience: String(editingVacancy.minExperience ?? 2),
      maxExperience: String(editingVacancy.maxExperience ?? 8),
      qualifications: editingVacancy.qualifications || '',
      specialization: editingVacancy.specialization || '',
      certificationsText: (editingVacancy.certifications || []).join(', '),
      preferredSkillsText: (editingVacancy.preferredSkills || []).join(', '),
      languagesText: (editingVacancy.languages || []).join(', '),
      employmentType: editingVacancy.employmentType || 'Full-time',
      workMode: editingVacancy.workMode || 'On-site',
      location: editingVacancy.location || hospitalProfile?.address || '',
      salaryType: editingVacancy.salaryType || 'Annual Package',
      minSalary: editingVacancy.minSalary ? String(editingVacancy.minSalary) : '',
      maxSalary: editingVacancy.maxSalary ? String(editingVacancy.maxSalary) : '',
      startDate: editingVacancy.startDate || todayIso,
      closingDate: editingVacancy.closingDate || defaultClosing,
      instructions: editingVacancy.instructions || '',
      contactPerson:
        editingVacancy.contactPerson || hospitalProfile?.adminName || 'Hospital HR Desk',
      contactEmail:
        editingVacancy.contactEmail || hospitalProfile?.email || 'recruitment@mediconnect.health',
      contactPhone:
        editingVacancy.contactPhone || hospitalProfile?.number || '+91 22 4890 1120',
      status: editingVacancy.status || 'Published',
    };
  }

  return {
    vacancyId: generateNextVacancyId(existingVacancies),
    title: '',
    department: 'Cardiology',
    jobCategory: 'Medical Specialist',
    openings: '1',
    description: '',
    responsibilitiesText: '',
    requiredSkillsText: '',
    minExperience: '2',
    maxExperience: '6',
    qualifications: '',
    specialization: '',
    certificationsText: 'NMC Registration',
    preferredSkillsText: '',
    languagesText: 'English, Hindi',
    employmentType: 'Full-time',
    workMode: 'On-site',
    location: hospitalProfile?.address || hospitalProfile?.city || 'Main Hospital Campus',
    salaryType: 'Annual Package',
    minSalary: '',
    maxSalary: '',
    startDate: todayIso,
    closingDate: defaultClosing,
    instructions: '',
    contactPerson: hospitalProfile?.adminName || 'Hospital HR Desk',
    contactEmail: hospitalProfile?.email || 'recruitment@mediconnect.health',
    contactPhone: hospitalProfile?.number || '+91 22 4890 1120',
    status: 'Published',
  };
};

const CreateVacancyModal = ({
  isOpen,
  onClose,
  editingVacancy = null,
  existingVacancies = [],
  hospitalProfile = {},
  onSaveVacancy,
}) => {
  const [form, setForm] = useState(() =>
    buildInitialForm(editingVacancy, existingVacancies, hospitalProfile)
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm(editingVacancy, existingVacancies, hospitalProfile));
      setErrors({});
      setSubmitting(false);
    }
  }, [isOpen, editingVacancy, existingVacancies, hospitalProfile]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Job title is required.';
    if (!form.department) errs.department = 'Department is required.';
    if (!form.jobCategory) errs.jobCategory = 'Job category is required.';

    const openings = Number(form.openings);
    if (!openings || openings < 1) {
      errs.openings = 'Must be at least 1 opening.';
    }

    if (!form.description.trim() || form.description.trim().length < 15) {
      errs.description = 'Enter a meaningful job description (min 15 characters).';
    }
    if (!form.responsibilitiesText.trim()) {
      errs.responsibilitiesText = 'List at least one key responsibility.';
    }
    if (!form.requiredSkillsText.trim()) {
      errs.requiredSkillsText = 'Enter required clinical or operational skills.';
    }

    const minExp = Number(form.minExperience);
    const maxExp = Number(form.maxExperience);
    if (form.minExperience === '' || minExp < 0) {
      errs.minExperience = 'Enter minimum years (>= 0).';
    }
    if (form.maxExperience !== '' && maxExp < minExp) {
      errs.maxExperience = 'Max experience cannot be less than min experience.';
    }

    if (!form.qualifications.trim()) {
      errs.qualifications = 'Required qualification is mandatory.';
    }

    if (!form.employmentType) errs.employmentType = 'Employment type is required.';
    if (!form.workMode) errs.workMode = 'Work mode is required.';
    if (!form.location.trim()) errs.location = 'Job location is required.';

    const minSal = form.minSalary ? Number(form.minSalary) : 0;
    const maxSal = form.maxSalary ? Number(form.maxSalary) : 0;
    if (minSal < 0) errs.minSalary = 'Salary cannot be negative.';
    if (maxSal > 0 && minSal > 0 && maxSal < minSal) {
      errs.maxSalary = 'Max salary must be greater than or equal to min salary.';
    }

    if (!form.startDate) errs.startDate = 'Application start date is required.';
    if (!form.closingDate) {
      errs.closingDate = 'Application closing date is required.';
    } else if (form.startDate && form.closingDate < form.startDate) {
      errs.closingDate = 'Closing date cannot be earlier than the opening date.';
    }

    if (!form.contactPerson.trim()) errs.contactPerson = 'Contact person is required.';
    if (!form.contactEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      errs.contactEmail = 'Valid contact email is required.';
    }

    return errs;
  };

  const buildPayload = (publishNow) => {
    const minExp = Number(form.minExperience) || 0;
    const maxExp =
      form.maxExperience !== '' ? Math.max(minExp, Number(form.maxExperience)) : minExp;
    const nextStatus = editingVacancy
      ? publishNow
        ? 'Published'
        : editingVacancy.status === 'Closed' || editingVacancy.status === 'Archived'
        ? editingVacancy.status
        : 'Draft'
      : publishNow
      ? 'Published'
      : 'Draft';

    return {
      vacancyId: form.vacancyId,
      title: form.title.trim(),
      position: form.title.trim(),
      department: form.department,
      jobCategory: form.jobCategory,
      openings: Math.max(1, Number(form.openings) || 1),
      description: form.description.trim(),
      responsibilities: form.responsibilitiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      requiredSkills: form.requiredSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      minExperience: minExp,
      maxExperience: maxExp,
      experienceLevel: deriveExperienceLevel(minExp),
      experienceLabel:
        maxExp > minExp ? `${minExp} – ${maxExp} Years` : `${minExp}+ Years`,
      qualifications: form.qualifications.trim(),
      specialization: form.specialization.trim() || form.department,
      certifications: form.certificationsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      preferredSkills: form.preferredSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      languages: form.languagesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      employmentType: form.employmentType,
      workMode: form.workMode,
      location: form.location.trim(),
      salaryType: form.salaryType,
      minSalary: form.minSalary ? Number(form.minSalary) : null,
      maxSalary: form.maxSalary ? Number(form.maxSalary) : null,
      payment: Number(form.minSalary || form.maxSalary || 0),
      startDate: form.startDate,
      closingDate: form.closingDate,
      instructions: form.instructions.trim(),
      contactPerson: form.contactPerson.trim(),
      contactEmail: form.contactEmail.trim(),
      contactPhone: form.contactPhone.trim(),
      status: nextStatus,
      published: nextStatus === 'Published',
    };
  };

  const handleSubmit = async (publishNow) => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitting(true);
    try {
      await onSaveVacancy(buildPayload(publishNow), publishNow);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingVacancy ? `Edit Vacancy · ${form.vacancyId}` : 'Create New Hospital Vacancy'}
      icon={editingVacancy ? 'edit_note' : 'add_circle'}
      size="lg"
    >
      <div className="hp-vac-form-shell">
        <div className="hp-vac-form-id-banner">
          <div>
            <span className="hp-vac-form-id-label">Auto-Generated Vacancy ID (Immutable)</span>
            <strong className="hp-vac-id-pill">{form.vacancyId}</strong>
          </div>
          <span className="hp-vac-form-req-note">Fields marked * are required</span>
        </div>

        {/* Section A — Job Information */}
        <section className="hp-vac-form-section">
          <div className="hp-vac-section-head">
            <span className="hp-vac-step-badge">A</span>
            <div>
              <h4>Job Information</h4>
              <p>Define role title, department alignment, scope, and core competencies.</p>
            </div>
          </div>

          <div className="hp-vac-form-grid">
            <FormInput
              id="vacTitle"
              label="Job Title *"
              icon="work"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder="e.g. Senior Interventional Cardiologist"
              error={errors.title}
            />
            <FormSelect
              id="vacDepartment"
              label="Department *"
              icon="domain"
              value={form.department}
              options={VACANCY_DEPARTMENTS}
              onChange={(e) => setField('department', e.target.value)}
              error={errors.department}
            />
            <FormSelect
              id="vacCategory"
              label="Job Category *"
              icon="category"
              value={form.jobCategory}
              options={JOB_CATEGORIES}
              onChange={(e) => setField('jobCategory', e.target.value)}
              error={errors.jobCategory}
            />
            <FormInput
              id="vacOpenings"
              type="number"
              min="1"
              max="100"
              label="Number of Openings *"
              icon="group_add"
              value={form.openings}
              onChange={(e) => setField('openings', e.target.value)}
              error={errors.openings}
            />
          </div>

          <FormTextarea
            id="vacDescription"
            label="Job Description *"
            rows={3}
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Describe clinical duties, ward/unit scope, shift expectations, and patient care impact..."
            error={errors.description}
          />

          <div className="hp-vac-form-grid">
            <FormTextarea
              id="vacResponsibilities"
              label="Responsibilities (one per line) *"
              rows={3}
              value={form.responsibilitiesText}
              onChange={(e) => setField('responsibilitiesText', e.target.value)}
              placeholder="Perform primary PCI procedures&#10;Lead morning ICU ward rounds"
              error={errors.responsibilitiesText}
            />
            <FormTextarea
              id="vacReqSkills"
              label="Required Skills (comma separated) *"
              rows={3}
              value={form.requiredSkillsText}
              onChange={(e) => setField('requiredSkillsText', e.target.value)}
              placeholder="Coronary Angiography, ACLS, ICU Management"
              error={errors.requiredSkillsText}
            />
          </div>
        </section>

        {/* Section B — Candidate Requirements */}
        <section className="hp-vac-form-section">
          <div className="hp-vac-section-head">
            <span className="hp-vac-step-badge">B</span>
            <div>
              <h4>Candidate Requirements</h4>
              <p>Specify minimum experience, clinical degrees, credentials, and languages.</p>
            </div>
          </div>

          <div className="hp-vac-form-grid">
            <FormInput
              id="vacMinExp"
              type="number"
              min="0"
              max="45"
              label="Minimum Experience (Years) *"
              icon="work_history"
              value={form.minExperience}
              onChange={(e) => setField('minExperience', e.target.value)}
              error={errors.minExperience}
            />
            <FormInput
              id="vacMaxExp"
              type="number"
              min="0"
              max="50"
              label="Maximum Experience (Years)"
              icon="timeline"
              value={form.maxExperience}
              onChange={(e) => setField('maxExperience', e.target.value)}
              error={errors.maxExperience}
            />
            <FormInput
              id="vacQualifications"
              label="Required Qualification *"
              icon="school"
              value={form.qualifications}
              onChange={(e) => setField('qualifications', e.target.value)}
              placeholder="e.g. MBBS, MD, DM (Cardiology)"
              error={errors.qualifications}
            />
            <FormInput
              id="vacSpecialization"
              label="Specialization"
              icon="medical_services"
              value={form.specialization}
              onChange={(e) => setField('specialization', e.target.value)}
              placeholder="e.g. Interventional Cardiology"
            />
            <FormInput
              id="vacCertifications"
              label="Required Certifications (comma separated)"
              icon="verified_user"
              value={form.certificationsText}
              onChange={(e) => setField('certificationsText', e.target.value)}
              placeholder="NMC Registration, ACLS, BLS"
            />
            <FormInput
              id="vacPrefSkills"
              label="Preferred Skills (comma separated)"
              icon="stars"
              value={form.preferredSkillsText}
              onChange={(e) => setField('preferredSkillsText', e.target.value)}
              placeholder="TAVI, Structural Interventions"
            />
          </div>

          <FormInput
            id="vacLanguages"
            label="Languages Required (comma separated)"
            icon="translate"
            value={form.languagesText}
            onChange={(e) => setField('languagesText', e.target.value)}
            placeholder="English, Hindi, Marathi"
          />
        </section>

        {/* Section C — Employment Information */}
        <section className="hp-vac-form-section">
          <div className="hp-vac-section-head">
            <span className="hp-vac-step-badge">C</span>
            <div>
              <h4>Employment &amp; Compensation</h4>
              <p>Contract structure, campus mode, and optional transparent compensation bands.</p>
            </div>
          </div>

          <div className="hp-vac-form-grid">
            <FormSelect
              id="vacEmpType"
              label="Employment Type *"
              icon="badge"
              value={form.employmentType}
              options={VACANCY_EMPLOYMENT_TYPES}
              onChange={(e) => setField('employmentType', e.target.value)}
              error={errors.employmentType}
            />
            <FormSelect
              id="vacWorkMode"
              label="Work Mode *"
              icon="apartment"
              value={form.workMode}
              options={WORK_MODES}
              onChange={(e) => setField('workMode', e.target.value)}
              error={errors.workMode}
            />
            <FormInput
              id="vacLocation"
              label="Job Location *"
              icon="location_on"
              value={form.location}
              onChange={(e) => setField('location', e.target.value)}
              placeholder="e.g. Cardiac Wing Floor 3, Mumbai"
              error={errors.location}
            />
            <FormSelect
              id="vacSalaryType"
              label="Salary Type (Optional)"
              icon="payments"
              value={form.salaryType}
              options={SALARY_TYPES}
              onChange={(e) => setField('salaryType', e.target.value)}
            />
            <FormInput
              id="vacMinSalary"
              type="number"
              min="0"
              label="Minimum Salary (₹, Optional)"
              icon="currency_rupee"
              value={form.minSalary}
              onChange={(e) => setField('minSalary', e.target.value)}
              placeholder="e.g. 120000"
              error={errors.minSalary}
            />
            <FormInput
              id="vacMaxSalary"
              type="number"
              min="0"
              label="Maximum Salary (₹, Optional)"
              icon="currency_rupee"
              value={form.maxSalary}
              onChange={(e) => setField('maxSalary', e.target.value)}
              placeholder="e.g. 180000"
              error={errors.maxSalary}
            />
          </div>
        </section>

        {/* Section D — Application Settings */}
        <section className="hp-vac-form-section">
          <div className="hp-vac-section-head">
            <span className="hp-vac-step-badge">D</span>
            <div>
              <h4>Application Settings &amp; Hiring Contact</h4>
              <p>Configure application intake dates and recruitment point of contact.</p>
            </div>
          </div>

          <div className="hp-vac-form-grid">
            <FormDatePicker
              id="vacStartDate"
              label="Application Start Date *"
              value={form.startDate}
              onChange={(e) => setField('startDate', e.target.value)}
              error={errors.startDate}
            />
            <FormDatePicker
              id="vacClosingDate"
              label="Application Closing Date *"
              value={form.closingDate}
              onChange={(e) => setField('closingDate', e.target.value)}
              error={errors.closingDate}
            />
            <FormInput
              id="vacContactPerson"
              label="Contact Person *"
              icon="person"
              value={form.contactPerson}
              onChange={(e) => setField('contactPerson', e.target.value)}
              error={errors.contactPerson}
            />
            <FormInput
              id="vacContactEmail"
              type="email"
              label="Contact Email *"
              icon="mail"
              value={form.contactEmail}
              onChange={(e) => setField('contactEmail', e.target.value)}
              error={errors.contactEmail}
            />
            <FormInput
              id="vacContactPhone"
              label="Contact Phone"
              icon="call"
              value={form.contactPhone}
              onChange={(e) => setField('contactPhone', e.target.value)}
            />
            <FormInput
              id="vacOpeningsMirror"
              type="number"
              min="1"
              label="Confirmed Headcount"
              icon="groups"
              value={form.openings}
              onChange={(e) => setField('openings', e.target.value)}
            />
          </div>

          <FormTextarea
            id="vacInstructions"
            label="Application Instructions"
            rows={2}
            value={form.instructions}
            onChange={(e) => setField('instructions', e.target.value)}
            placeholder="Special submission notes (e.g. attach NMC license & recent procedure logbook)..."
          />
        </section>

        {/* Section E — Vacancy Publication */}
        <section className="hp-vac-pub-footer">
          <div className="hp-vac-pub-copy">
            <span className="hp-vac-step-badge">E</span>
            <div>
              <h4>Vacancy Publication</h4>
              <p>Save privately as a Draft for HR sign-off, or publish live for incoming candidates.</p>
            </div>
          </div>

          <div className="hp-vac-pub-actions">
            <Button type="button" variant="glass" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="glass"
              icon="edit_document"
              disabled={submitting}
              onClick={() => handleSubmit(false)}
            >
              {editingVacancy
                ? editingVacancy.status === 'Closed' || editingVacancy.status === 'Archived'
                  ? 'Save Changes'
                  : 'Save as Draft'
                : 'Save as Draft'}
            </Button>
            <Button
              type="button"
              variant="primary"
              icon="podcasts"
              disabled={submitting}
              onClick={() => handleSubmit(true)}
            >
              {editingVacancy ? 'Save & Publish' : 'Publish Vacancy'}
            </Button>
          </div>
        </section>
      </div>
    </Modal>
  );
};

export default CreateVacancyModal;
