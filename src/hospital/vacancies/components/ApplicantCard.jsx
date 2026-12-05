/* eslint-disable react/prop-types */
import { GlassCard } from '../../../shared/components/ui-elements';
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import VacancyStatusBadge from './VacancyStatusBadge';

const ApplicantCard = ({
  applicant,
  onViewProfile,
  onViewResume,
  onShortlist,
  onReject,
  onScheduleInterview,
}) => (
  <GlassCard className="hp-app-mobile-card" interactive>
    <div className="hp-app-card-head">
      <div className="hp-app-identity">
        <div className="hp-app-avatar">
          {applicant.profilePhoto ? (
            <img src={applicant.profilePhoto} alt={applicant.applicantName} />
          ) : (
            <span>{getInitials(applicant.applicantName)}</span>
          )}
        </div>
        <div>
          <span className="hp-vac-id-pill">{applicant.applicationId}</span>
          <h4>{applicant.applicantName}</h4>
          <p>{applicant.vacancyTitle}</p>
        </div>
      </div>
      <VacancyStatusBadge status={applicant.status} variant="applicant" />
    </div>

    <div className="hp-app-card-specs">
      <div>
        <span>Qualification</span>
        <strong>{applicant.highestQualification}</strong>
      </div>
      <div>
        <span>Experience</span>
        <strong>{applicant.experienceLabel}</strong>
      </div>
      <div>
        <span>Applied Date</span>
        <strong>{formatDate(applicant.appliedDate)}</strong>
      </div>
      <div>
        <span>Contact</span>
        <strong>{applicant.phone}</strong>
      </div>
    </div>

    <div className="hp-app-card-actions">
      <button
        type="button"
        className="hp-vac-card-btn"
        onClick={() => onViewProfile(applicant)}
      >
        <span className="material-symbols-outlined">person</span>
        <span>Profile</span>
      </button>
      <button
        type="button"
        className="hp-vac-card-btn"
        onClick={() => onViewResume(applicant)}
      >
        <span className="material-symbols-outlined">description</span>
        <span>Resume</span>
      </button>
      {applicant.status !== 'Shortlisted' && applicant.status !== 'Selected' && (
        <button
          type="button"
          className="hp-vac-card-btn is-teal"
          onClick={() => onShortlist(applicant)}
        >
          <span className="material-symbols-outlined">verified</span>
          <span>Shortlist</span>
        </button>
      )}
      {applicant.status !== 'Rejected' && applicant.status !== 'Selected' && (
        <button
          type="button"
          className="hp-vac-card-btn is-primary"
          onClick={() => onScheduleInterview(applicant)}
        >
          <span className="material-symbols-outlined">event_available</span>
          <span>Interview</span>
        </button>
      )}
      {applicant.status !== 'Rejected' && (
        <button
          type="button"
          className="hp-vac-card-btn is-danger"
          onClick={() => onReject(applicant)}
        >
          <span className="material-symbols-outlined">close</span>
          <span>Reject</span>
        </button>
      )}
    </div>
  </GlassCard>
);

export default ApplicantCard;
