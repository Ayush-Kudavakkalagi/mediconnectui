import { useMemo, useState } from 'react';
import { useHospital } from '../../shared/hooks/useHospital';
import { Tabs } from '../../shared/components/navigation';
import {
  Badge,
  Button,
  GlassCard,
  Loader,
} from '../../shared/components/ui-elements';
import {
  FileUpload,
  FormDatePicker,
  FormInput,
  FormSelect,
  FormTextarea,
  SearchInput,
} from '../../shared/components/formelements';
import { AlertMessage, EmptyState } from '../../shared/components/feedback';
import { ConfirmDialog, Modal } from '../../shared/components/modals';
import { formatCurrency, formatDate } from '../../shared/utils/formatters';
import './vacancies.css';

const positionsList = [
  'General Practitioner',
  'Pediatrician',
  'Cardiologist',
  'Orthopedic Surgeon',
  'Dermatologist',
  'Neurologist',
  'Psychiatrist',
  'Radiologist',
  'Ophthalmologist',
  'Dentist',
];

const emptyVacancy = {
  position: 'Cardiologist',
  specialization: 'Interventional Cardiology',
  qualifications: 'MBBS, MD / MS',
  experience: '3+ Years',
  startDate: '2026-12-10',
  endDate: '2026-12-12',
  startTime: '09:00',
  endTime: '17:00',
  payment: '12000',
  openings: '2',
  location: '',
  deadline: '2026-12-09',
  description: '',
  attachmentName: '',
};

const Vacancies = () => {
  const {
    hospitalProfile,
    vacancies,
    vacanciesLoading,
    vacanciesError,
    createVacancy,
    editVacancy,
    deleteVacancy,
    toggleVacancyPublish,
    updateApplicantStatus,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState(emptyVacancy);
  const [errors, setErrors] = useState({});
  const [applicantsModalVacancyId, setApplicantsModalVacancyId] = useState(null);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredVacancies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vacancies.filter((v) => {
      const matchesTab =
        activeTab === 'all' ||
        (activeTab === 'published' && v.published && !v.accepted) ||
        (activeTab === 'unpublished' && !v.published) ||
        (activeTab === 'accepted' && v.accepted);
      const matchesQ =
        !q ||
        String(v.position || '').toLowerCase().includes(q) ||
        String(v.specialization || '').toLowerCase().includes(q) ||
        String(v.location || v.address || '').toLowerCase().includes(q);
      return matchesTab && matchesQ;
    });
  }, [vacancies, activeTab, search]);

  const activeApplicantsVacancy = useMemo(
    () =>
      vacancies.find(
        (v) =>
          v._id === applicantsModalVacancyId || v.id === applicantsModalVacancyId
      ) || null,
    [vacancies, applicantsModalVacancyId]
  );

  const openCreate = () => {
    setEditingId(null);
    setFormValues({
      ...emptyVacancy,
      location: hospitalProfile.address || hospitalProfile.city || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (vac) => {
    setEditingId(vac._id || vac.id);
    setFormValues({
      position: vac.position || 'Cardiologist',
      specialization: vac.specialization || vac.position || '',
      qualifications: vac.qualifications || 'MBBS, MD',
      experience: vac.experience || '2+ Years',
      startDate: vac.startDate || '',
      endDate: vac.endDate || '',
      startTime: vac.startTime || '',
      endTime: vac.endTime || '',
      payment: String(vac.payment || ''),
      openings: String(vac.openings || 1),
      location: vac.location || vac.address || '',
      deadline: vac.deadline || vac.endDate || '',
      description: vac.description || '',
      attachmentName: vac.attachmentName || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!formValues.position) errs.position = 'Job title is required';
    if (!formValues.startDate) errs.startDate = 'Start date is required';
    if (!formValues.endDate) errs.endDate = 'End date is required';
    if (!formValues.startTime) errs.startTime = 'Start time is required';
    if (!formValues.endTime) errs.endTime = 'End time is required';
    if (!formValues.payment) errs.payment = 'Compensation is required';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (editingId) {
      editVacancy(editingId, formValues);
    } else {
      await createVacancy(formValues);
    }
    setFormOpen(false);
  };

  return (
    <>
      <div className="hp-page-header">
        <div>
          <h1 className="hp-page-title">Doctor Vacancies &amp; Applicants</h1>
          <p className="hp-page-subtitle">
            Publish shift openings, manage applications, shortlist physicians, and track accepted shifts.
          </p>
        </div>

        <Button icon="add_business" onClick={openCreate}>
          Post New Vacancy
        </Button>
      </div>

      {vacanciesError && (
        <AlertMessage type="info">
          Backend API unreachable ({vacanciesError}). New vacancies created here will still work locally.
        </AlertMessage>
      )}

      <GlassCard className="hp-toolbar">
        <Tabs
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'all', label: `All (${vacancies.length})`, icon: 'work' },
            { id: 'published', label: 'Published', icon: 'public' },
            { id: 'unpublished', label: 'Unpublished', icon: 'visibility_off' },
            { id: 'accepted', label: 'Accepted', icon: 'check_circle' },
          ]}
        />
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search vacancy title, specialty, location..."
        />
      </GlassCard>

      {vacanciesLoading ? (
        <GlassCard>
          <Loader label="Loading hospital vacancies..." />
        </GlassCard>
      ) : filteredVacancies.length > 0 ? (
        <div className="hp-vac-grid">
          {filteredVacancies.map((vac) => {
            const vacId = vac._id || vac.id;
            const applicantsCount = (vac.applicants || []).length;

            return (
              <GlassCard key={vacId} className="hp-vac-card" interactive>
                <div className="hp-vac-head">
                  <div>
                    <h2 className="hp-vac-title">{vac.position}</h2>
                    <div className="hp-vac-sub">
                      {vac.specialization || vac.position} · {vac.openings || 1}{' '}
                      Opening(s)
                    </div>
                  </div>
                  <div className="hp-vac-badges">
                    <Badge tone={vac.accepted ? 'green' : vac.published ? 'blue' : 'gray'}>
                      {vac.accepted ? 'Accepted' : vac.published ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                </div>

                <div className="hp-vac-meta-grid">
                  <div>
                    <span className="material-symbols-outlined">payments</span>
                    <span>{formatCurrency(vac.payment)}</span>
                  </div>
                  <div>
                    <span className="material-symbols-outlined">school</span>
                    <span>{vac.qualifications || 'MBBS / MD'}</span>
                  </div>
                  <div>
                    <span className="material-symbols-outlined">calendar_month</span>
                    <span>
                      {formatDate(vac.startDate)} – {formatDate(vac.endDate)}
                    </span>
                  </div>
                  <div>
                    <span className="material-symbols-outlined">schedule</span>
                    <span>
                      {vac.startTime} – {vac.endTime}
                    </span>
                  </div>
                  <div>
                    <span className="material-symbols-outlined">location_on</span>
                    <span>{vac.location || vac.address || hospitalProfile.city}</span>
                  </div>
                  <div>
                    <span className="material-symbols-outlined">event_upcoming</span>
                    <span>Deadline: {formatDate(vac.deadline || vac.endDate)}</span>
                  </div>
                </div>

                {vac.description && <p className="hp-vac-desc">{vac.description}</p>}

                {vac.attachmentName && (
                  <div style={{ fontSize: '0.8rem', color: '#1474e6', fontWeight: 600 }}>
                    Attachment: {vac.attachmentName}
                  </div>
                )}

                <div className="hp-vac-actions">
                  <Button
                    size="sm"
                    variant="primary"
                    icon="group"
                    onClick={() => setApplicantsModalVacancyId(vacId)}
                  >
                    Applicants ({applicantsCount})
                  </Button>
                  <Button
                    size="sm"
                    variant="glass"
                    icon="edit"
                    onClick={() => openEdit(vac)}
                  >
                    Edit
                  </Button>
                  {!vac.accepted && (
                    <Button
                      size="sm"
                      variant="glass"
                      icon={vac.published ? 'visibility_off' : 'publish'}
                      onClick={() => toggleVacancyPublish(vacId)}
                    >
                      {vac.published ? 'Unpublish' : 'Publish'}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="danger"
                    icon="delete"
                    onClick={() => setDeleteTarget(vac)}
                  >
                    Delete
                  </Button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <GlassCard style={{ padding: '1.5rem' }}>
          <EmptyState
            icon="work_outline"
            title="No vacancies posted yet"
            description="Create a new doctor vacancy to connect with verified specialists."
            action={
              <Button icon="add_business" onClick={openCreate}>
                Post First Vacancy
              </Button>
            }
          />
        </GlassCard>
      )}

      {/* Create / Edit Vacancy Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Vacancy' : 'Create Doctor Vacancy'}
        icon="work"
        size="lg"
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <div className="hp-form-grid-2">
            <FormSelect
              id="vacPos"
              label="Job Title / Position *"
              icon="stethoscope"
              options={positionsList}
              value={formValues.position}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, position: e.target.value }))
              }
              error={errors.position}
            />
            <FormInput
              id="vacSpec"
              label="Specialization"
              icon="medical_services"
              value={formValues.specialization}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, specialization: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="vacQual"
              label="Required Qualifications"
              icon="school"
              value={formValues.qualifications}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, qualifications: e.target.value }))
              }
            />
            <FormInput
              id="vacExp"
              label="Experience Required"
              icon="work_history"
              value={formValues.experience}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, experience: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-2">
            <FormDatePicker
              id="vacStart"
              label="Start Date *"
              value={formValues.startDate}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, startDate: e.target.value }))
              }
              error={errors.startDate}
            />
            <FormDatePicker
              id="vacEnd"
              label="End Date *"
              value={formValues.endDate}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, endDate: e.target.value }))
              }
              error={errors.endDate}
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="vacStartTime"
              type="time"
              label="Start Time *"
              value={formValues.startTime}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, startTime: e.target.value }))
              }
              error={errors.startTime}
            />
            <FormInput
              id="vacEndTime"
              type="time"
              label="End Time *"
              value={formValues.endTime}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, endTime: e.target.value }))
              }
              error={errors.endTime}
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="vacPay"
              type="number"
              label="Compensation / Salary (₹) *"
              icon="payments"
              value={formValues.payment}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, payment: e.target.value }))
              }
              error={errors.payment}
            />
            <FormInput
              id="vacOpenings"
              type="number"
              min="1"
              label="Number of Openings"
              icon="groups"
              value={formValues.openings}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, openings: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="vacLoc"
              label="Job Location"
              icon="location_on"
              value={formValues.location}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, location: e.target.value }))
              }
            />
            <FormDatePicker
              id="vacDeadline"
              label="Application Deadline"
              value={formValues.deadline}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, deadline: e.target.value }))
              }
            />
          </div>

          <FormTextarea
            id="vacDesc"
            label="Job Description"
            placeholder="Shift responsibilities, ICU/OPD coverage notes..."
            value={formValues.description}
            onChange={(e) =>
              setFormValues((p) => ({ ...p, description: e.target.value }))
            }
          />

          <FileUpload
            id="vacAttachment"
            label="Upload Job Brief / Hospital Image (Optional)"
            accept=".pdf,.png,.jpg,.jpeg,.docx"
            fileName={formValues.attachmentName}
            onFileSelect={(file) =>
              setFormValues((p) => ({ ...p, attachmentName: file.name }))
            }
          />

          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" icon="publish">
              {editingId ? 'Save Vacancy' : 'Publish Vacancy'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Applicants Modal */}
      <Modal
        isOpen={Boolean(activeApplicantsVacancy)}
        onClose={() => setApplicantsModalVacancyId(null)}
        title={
          activeApplicantsVacancy
            ? `Applicants — ${activeApplicantsVacancy.position}`
            : 'Applicants'
        }
        icon="groups"
        size="lg"
      >
        {activeApplicantsVacancy && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {(activeApplicantsVacancy.applicants || []).map((app) => (
              <div className="hp-applicant-card" key={app.id}>
                <div className="hp-applicant-info">
                  <h4>{app.name}</h4>
                  <p>
                    {app.qualification} · {app.experience}
                  </p>
                  <div style={{ marginTop: '0.4rem' }}>
                    <Badge
                      tone={
                        app.status === 'Shortlisted' || app.status === 'Accepted'
                          ? 'green'
                          : app.status === 'Rejected'
                          ? 'red'
                          : 'blue'
                      }
                    >
                      {app.status}
                    </Badge>
                  </div>
                </div>

                <div className="hp-appt-actions">
                  <Button
                    size="sm"
                    variant="glass"
                    icon="person"
                    onClick={() => setSelectedApplicant(app)}
                  >
                    Profile
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    icon="check"
                    onClick={() =>
                      updateApplicantStatus(
                        activeApplicantsVacancy._id || activeApplicantsVacancy.id,
                        app.id,
                        'Shortlisted'
                      )
                    }
                  >
                    Shortlist
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    icon="close"
                    onClick={() =>
                      updateApplicantStatus(
                        activeApplicantsVacancy._id || activeApplicantsVacancy.id,
                        app.id,
                        'Rejected'
                      )
                    }
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Applicant Profile Modal */}
      <Modal
        isOpen={Boolean(selectedApplicant)}
        onClose={() => setSelectedApplicant(null)}
        title="Applicant Profile"
        icon="stethoscope"
      >
        {selectedApplicant && (
          <div className="hp-detail-list">
            <div className="hp-detail-item">
              <small>Doctor Name</small>
              <strong>{selectedApplicant.name}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Status</small>
              <strong>{selectedApplicant.status}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Qualification</small>
              <strong>{selectedApplicant.qualification}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Experience</small>
              <strong>{selectedApplicant.experience}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Email</small>
              <strong>{selectedApplicant.email || '—'}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Phone</small>
              <strong>{selectedApplicant.phone || '—'}</strong>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() =>
          deleteVacancy(deleteTarget._id || deleteTarget.id)
        }
        title="Delete Vacancy"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.position}" vacancy permanently?`
            : ''
        }
        confirmLabel="Delete Vacancy"
      />
    </>
  );
};

export default Vacancies;
