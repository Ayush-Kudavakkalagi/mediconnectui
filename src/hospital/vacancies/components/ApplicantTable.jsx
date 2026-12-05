/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GlassCard } from '../../../shared/components/ui-elements';
import { TableScrollShell } from '../../../shared/components/tables';
import { Pagination } from '../../../shared/components/navigation';
import { FormSelect } from '../../../shared/components/formelements';
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import ApplicantCard from './ApplicantCard';
import VacancyStatusBadge from './VacancyStatusBadge';
import VacancyEmptyState from './VacancyEmptyState';

const PAGE_SIZE_OPTIONS = [
  { value: '6', label: '6 / page' },
  { value: '10', label: '10 / page' },
  { value: '20', label: '20 / page' },
];

const ApplicantRowMenu = ({
  applicant,
  onViewProfile,
  onViewResume,
  onMoveStatus,
  onScheduleInterview,
  onReject,
}) => {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const updatePos = () => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = 205;
    const estH = 225;
    const openUp = window.innerHeight - rect.bottom < estH && rect.top > estH;
    setMenuStyle({
      position: 'fixed',
      top: openUp ? Math.max(8, rect.top - estH - 6) : rect.bottom + 6,
      left: Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8)),
      width,
    });
  };

  useEffect(() => {
    if (!open) return undefined;
    updatePos();
    const outside = (e) => {
      if (btnRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const esc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', esc);
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      document.removeEventListener('mousedown', outside);
      document.removeEventListener('keydown', esc);
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`hp-vac-icon-btn ${open ? 'is-open' : ''}`}
        aria-label={`More actions for ${applicant.applicantName}`}
        onClick={() => setOpen((p) => !p)}
      >
        <span className="material-symbols-outlined">more_vert</span>
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div ref={menuRef} role="menu" className="hp-vac-portal-menu" style={menuStyle}>
            <button
              type="button"
              role="menuitem"
              className="hp-vac-portal-item"
              onClick={() => {
                setOpen(false);
                onViewProfile(applicant);
              }}
            >
              <span className="material-symbols-outlined">person</span>
              <span>View Full Profile</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="hp-vac-portal-item"
              onClick={() => {
                setOpen(false);
                onViewResume(applicant);
              }}
            >
              <span className="material-symbols-outlined">description</span>
              <span>View Resume / CV</span>
            </button>

            {applicant.status !== 'Under Review' && (
              <button
                type="button"
                role="menuitem"
                className="hp-vac-portal-item"
                onClick={() => {
                  setOpen(false);
                  onMoveStatus(applicant, 'Under Review');
                }}
              >
                <span className="material-symbols-outlined">fact_check</span>
                <span>Mark Under Review</span>
              </button>
            )}

            {applicant.status !== 'Selected' && (
              <button
                type="button"
                role="menuitem"
                className="hp-vac-portal-item"
                onClick={() => {
                  setOpen(false);
                  onMoveStatus(applicant, 'Selected');
                }}
              >
                <span className="material-symbols-outlined">workspace_premium</span>
                <span>Mark Selected / Offer</span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              className="hp-vac-portal-item"
              onClick={() => {
                setOpen(false);
                onScheduleInterview(applicant);
              }}
            >
              <span className="material-symbols-outlined">event_available</span>
              <span>Schedule Interview</span>
            </button>

            {applicant.status !== 'Rejected' && (
              <>
                <div className="hp-vac-menu-divider" />
                <button
                  type="button"
                  role="menuitem"
                  className="hp-vac-portal-item is-danger"
                  onClick={() => {
                    setOpen(false);
                    onReject(applicant);
                  }}
                >
                  <span className="material-symbols-outlined">cancel</span>
                  <span>Reject Candidate</span>
                </button>
              </>
            )}
          </div>,
          document.body
        )}
    </>
  );
};

const ApplicantTable = ({
  applicants = [],
  interviews = [],
  hasActiveFilters = false,
  onClearFilters,
  onViewProfile,
  onViewResume,
  onShortlist,
  onReject,
  onMoveStatus,
  onScheduleInterview,
}) => {
  const [sortConfig, setSortConfig] = useState({ key: 'appliedDate', direction: 'desc' });
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
    setCurrentPage(1);
  };

  const sorted = useMemo(() => {
    const copy = [...applicants];
    copy.sort((a, b) => {
      let aVal = a[sortConfig.key] || '';
      let bVal = b[sortConfig.key] || '';
      if (sortConfig.key === 'totalExperienceYears') {
        aVal = Number(a.totalExperienceYears) || 0;
        bVal = Number(b.totalExperienceYears) || 0;
      } else {
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
      }
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [applicants, sortConfig]);

  if (applicants.length === 0) {
    return (
      <VacancyEmptyState
        variant={hasActiveFilters ? 'no-search-results' : 'no-applicants'}
        secondaryAction={
          hasActiveFilters
            ? { label: 'Clear All Filters', icon: 'filter_alt_off', onClick: onClearFilters }
            : undefined
        }
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = sorted.slice(startIndex, startIndex + pageSize);

  const sortArrow = (key) => {
    if (sortConfig.key !== key) return 'unfold_more';
    return sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward';
  };

  return (
    <GlassCard className="hp-vac-list-card">
      <div className="hp-vac-desktop-table">
        <TableScrollShell
          metaLeft={
            <span>
              Showing <strong>{pageItems.length}</strong> of{' '}
              <strong>{sorted.length}</strong> candidates
            </span>
          }
          metaRight={
            <div className="hp-vac-page-size-ctrl">
              <span>Rows per page</span>
              <FormSelect
                id="appTablePageSize"
                value={String(pageSize)}
                options={PAGE_SIZE_OPTIONS}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
              />
            </div>
          }
        >
          <table className="hp-table hp-app-table">
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    className="hp-sort-btn"
                    onClick={() => toggleSort('applicantName')}
                  >
                    Candidate
                    <span className="material-symbols-outlined">{sortArrow('applicantName')}</span>
                  </button>
                </th>
                <th>Application ID</th>
                <th>Applied Position</th>
                <th>Qualification</th>
                <th>
                  <button
                    type="button"
                    className="hp-sort-btn"
                    onClick={() => toggleSort('totalExperienceYears')}
                  >
                    Experience
                    <span className="material-symbols-outlined">
                      {sortArrow('totalExperienceYears')}
                    </span>
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className="hp-sort-btn"
                    onClick={() => toggleSort('appliedDate')}
                  >
                    Applied Date
                    <span className="material-symbols-outlined">{sortArrow('appliedDate')}</span>
                  </button>
                </th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((app) => {
                const activeInterview = interviews.find(
                  (iv) => iv.applicationId === app.applicationId && iv.status !== 'Cancelled'
                );
                return (
                  <tr key={app.applicationId || app.id}>
                    <td>
                      <div className="hp-app-tbl-person">
                        <div className="hp-app-avatar sm">
                          {app.profilePhoto ? (
                            <img src={app.profilePhoto} alt={app.applicantName} />
                          ) : (
                            <span>{getInitials(app.applicantName)}</span>
                          )}
                        </div>
                        <div>
                          <div className="hp-vac-tbl-title">{app.applicantName}</div>
                          <div className="hp-vac-tbl-id">{app.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="hp-vac-id-pill">{app.applicationId}</span>
                    </td>
                    <td>
                      <strong>{app.vacancyTitle}</strong>
                      <div className="hp-vac-tbl-sub">{app.department}</div>
                    </td>
                    <td>
                      <div>{app.highestQualification}</div>
                      <div className="hp-vac-tbl-sub">{app.specialization}</div>
                    </td>
                    <td>
                      <strong>{app.experienceLabel}</strong>
                      <div className="hp-vac-tbl-sub">{app.previousOrganization}</div>
                    </td>
                    <td>
                      <div>{formatDate(app.appliedDate)}</div>
                      {activeInterview && (
                        <div className="hp-app-int-hint">
                          {activeInterview.interviewType} · {formatDate(activeInterview.date)}
                        </div>
                      )}
                    </td>
                    <td>
                      <VacancyStatusBadge status={app.status} variant="applicant" />
                    </td>
                    <td>
                      <div className="hp-vac-tbl-actions">
                        <button
                          type="button"
                          className="hp-vac-icon-btn"
                          title="View Profile"
                          onClick={() => onViewProfile(app)}
                        >
                          <span className="material-symbols-outlined">person</span>
                        </button>
                        <button
                          type="button"
                          className="hp-vac-icon-btn"
                          title="View Resume"
                          onClick={() => onViewResume(app)}
                        >
                          <span className="material-symbols-outlined">description</span>
                        </button>
                        <button
                          type="button"
                          className="hp-vac-icon-btn is-teal"
                          title="Shortlist Candidate"
                          disabled={app.status === 'Shortlisted' || app.status === 'Selected'}
                          onClick={() => onShortlist(app)}
                        >
                          <span className="material-symbols-outlined">verified</span>
                        </button>
                        <button
                          type="button"
                          className="hp-vac-icon-btn is-primary"
                          title="Schedule Interview"
                          disabled={app.status === 'Rejected'}
                          onClick={() => onScheduleInterview(app)}
                        >
                          <span className="material-symbols-outlined">event_available</span>
                        </button>
                        <ApplicantRowMenu
                          applicant={app}
                          onViewProfile={onViewProfile}
                          onViewResume={onViewResume}
                          onMoveStatus={onMoveStatus}
                          onScheduleInterview={onScheduleInterview}
                          onReject={onReject}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScrollShell>
      </div>

      {/* Responsive Mobile Applicant Cards */}
      <div className="hp-app-mobile-grid">
        {pageItems.map((app) => (
          <ApplicantCard
            key={app.applicationId || app.id}
            applicant={app}
            onViewProfile={onViewProfile}
            onViewResume={onViewResume}
            onShortlist={onShortlist}
            onReject={onReject}
            onScheduleInterview={onScheduleInterview}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={sorted.length}
          onPageChange={setCurrentPage}
        />
      )}
    </GlassCard>
  );
};

export default ApplicantTable;
