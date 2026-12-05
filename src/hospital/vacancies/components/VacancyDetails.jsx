/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { Button } from '../../../shared/components/ui-elements';
import { Modal } from '../../../shared/components/modals';
import { formatDate } from '../../../shared/utils/formatters';
import {
  computeVacancyApplicationMetrics,
  formatSalaryRange,
  getDepartmentIcon,
  normalizeVacancyStatus,
} from '../../../shared/services/hospitalVacancyService';
import VacancyStatusBadge from './VacancyStatusBadge';

const VacancyDetails = ({
  vacancy,
  applications = [],
  isOpen,
  onClose,
  onEdit,
  onManageApplicants,
  onChangeStatus,
}) => {
  const status = vacancy ? normalizeVacancyStatus(vacancy) : 'Published';
  const metrics = useMemo(
    () =>
      vacancy
        ? computeVacancyApplicationMetrics(vacancy, applications)
        : { total: 0, shortlisted: 0, interviewed: 0, selected: 0, remainingOpenings: 0, openings: 1 },
    [vacancy, applications]
  );

  if (!vacancy) return null;

  const icon = getDepartmentIcon(vacancy.department, vacancy.jobCategory);
  const salaryText = formatSalaryRange(vacancy);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${vacancy.title} (${vacancy.vacancyId})`}
      icon={icon}
      size="lg"
    >
      <div className="hp-vac-details-modal">
        {/* Hero Summary Banner */}
        <div className="hp-vac-detail-hero">
          <div className="hp-vac-detail-hero-left">
            <div className="hp-vac-dept-orb is-lg" aria-hidden="true">
              <span className="material-symbols-outlined">{icon}</span>
            </div>
            <div>
              <div className="hp-vac-id-row">
                <span className="hp-vac-id-pill">{vacancy.vacancyId}</span>
                <VacancyStatusBadge status={status} variant="vacancy" />
                <span className="hp-vac-dept-chip">{vacancy.department}</span>
                <span className="hp-vac-mode-chip">{vacancy.jobCategory}</span>
              </div>
              <h3 className="hp-vac-detail-title">{vacancy.title}</h3>
              <p className="hp-vac-detail-sub">
                {vacancy.employmentType} · {vacancy.workMode} · {vacancy.location}
              </p>
            </div>
          </div>

          <div className="hp-vac-detail-stat-row">
            <div>
              <strong>{vacancy.openings}</strong>
              <span>Openings</span>
            </div>
            <div>
              <strong>{metrics.total}</strong>
              <span>Applicants</span>
            </div>
            <div>
              <strong>{metrics.shortlisted}</strong>
              <span>Shortlisted</span>
            </div>
            <div>
              <strong>{metrics.interviewed}</strong>
              <span>Interviews</span>
            </div>
          </div>
        </div>

        {/* Key Metadata Matrix */}
        <div className="hp-vac-detail-matrix">
          <div className="hp-vac-matrix-box">
            <span>Experience Required</span>
            <strong>{vacancy.experienceLabel}</strong>
          </div>
          <div className="hp-vac-matrix-box">
            <span>Qualification</span>
            <strong>{vacancy.qualifications}</strong>
          </div>
          <div className="hp-vac-matrix-box">
            <span>Compensation</span>
            <strong>{salaryText}</strong>
          </div>
          <div className="hp-vac-matrix-box">
            <span>Publication Date</span>
            <strong>{vacancy.publishedDate ? formatDate(vacancy.publishedDate) : 'Draft'}</strong>
          </div>
          <div className="hp-vac-matrix-box">
            <span>Closing Date</span>
            <strong>{vacancy.closingDate ? formatDate(vacancy.closingDate) : 'Open until filled'}</strong>
          </div>
          <div className="hp-vac-matrix-box">
            <span>Hiring Contact</span>
            <strong>{vacancy.contactPerson}</strong>
            <small>{vacancy.contactEmail} · {vacancy.contactPhone}</small>
          </div>
        </div>

        {/* Description & Responsibilities */}
        <div className="hp-vac-detail-section">
          <h4>Role Overview</h4>
          <p>{vacancy.description}</p>
        </div>

        {vacancy.responsibilities?.length > 0 && (
          <div className="hp-vac-detail-section">
            <h4>Key Responsibilities</h4>
            <ul className="hp-vac-bullet-list">
              {vacancy.responsibilities.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Skills, Certifications & Languages */}
        <div className="hp-vac-detail-columns">
          <div className="hp-vac-detail-section">
            <h4>Required Clinical Skills</h4>
            <div className="hp-vac-skill-chips">
              {(vacancy.requiredSkills || []).length > 0 ? (
                vacancy.requiredSkills.map((skill) => (
                  <span key={skill} className="hp-vac-skill-pill is-required">
                    {skill}
                  </span>
                ))
              ) : (
                <span className="hp-vac-muted-txt">Not specified</span>
              )}
            </div>
          </div>

          <div className="hp-vac-detail-section">
            <h4>Certifications &amp; Preferred Skills</h4>
            <div className="hp-vac-skill-chips">
              {[...(vacancy.certifications || []), ...(vacancy.preferredSkills || [])].length > 0 ? (
                [...(vacancy.certifications || []), ...(vacancy.preferredSkills || [])].map((tag) => (
                  <span key={tag} className="hp-vac-skill-pill">
                    {tag}
                  </span>
                ))
              ) : (
                <span className="hp-vac-muted-txt">Standard medical license verification</span>
              )}
            </div>
          </div>
        </div>

        {vacancy.instructions && (
          <div className="hp-vac-detail-note">
            <span className="material-symbols-outlined">info</span>
            <div>
              <strong>Application Instructions:</strong> {vacancy.instructions}
            </div>
          </div>
        )}

        {/* Modal Footer Actions */}
        <div className="hp-vac-detail-actions">
          <div className="hp-vac-detail-actions-left">
            <Button
              type="button"
              variant="glass"
              size="sm"
              icon="edit"
              onClick={() => {
                onClose();
                onEdit(vacancy);
              }}
            >
              Edit Vacancy
            </Button>

            <Button
              type="button"
              variant="glass"
              size="sm"
              icon={status === 'Published' ? 'unpublished' : 'podcasts'}
              onClick={() => {
                onChangeStatus(
                  vacancy,
                  status === 'Published' ? 'Draft' : 'Published',
                  status === 'Published' ? 'unpublish' : 'publish'
                );
              }}
            >
              {status === 'Published' ? 'Unpublish' : 'Publish'}
            </Button>

            {status !== 'Closed' && (
              <Button
                type="button"
                variant="glass"
                size="sm"
                icon="lock"
                onClick={() => onChangeStatus(vacancy, 'Closed', 'close')}
              >
                Close Vacancy
              </Button>
            )}

            {status !== 'Archived' && (
              <Button
                type="button"
                variant="glass"
                size="sm"
                icon="inventory_2"
                onClick={() => onChangeStatus(vacancy, 'Archived', 'archive')}
              >
                Archive
              </Button>
            )}
          </div>

          <Button
            type="button"
            variant="primary"
            icon="groups"
            onClick={() => {
              onClose();
              onManageApplicants(vacancy);
            }}
          >
            Manage Applicants ({metrics.total})
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default VacancyDetails;
