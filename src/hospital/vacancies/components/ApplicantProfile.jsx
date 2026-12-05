/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { Button } from '../../../shared/components/ui-elements';
import { FormSelect, FormTextarea } from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import { APPLICATION_STATUSES } from '../../../shared/services/hospitalApplicationService';
import VacancyStatusBadge from './VacancyStatusBadge';
import ApplicantDocuments from './ApplicantDocuments';
import ApplicationTimeline from './ApplicationTimeline';
import InterviewDetails from './InterviewDetails';

const ApplicantProfile = ({
  applicant,
  interviews = [],
  isOpen,
  initialSection = 'overview',
  initialPreviewDoc = null,
  onClearInitialPreview,
  onClose,
  onUpdateStatus,
  onScheduleInterview,
  onRescheduleInterview,
  onCancelInterview,
  onRejectApplicant,
}) => {
  const [section, setSection] = useState(initialSection);
  const [nextStatus, setNextStatus] = useState(applicant?.status || 'New');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (isOpen && applicant) {
      setSection(initialSection);
      setNextStatus(applicant.status);
      setRemarks('');
    }
  }, [isOpen, applicant, initialSection]);

  if (!applicant) return null;

  const scopedInterviews = interviews.filter(
    (iv) => iv.applicationId === applicant.applicationId || iv.applicationId === applicant.id
  );

  const handleApplyStatus = (e) => {
    e.preventDefault();
    if (nextStatus === applicant.status && !remarks.trim()) return;
    onUpdateStatus(applicant, nextStatus, remarks);
    setRemarks('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Candidate Profile · ${applicant.applicationId}`}
      icon="badge"
      size="lg"
    >
      <div className="hp-app-profile-modal">
        {/* Candidate Profile Hero */}
        <div className="hp-app-prof-hero">
          <div className="hp-app-prof-identity">
            <div className="hp-app-avatar lg">
              {applicant.profilePhoto ? (
                <img src={applicant.profilePhoto} alt={applicant.applicantName} />
              ) : (
                <span>{getInitials(applicant.applicantName)}</span>
              )}
            </div>
            <div>
              <div className="hp-vac-id-row">
                <span className="hp-vac-id-pill">{applicant.applicationId}</span>
                <VacancyStatusBadge status={applicant.status} variant="applicant" />
              </div>
              <h3>{applicant.applicantName}</h3>
              <p>
                {applicant.currentJobTitle} · {applicant.previousOrganization}
              </p>
              <span className="hp-app-prof-role-tag">
                Applied for: <strong>{applicant.vacancyTitle}</strong> ({applicant.vacancyId})
              </span>
            </div>
          </div>

          <div className="hp-app-prof-quick-actions">
            {applicant.status !== 'Shortlisted' && applicant.status !== 'Selected' && (
              <Button
                type="button"
                size="sm"
                variant="glass"
                icon="verified"
                onClick={() => onUpdateStatus(applicant, 'Shortlisted', 'Shortlisted from candidate profile.')}
              >
                Shortlist
              </Button>
            )}
            {applicant.status !== 'Rejected' && (
              <Button
                type="button"
                size="sm"
                variant="primary"
                icon="event_available"
                onClick={() => onScheduleInterview(applicant)}
              >
                Schedule Interview
              </Button>
            )}
            {applicant.status !== 'Rejected' && (
              <Button
                type="button"
                size="sm"
                variant="danger"
                icon="cancel"
                onClick={() => onRejectApplicant(applicant)}
              >
                Reject
              </Button>
            )}
          </div>
        </div>

        {/* Internal Profile Navigation Tabs */}
        <div className="hp-app-prof-tabs" role="tablist">
          {[
            { key: 'overview', label: 'Candidate Overview', icon: 'person' },
            {
              key: 'documents',
              label: `Documents (${(applicant.documents || []).length})`,
              icon: 'folder_shared',
            },
            {
              key: 'interviews',
              label: `Interviews (${scopedInterviews.length})`,
              icon: 'event_available',
            },
            {
              key: 'timeline',
              label: `Status History (${(applicant.history || []).length})`,
              icon: 'timeline',
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={section === tab.key}
              className={`hp-app-prof-tab ${section === tab.key ? 'is-active' : ''}`}
              onClick={() => setSection(tab.key)}
            >
              <span className="material-symbols-outlined">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Section 1: Overview & Pipeline Transition */}
        {section === 'overview' && (
          <div className="hp-app-prof-overview">
            <div className="hp-app-info-cards">
              <div className="hp-app-info-block">
                <h4>Personal &amp; Contact Information</h4>
                <dl className="hp-app-dl">
                  <div>
                    <dt>Full Name</dt>
                    <dd>{applicant.applicantName}</dd>
                  </div>
                  <div>
                    <dt>Email Address</dt>
                    <dd>{applicant.email}</dd>
                  </div>
                  <div>
                    <dt>Phone Number</dt>
                    <dd>{applicant.phone}</dd>
                  </div>
                  <div>
                    <dt>Location</dt>
                    <dd>{applicant.location}</dd>
                  </div>
                </dl>
              </div>

              <div className="hp-app-info-block">
                <h4>Professional Credentials</h4>
                <dl className="hp-app-dl">
                  <div>
                    <dt>Current Job Title</dt>
                    <dd>{applicant.currentJobTitle}</dd>
                  </div>
                  <div>
                    <dt>Total Experience</dt>
                    <dd>{applicant.experienceLabel}</dd>
                  </div>
                  <div>
                    <dt>Previous Organization</dt>
                    <dd>{applicant.previousOrganization}</dd>
                  </div>
                  <div>
                    <dt>Highest Qualification</dt>
                    <dd>{applicant.highestQualification}</dd>
                  </div>
                  <div>
                    <dt>Specialization</dt>
                    <dd>{applicant.specialization}</dd>
                  </div>
                  <div>
                    <dt>Applied On</dt>
                    <dd>{formatDate(applicant.appliedDate)}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="hp-app-info-block">
              <h4>Clinical &amp; Operational Skills</h4>
              <div className="hp-vac-skill-chips">
                {(applicant.skills || []).map((skill) => (
                  <span key={skill} className="hp-vac-skill-pill is-required">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <form className="hp-app-status-updater" onSubmit={handleApplyStatus}>
              <h4>Update Application Status (Appends Audit History)</h4>
              <div className="hp-app-updater-row">
                <FormSelect
                  id="profileStageSelect"
                  label="Move Candidate Stage"
                  icon="flag"
                  value={nextStatus}
                  options={APPLICATION_STATUSES}
                  onChange={(e) => setNextStatus(e.target.value)}
                />
                <FormTextarea
                  id="profileStageRemarks"
                  label="Admin Remarks"
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Optional screening notes or interview feedback..."
                />
              </div>
              <div className="hp-app-updater-actions">
                <Button type="submit" size="sm" variant="primary" icon="save">
                  Update Pipeline Status
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Section 2: Protected Documents */}
        {section === 'documents' && (
          <ApplicantDocuments
            applicant={applicant}
            initialPreviewDoc={initialPreviewDoc}
            onClearInitialPreview={onClearInitialPreview}
          />
        )}

        {/* Section 3: Interviews */}
        {section === 'interviews' && (
          <InterviewDetails
            interviews={scopedInterviews}
            emptyLabel="No interviews have been scheduled for this candidate yet."
            onScheduleNew={
              applicant.status !== 'Rejected'
                ? () => onScheduleInterview(applicant)
                : undefined
            }
            onReschedule={onRescheduleInterview}
            onCancelInterview={onCancelInterview}
          />
        )}

        {/* Section 4: Non-overwriting Timeline */}
        {section === 'timeline' && (
          <ApplicationTimeline history={applicant.history || []} />
        )}
      </div>
    </Modal>
  );
};

export default ApplicantProfile;
