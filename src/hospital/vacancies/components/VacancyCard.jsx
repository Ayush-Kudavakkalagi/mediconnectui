/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GlassCard } from '../../../shared/components/ui-elements';
import { formatDate } from '../../../shared/utils/formatters';
import {
  computeVacancyApplicationMetrics,
  formatSalaryRange,
  getDepartmentIcon,
  normalizeVacancyStatus,
} from '../../../shared/services/hospitalVacancyService';
import VacancyStatusBadge from './VacancyStatusBadge';

const VacancyCard = ({
  vacancy,
  applications = [],
  onViewDetails,
  onManageApplicants,
  onEdit,
  onDuplicate,
  onChangeStatus,
  onDelete,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const status = normalizeVacancyStatus(vacancy);
  const deptIcon = getDepartmentIcon(vacancy.department, vacancy.jobCategory);
  const salaryLabel = formatSalaryRange(vacancy);

  const metrics = useMemo(
    () => computeVacancyApplicationMetrics(vacancy, applications),
    [vacancy, applications]
  );

  const updateMenuPos = () => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = 212;
    const estHeight = 225;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estHeight && rect.top > estHeight;
    setMenuStyle({
      position: 'fixed',
      top: openUp ? Math.max(8, rect.top - estHeight - 6) : rect.bottom + 6,
      left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)),
      width: menuWidth,
    });
  };

  useEffect(() => {
    if (!moreOpen) return undefined;
    updateMenuPos();
    const handleOutside = (e) => {
      if (btnRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) {
        return;
      }
      setMoreOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    const handleReposition = () => updateMenuPos();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [moreOpen]);

  const totalBarBase = Math.max(1, metrics.total);
  const selectedPct = Math.round((metrics.selected / totalBarBase) * 100);
  const interviewPct = Math.round((metrics.interviewed / totalBarBase) * 100);
  const shortlistedPct = Math.round((metrics.shortlisted / totalBarBase) * 100);

  return (
    <GlassCard className={`hp-vac-pro-card status-${status.toLowerCase()}`} interactive>
      {/* Top Section */}
      <div className="hp-vac-card-top">
        <div className="hp-vac-card-brand">
          <div className="hp-vac-dept-orb" aria-hidden="true">
            <span className="material-symbols-outlined">{deptIcon}</span>
          </div>
          <div className="hp-vac-card-heading">
            <div className="hp-vac-id-row">
              <span className="hp-vac-id-pill">{vacancy.vacancyId}</span>
              <span className="hp-vac-pub-date">
                {vacancy.publishedDate
                  ? `Published ${formatDate(vacancy.publishedDate)}`
                  : 'Draft · Not Published'}
              </span>
            </div>
            <h3 className="hp-vac-card-title">{vacancy.title}</h3>
          </div>
        </div>
        <VacancyStatusBadge status={status} variant="vacancy" />
      </div>

      {/* Middle Details Grid */}
      <div className="hp-vac-chip-strip">
        <span className="hp-vac-dept-chip">
          <span className="material-symbols-outlined">domain</span>
          {vacancy.department}
        </span>
        <span className="hp-vac-mode-chip">
          <span className="material-symbols-outlined">schedule</span>
          {vacancy.employmentType} · {vacancy.workMode}
        </span>
        <span className="hp-vac-openings-chip">
          <span className="material-symbols-outlined">person_add</span>
          {vacancy.openings} {vacancy.openings === 1 ? 'Opening' : 'Openings'}
        </span>
      </div>

      <div className="hp-vac-details-grid">
        <div className="hp-vac-detail-cell">
          <span className="hp-vac-cell-label">Experience Required</span>
          <strong>{vacancy.experienceLabel}</strong>
        </div>
        <div className="hp-vac-detail-cell">
          <span className="hp-vac-cell-label">Compensation</span>
          <strong>{salaryLabel}</strong>
        </div>
        <div className="hp-vac-detail-cell is-wide">
          <span className="hp-vac-cell-label">Qualification</span>
          <strong className="hp-vac-truncate">{vacancy.qualifications}</strong>
        </div>
        <div className="hp-vac-detail-cell is-wide">
          <span className="hp-vac-cell-label">Location &amp; Closing</span>
          <strong className="hp-vac-truncate">
            {vacancy.location}
            {vacancy.closingDate ? ` · Closes ${formatDate(vacancy.closingDate)}` : ''}
          </strong>
        </div>
      </div>

      {/* Application Progress Funnel Section */}
      <div className="hp-vac-funnel-box">
        <div className="hp-vac-funnel-header">
          <span className="hp-vac-funnel-title">
            <span className="material-symbols-outlined">analytics</span>
            Recruitment Funnel
          </span>
          <span className="hp-vac-remaining-pill">
            {metrics.remainingOpenings} of {metrics.openings} positions remaining
          </span>
        </div>

        <div className="hp-vac-progress-track" aria-label="Application pipeline progress">
          {metrics.total > 0 ? (
            <>
              <div
                className="hp-vac-progress-seg seg-selected"
                style={{ width: `${selectedPct}%` }}
                title={`Selected: ${metrics.selected}`}
              />
              <div
                className="hp-vac-progress-seg seg-interview"
                style={{ width: `${interviewPct}%` }}
                title={`Interview Scheduled: ${metrics.interviewed}`}
              />
              <div
                className="hp-vac-progress-seg seg-shortlisted"
                style={{ width: `${shortlistedPct}%` }}
                title={`Shortlisted: ${metrics.shortlisted}`}
              />
            </>
          ) : (
            <div className="hp-vac-progress-empty" />
          )}
        </div>

        <div className="hp-vac-funnel-metrics">
          <div>
            <strong>{metrics.total}</strong>
            <span>Applications</span>
          </div>
          <div>
            <strong>{metrics.shortlisted}</strong>
            <span>Shortlisted</span>
          </div>
          <div>
            <strong>{metrics.interviewed}</strong>
            <span>Interviews</span>
          </div>
          <div>
            <strong>{metrics.selected}</strong>
            <span>Selected</span>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="hp-vac-card-footer">
        <button
          type="button"
          className="hp-vac-card-btn"
          onClick={() => onViewDetails(vacancy)}
        >
          <span className="material-symbols-outlined">visibility</span>
          <span>View Details</span>
        </button>

        <button
          type="button"
          className="hp-vac-card-btn is-primary"
          onClick={() => onManageApplicants(vacancy)}
        >
          <span className="material-symbols-outlined">groups</span>
          <span>Manage Applicants ({metrics.total})</span>
        </button>

        <button
          type="button"
          className="hp-vac-card-btn"
          onClick={() => onEdit(vacancy)}
        >
          <span className="material-symbols-outlined">edit</span>
          <span>Edit</span>
        </button>

        <button
          ref={btnRef}
          type="button"
          className={`hp-vac-card-more ${moreOpen ? 'is-open' : ''}`}
          aria-label={`More actions for ${vacancy.title}`}
          aria-haspopup="menu"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((prev) => !prev)}
        >
          <span className="material-symbols-outlined">more_vert</span>
        </button>

        {moreOpen &&
          menuStyle &&
          createPortal(
            <div
              ref={menuRef}
              role="menu"
              className="hp-vac-portal-menu"
              style={menuStyle}
            >
              {status !== 'Published' && (
                <button
                  type="button"
                  role="menuitem"
                  className="hp-vac-portal-item"
                  onClick={() => {
                    setMoreOpen(false);
                    onChangeStatus(
                      vacancy,
                      'Published',
                      status === 'Draft' ? 'publish' : 'reopen'
                    );
                  }}
                >
                  <span className="material-symbols-outlined">podcasts</span>
                  <span>{status === 'Draft' ? 'Publish Vacancy' : 'Reopen Vacancy'}</span>
                </button>
              )}

              {status === 'Published' && (
                <button
                  type="button"
                  role="menuitem"
                  className="hp-vac-portal-item"
                  onClick={() => {
                    setMoreOpen(false);
                    onChangeStatus(vacancy, 'Draft', 'unpublish');
                  }}
                >
                  <span className="material-symbols-outlined">unpublished</span>
                  <span>Unpublish to Draft</span>
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                className="hp-vac-portal-item"
                onClick={() => {
                  setMoreOpen(false);
                  onDuplicate(vacancy);
                }}
              >
                <span className="material-symbols-outlined">content_copy</span>
                <span>Duplicate Vacancy</span>
              </button>

              {status !== 'Closed' && (
                <button
                  type="button"
                  role="menuitem"
                  className="hp-vac-portal-item"
                  onClick={() => {
                    setMoreOpen(false);
                    onChangeStatus(vacancy, 'Closed', 'close');
                  }}
                >
                  <span className="material-symbols-outlined">lock</span>
                  <span>Close Vacancy</span>
                </button>
              )}

              {status !== 'Archived' && (
                <button
                  type="button"
                  role="menuitem"
                  className="hp-vac-portal-item"
                  onClick={() => {
                    setMoreOpen(false);
                    onChangeStatus(vacancy, 'Archived', 'archive');
                  }}
                >
                  <span className="material-symbols-outlined">inventory_2</span>
                  <span>Archive Vacancy</span>
                </button>
              )}

              <div className="hp-vac-menu-divider" />

              <button
                type="button"
                role="menuitem"
                className="hp-vac-portal-item is-danger"
                onClick={() => {
                  setMoreOpen(false);
                  onDelete(vacancy);
                }}
              >
                <span className="material-symbols-outlined">delete</span>
                <span>Delete Vacancy</span>
              </button>
            </div>,
            document.body
          )}
      </div>
    </GlassCard>
  );
};

export default VacancyCard;
