/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormInput } from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';
import { formatDate } from '../../../shared/utils/formatters';
import {
  exportApplicationsToCsv,
  isVacancyOpenForApplications,
  normalizeVacancyStatus,
} from '../../../shared/services/hospitalVacancyService';
import { matchesApplicantExperience } from '../../../shared/services/hospitalApplicationService';
import VacancyStatusBadge from './VacancyStatusBadge';
import ApplicantStats from './ApplicantStats';
import RecruitmentPipeline from './RecruitmentPipeline';
import ApplicantTabs from './ApplicantTabs';
import ApplicantFilters from './ApplicantFilters';
import ApplicantTable from './ApplicantTable';
import InterviewDetails from './InterviewDetails';
import ApplicantProfile from './ApplicantProfile';
import ScheduleInterviewModal from './ScheduleInterviewModal';
import VacancyConfirmationModal from './VacancyConfirmationModal';

const INITIAL_APP_FILTERS = {
  search: '',
  status: '',
  experienceRange: '',
  qualification: '',
  appliedDate: '',
};

const emptyCandidateForm = {
  applicantName: '',
  email: '',
  phone: '',
  location: '',
  currentJobTitle: '',
  totalExperienceYears: '3',
  previousOrganization: '',
  highestQualification: '',
  specialization: '',
  skillsText: '',
  resumeName: '',
  remarks: '',
};

const ApplicantManagement = ({
  vacancy,
  vacancies = [],
  applications = [],
  interviews = [],
  hospitalProfile = {},
  onBackToVacancies,
  onSelectVacancyScope,
  onSubmitApplicant,
  onTransitionApplicant,
  onScheduleInterview,
  onRescheduleInterview,
  onCancelInterview,
}) => {
  const [subView, setSubView] = useState('candidates'); // 'candidates' | 'interviews'
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState(INITIAL_APP_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 160);

  const [selectedApplicantId, setSelectedApplicantId] = useState(null);
  const [profileSection, setProfileSection] = useState('overview');
  const [initialPreviewDoc, setInitialPreviewDoc] = useState(null);

  const [interviewModalState, setInterviewModalState] = useState({
    open: false,
    applicant: null,
    editingInterview: null,
  });

  const [rejectTarget, setRejectTarget] = useState(null);
  const [cancelInterviewTarget, setCancelInterviewTarget] = useState(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [candidateForm, setCandidateForm] = useState(emptyCandidateForm);
  const [candidateError, setCandidateError] = useState('');

  const scopedApplications = useMemo(() => {
    if (!vacancy) return applications;
    return applications.filter(
      (app) => app.vacancyId === vacancy.vacancyId || app.vacancyId === vacancy.id
    );
  }, [applications, vacancy]);

  const scopedInterviews = useMemo(() => {
    if (!vacancy) return interviews;
    return interviews.filter(
      (iv) => iv.vacancyId === vacancy.vacancyId || iv.vacancyId === vacancy.id
    );
  }, [interviews, vacancy]);

  const tabCounts = useMemo(
    () => ({
      all: scopedApplications.length,
      New: scopedApplications.filter((a) => a.status === 'New').length,
      'Under Review': scopedApplications.filter((a) => a.status === 'Under Review').length,
      Shortlisted: scopedApplications.filter((a) => a.status === 'Shortlisted').length,
      'Interview Scheduled': scopedApplications.filter((a) => a.status === 'Interview Scheduled').length,
      Selected: scopedApplications.filter((a) => a.status === 'Selected').length,
      Rejected: scopedApplications.filter((a) => a.status === 'Rejected').length,
    }),
    [scopedApplications]
  );

  const qualificationsList = useMemo(() => {
    const set = new Set();
    scopedApplications.forEach((a) => {
      if (a.highestQualification) set.add(a.highestQualification);
    });
    return Array.from(set);
  }, [scopedApplications]);

  const filteredApplications = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return scopedApplications.filter((app) => {
      if (activeTab !== 'all' && app.status !== activeTab) return false;
      if (filters.status && app.status !== filters.status) return false;
      if (!matchesApplicantExperience(app, filters.experienceRange)) return false;
      if (filters.qualification && app.highestQualification !== filters.qualification) {
        return false;
      }
      if (filters.appliedDate && app.appliedDate !== filters.appliedDate) return false;
      if (q) {
        const hay = [
          app.applicantName,
          app.applicationId,
          app.email,
          app.phone,
          app.highestQualification,
          app.vacancyTitle,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scopedApplications, activeTab, filters, debouncedSearch]);

  const hasActiveFilters = Boolean(
    filters.search.trim() ||
      filters.status ||
      filters.experienceRange ||
      filters.qualification ||
      filters.appliedDate
  );

  const selectedApplicant = useMemo(
    () =>
      applications.find(
        (a) => a.applicationId === selectedApplicantId || a.id === selectedApplicantId
      ) || null,
    [applications, selectedApplicantId]
  );

  const vacancyEligibility = vacancy
    ? isVacancyOpenForApplications(vacancy)
    : { open: false, reason: 'Select an open vacancy to log a candidate application.' };

  const handleOpenProfile = (app, section = 'overview', previewDoc = null) => {
    setSelectedApplicantId(app.applicationId || app.id);
    setProfileSection(section);
    setInitialPreviewDoc(previewDoc);
  };

  const handleOpenResume = (app) => {
    const firstDoc =
      app.documents?.find((d) => String(d.category).toLowerCase().includes('resume')) ||
      app.documents?.[0] ||
      null;
    handleOpenProfile(app, 'documents', firstDoc);
  };

  const handleCandidateSubmit = (e) => {
    e.preventDefault();
    if (!vacancy) return;
    if (!candidateForm.applicantName.trim() || !candidateForm.email.trim() || !candidateForm.phone.trim()) {
      setCandidateError('Applicant name, email, and phone number are required.');
      return;
    }

    const res = onSubmitApplicant(vacancy, {
      applicantName: candidateForm.applicantName.trim(),
      email: candidateForm.email.trim(),
      phone: candidateForm.phone.trim(),
      location: candidateForm.location.trim() || 'Mumbai, Maharashtra',
      currentJobTitle: candidateForm.currentJobTitle.trim() || 'Specialist Applicant',
      totalExperienceYears: Number(candidateForm.totalExperienceYears) || 0,
      experienceLabel: `${Number(candidateForm.totalExperienceYears) || 0} Years`,
      previousOrganization: candidateForm.previousOrganization.trim() || 'Not specified',
      highestQualification: candidateForm.highestQualification.trim() || 'MBBS / MD',
      specialization: candidateForm.specialization.trim() || vacancy.department,
      skills: candidateForm.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      documents: candidateForm.resumeName.trim()
        ? [
            {
              id: `DOC-${Date.now()}`,
              category: 'Resume / CV',
              name: candidateForm.resumeName.trim(),
              type: 'application/pdf',
              sizeLabel: '980 KB',
              uploadedAt: new Date().toISOString().slice(0, 10),
              verified: false,
            },
          ]
        : [],
      remarks: candidateForm.remarks.trim(),
    });

    if (!res?.ok) {
      setCandidateError(res?.error || 'Unable to log candidate application.');
      return;
    }
    setCandidateForm(emptyCandidateForm);
    setCandidateError('');
    setAddModalOpen(false);
  };

  return (
    <div className="hp-app-mgmt-shell">
      {/* Top Context & Navigation Header */}
      <GlassCard className="hp-app-context-bar">
        <div className="hp-app-context-left">
          <button
            type="button"
            className="hp-app-back-btn"
            onClick={onBackToVacancies}
          >
            <span className="material-symbols-outlined">arrow_back</span>
            <span>Back to Vacancies</span>
          </button>

          <div className="hp-app-context-info">
            <div className="hp-vac-id-row">
              {vacancy ? (
                <>
                  <span className="hp-vac-id-pill">{vacancy.vacancyId}</span>
                  <VacancyStatusBadge
                    status={normalizeVacancyStatus(vacancy)}
                    variant="vacancy"
                  />
                  <span className="hp-vac-dept-chip">{vacancy.department}</span>
                </>
              ) : (
                <span className="hp-vac-id-pill">ALL VACANCIES</span>
              )}
            </div>
            <h2>{vacancy ? vacancy.title : 'Hospital Candidate Directory'}</h2>
            <p>
              {vacancy
                ? `${vacancy.employmentType} · ${vacancy.workMode} · ${vacancy.openings} Openings · Closes ${
                    vacancy.closingDate ? formatDate(vacancy.closingDate) : 'Open'
                  }`
                : `Reviewing ${applications.length} candidates across ${vacancies.length} hospital requisitions.`}
            </p>
          </div>
        </div>

        <div className="hp-app-context-actions">
          <div className="hp-vac-view-switch" role="group" aria-label="Workspace subview">
            <button
              type="button"
              className={`hp-vac-switch-btn ${subView === 'candidates' ? 'is-active' : ''}`}
              onClick={() => setSubView('candidates')}
            >
              <span className="material-symbols-outlined">groups</span>
              <span>Applicants ({scopedApplications.length})</span>
            </button>
            <button
              type="button"
              className={`hp-vac-switch-btn ${subView === 'interviews' ? 'is-active' : ''}`}
              onClick={() => setSubView('interviews')}
            >
              <span className="material-symbols-outlined">event_available</span>
              <span>Interviews ({scopedInterviews.length})</span>
            </button>
          </div>

          <Button
            type="button"
            variant="glass"
            icon="download"
            onClick={() =>
              exportApplicationsToCsv(
                scopedApplications,
                vacancy ? `${vacancy.vacancyId.toLowerCase()}-applicants` : 'all-applicants'
              )
            }
          >
            Export CSV
          </Button>

          {vacancy && (
            <Button
              type="button"
              variant="primary"
              icon="person_add"
              onClick={() => {
                setCandidateError('');
                setAddModalOpen(true);
              }}
            >
              Log Candidate
            </Button>
          )}
        </div>
      </GlassCard>

      {vacancy && !vacancyEligibility.open && (
        <div className="hp-app-closed-alert">
          <span className="material-symbols-outlined">lock</span>
          <span>
            <strong>Application Intake Restricted:</strong> {vacancyEligibility.reason} Existing
            candidate dossiers and recruitment history remain accessible below.
          </span>
        </div>
      )}

      {!vacancy && vacancies.length > 0 && (
        <div className="hp-app-vacancy-pills">
          <span>Quick Filter by Vacancy:</span>
          {vacancies.slice(0, 6).map((v) => (
            <button
              key={v.vacancyId}
              type="button"
              className="hp-vac-filter-chip"
              onClick={() => onSelectVacancyScope(v)}
            >
              <span>
                {v.vacancyId} · {v.title}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Statistics & Interactive Recruitment Pipeline */}
      <ApplicantStats applications={scopedApplications} />

      <RecruitmentPipeline
        applications={scopedApplications}
        activeStage={activeTab}
        onSelectStage={(stage) => {
          setSubView('candidates');
          setActiveTab(stage);
        }}
      />

      {subView === 'candidates' ? (
        <>
          <ApplicantTabs
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            counts={tabCounts}
          />

          <ApplicantFilters
            filters={filters}
            onChangeFilter={(key, val) => setFilters((p) => ({ ...p, [key]: val }))}
            onClearFilters={() => setFilters(INITIAL_APP_FILTERS)}
            qualifications={qualificationsList}
            hasActiveFilters={hasActiveFilters}
          />

          <ApplicantTable
            applicants={filteredApplications}
            interviews={scopedInterviews}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={() => {
              setFilters(INITIAL_APP_FILTERS);
              setActiveTab('all');
            }}
            onViewProfile={(app) => handleOpenProfile(app, 'overview')}
            onViewResume={handleOpenResume}
            onShortlist={(app) =>
              onTransitionApplicant(app.applicationId, 'Shortlisted', 'Shortlisted from applicant directory.')
            }
            onMoveStatus={(app, status) =>
              onTransitionApplicant(app.applicationId, status, `Status updated to ${status}.`)
            }
            onReject={(app) => setRejectTarget(app)}
            onScheduleInterview={(app) =>
              setInterviewModalState({ open: true, applicant: app, editingInterview: null })
            }
          />
        </>
      ) : (
        <InterviewDetails
          interviews={scopedInterviews}
          emptyLabel={
            vacancy
              ? `No interviews have been scheduled yet for ${vacancy.title}.`
              : 'No interviews scheduled across hospital vacancies.'
          }
          onReschedule={(iv) => {
            const matchedApp = applications.find(
              (a) => a.applicationId === iv.applicationId || a.id === iv.applicationId
            );
            setInterviewModalState({
              open: true,
              applicant: matchedApp || null,
              editingInterview: iv,
            });
          }}
          onCancelInterview={(iv) => setCancelInterviewTarget(iv)}
        />
      )}

      {/* Candidate Detailed Profile Modal */}
      <ApplicantProfile
        applicant={selectedApplicant}
        interviews={interviews}
        isOpen={Boolean(selectedApplicant)}
        initialSection={profileSection}
        initialPreviewDoc={initialPreviewDoc}
        onClearInitialPreview={() => setInitialPreviewDoc(null)}
        onClose={() => setSelectedApplicantId(null)}
        onUpdateStatus={(app, status, remarks) =>
          onTransitionApplicant(app.applicationId || app.id, status, remarks)
        }
        onScheduleInterview={(app) =>
          setInterviewModalState({ open: true, applicant: app, editingInterview: null })
        }
        onRescheduleInterview={(iv) =>
          setInterviewModalState({
            open: true,
            applicant: selectedApplicant,
            editingInterview: iv,
          })
        }
        onCancelInterview={(iv) => setCancelInterviewTarget(iv)}
        onRejectApplicant={(app) => setRejectTarget(app)}
      />

      {/* Interview Scheduling / Rescheduling Modal */}
      <ScheduleInterviewModal
        isOpen={interviewModalState.open}
        onClose={() =>
          setInterviewModalState({ open: false, applicant: null, editingInterview: null })
        }
        applicant={interviewModalState.applicant}
        vacancy={vacancy}
        editingInterview={interviewModalState.editingInterview}
        hospitalProfile={hospitalProfile}
        onConfirmSchedule={(form, existingIv) => {
          if (existingIv) {
            onRescheduleInterview(existingIv.interviewId || existingIv.id, form);
          } else {
            onScheduleInterview(interviewModalState.applicant, vacancy, form);
          }
        }}
      />

      {/* Reject Candidate Confirmation */}
      <VacancyConfirmationModal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject Candidate · ${rejectTarget?.applicantName || ''}`}
        icon="cancel"
        confirmVariant="danger"
        confirmLabel="Confirm Rejection"
        showRemarks
        remarksLabel="Rejection Remarks (Recorded in Audit History)"
        remarksPlaceholder="e.g. Insufficient ICU shift hours or specialty mismatch..."
        message={`Are you sure you want to reject ${rejectTarget?.applicantName} for ${rejectTarget?.vacancyTitle}? This transition is logged permanently in the candidate's recruitment timeline.`}
        onConfirm={(remarks) => {
          if (rejectTarget) {
            onTransitionApplicant(
              rejectTarget.applicationId || rejectTarget.id,
              'Rejected',
              remarks || 'Marked Rejected by Hospital Administration.'
            );
          }
        }}
      />

      {/* Cancel Interview Confirmation */}
      <VacancyConfirmationModal
        isOpen={Boolean(cancelInterviewTarget)}
        onClose={() => setCancelInterviewTarget(null)}
        title={`Cancel Interview · ${cancelInterviewTarget?.interviewId || ''}`}
        icon="event_busy"
        confirmVariant="danger"
        confirmLabel="Cancel Interview"
        requireRemarks
        remarksLabel="Cancellation Reason *"
        remarksPlaceholder="Provide reason for cancelling this scheduled panel..."
        message={`Cancel the ${cancelInterviewTarget?.interviewType} interview scheduled for ${cancelInterviewTarget?.applicantName}?`}
        onConfirm={(reason) => {
          if (cancelInterviewTarget) {
            onCancelInterview(
              cancelInterviewTarget.interviewId || cancelInterviewTarget.id,
              reason
            );
          }
        }}
      />

      {/* Log New Candidate Modal (Demonstrates Duplicate & Closed-Date Enforcement) */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title={`Log Candidate Application · ${vacancy?.vacancyId || ''}`}
        icon="person_add"
        size="lg"
      >
        <form className="hp-int-form" onSubmit={handleCandidateSubmit}>
          {!vacancyEligibility.open && (
            <div className="hp-app-closed-alert">
              <span className="material-symbols-outlined">block</span>
              <span>{vacancyEligibility.reason}</span>
            </div>
          )}

          {candidateError && (
            <div className="hp-app-closed-alert">
              <span className="material-symbols-outlined">error</span>
              <span>{candidateError}</span>
            </div>
          )}

          <div className="hp-vac-form-grid">
            <FormInput
              id="candName"
              label="Full Name *"
              icon="person"
              value={candidateForm.applicantName}
              onChange={(e) => setCandidateForm((p) => ({ ...p, applicantName: e.target.value }))}
              placeholder="Dr. Meera Kulkarni"
            />
            <FormInput
              id="candEmail"
              type="email"
              label="Email Address *"
              icon="mail"
              value={candidateForm.email}
              onChange={(e) => setCandidateForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="candidate@domain.com"
            />
            <FormInput
              id="candPhone"
              label="Phone Number *"
              icon="call"
              value={candidateForm.phone}
              onChange={(e) => setCandidateForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+91 98200 11223"
            />
            <FormInput
              id="candQualification"
              label="Highest Qualification"
              icon="school"
              value={candidateForm.highestQualification}
              onChange={(e) =>
                setCandidateForm((p) => ({ ...p, highestQualification: e.target.value }))
              }
              placeholder="MBBS, MD"
            />
            <FormInput
              id="candExp"
              type="number"
              min="0"
              label="Total Experience (Years)"
              icon="work_history"
              value={candidateForm.totalExperienceYears}
              onChange={(e) =>
                setCandidateForm((p) => ({ ...p, totalExperienceYears: e.target.value }))
              }
            />
            <FormInput
              id="candOrg"
              label="Previous Organization"
              icon="apartment"
              value={candidateForm.previousOrganization}
              onChange={(e) =>
                setCandidateForm((p) => ({ ...p, previousOrganization: e.target.value }))
              }
              placeholder="Lilavati Hospital"
            />
            <FormInput
              id="candTitle"
              label="Current Role Title"
              icon="work"
              value={candidateForm.currentJobTitle}
              onChange={(e) =>
                setCandidateForm((p) => ({ ...p, currentJobTitle: e.target.value }))
              }
              placeholder="Associate Consultant"
            />
            <FormInput
              id="candResumeName"
              label="Resume File Reference"
              icon="description"
              value={candidateForm.resumeName}
              onChange={(e) => setCandidateForm((p) => ({ ...p, resumeName: e.target.value }))}
              placeholder="Candidate_Resume_2026.pdf"
            />
          </div>

          <FormInput
            id="candSkills"
            label="Key Skills (comma separated)"
            icon="medical_services"
            value={candidateForm.skillsText}
            onChange={(e) => setCandidateForm((p) => ({ ...p, skillsText: e.target.value }))}
            placeholder="ACLS, ICU Care, Triage"
          />

          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              icon="person_add"
              disabled={!vacancyEligibility.open}
            >
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ApplicantManagement;
