/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard } from '../../../shared/components/ui-elements';
import { TableScrollShell } from '../../../shared/components/tables';
import { Pagination } from '../../../shared/components/navigation';
import { FormSelect } from '../../../shared/components/formelements';
import { formatDate } from '../../../shared/utils/formatters';
import {
  computeVacancyApplicationMetrics,
  formatSalaryRange,
  getDepartmentIcon,
  normalizeVacancyStatus,
} from '../../../shared/services/hospitalVacancyService';
import VacancyStatusBadge from './VacancyStatusBadge';
import VacancyEmptyState from './VacancyEmptyState';

const PAGE_OPTIONS = [
  { value: '6', label: '6 / page' },
  { value: '12', label: '12 / page' },
  { value: '18', label: '18 / page' },
];

const VacancyList = ({
  vacancies = [],
  applications = [],
  hasActiveFilters = false,
  onClearFilters,
  onCreateVacancy,
  onViewDetails,
  onManageApplicants,
  onEdit,
}) => {
  const [sortConfig, setSortConfig] = useState({ key: 'publishedDate', direction: 'desc' });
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

  const sortedVacancies = useMemo(() => {
    const copy = [...vacancies];
    copy.sort((a, b) => {
      let aVal = a[sortConfig.key] || '';
      let bVal = b[sortConfig.key] || '';
      if (sortConfig.key === 'applicants') {
        aVal = computeVacancyApplicationMetrics(a, applications).total;
        bVal = computeVacancyApplicationMetrics(b, applications).total;
      } else if (sortConfig.key === 'openings') {
        aVal = Number(a.openings) || 0;
        bVal = Number(b.openings) || 0;
      } else {
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
      }
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [vacancies, applications, sortConfig]);

  if (vacancies.length === 0) {
    return (
      <VacancyEmptyState
        variant="no-search-results"
        secondaryAction={
          hasActiveFilters
            ? { label: 'Clear All Filters', icon: 'filter_alt_off', onClick: onClearFilters }
            : undefined
        }
        primaryAction={{
          label: 'Create Vacancy',
          icon: 'add_circle',
          onClick: onCreateVacancy,
        }}
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(sortedVacancies.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = sortedVacancies.slice(startIndex, startIndex + pageSize);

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
              <strong>{sortedVacancies.length}</strong> vacancies
            </span>
          }
          metaRight={
            <div className="hp-vac-page-size-ctrl">
              <span>Rows per page</span>
              <FormSelect
                id="vacListPageSize"
                value={String(pageSize)}
                options={PAGE_OPTIONS}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
              />
            </div>
          }
        >
          <table className="hp-table hp-vac-table">
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    className="hp-sort-btn"
                    onClick={() => toggleSort('title')}
                  >
                    Vacancy Role
                    <span className="material-symbols-outlined">{sortArrow('title')}</span>
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className="hp-sort-btn"
                    onClick={() => toggleSort('department')}
                  >
                    Department
                    <span className="material-symbols-outlined">{sortArrow('department')}</span>
                  </button>
                </th>
                <th>Type &amp; Experience</th>
                <th>
                  <button
                    type="button"
                    className="hp-sort-btn"
                    onClick={() => toggleSort('openings')}
                  >
                    Openings
                    <span className="material-symbols-outlined">{sortArrow('openings')}</span>
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className="hp-sort-btn"
                    onClick={() => toggleSort('applicants')}
                  >
                    Pipeline
                    <span className="material-symbols-outlined">{sortArrow('applicants')}</span>
                  </button>
                </th>
                <th>Closing Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((vac) => {
                const status = normalizeVacancyStatus(vac);
                const metrics = computeVacancyApplicationMetrics(vac, applications);
                const icon = getDepartmentIcon(vac.department, vac.jobCategory);
                return (
                  <tr key={vac.vacancyId || vac.id}>
                    <td>
                      <div className="hp-vac-tbl-role">
                        <span className="hp-vac-tbl-icon" aria-hidden="true">
                          <span className="material-symbols-outlined">{icon}</span>
                        </span>
                        <div>
                          <div className="hp-vac-tbl-title">{vac.title}</div>
                          <div className="hp-vac-tbl-id">
                            {vac.vacancyId} · {formatSalaryRange(vac)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong>{vac.department}</strong>
                      <div className="hp-vac-tbl-sub">{vac.jobCategory}</div>
                    </td>
                    <td>
                      <div>{vac.employmentType} · {vac.workMode}</div>
                      <div className="hp-vac-tbl-sub">{vac.experienceLabel}</div>
                    </td>
                    <td>
                      <strong>{metrics.remainingOpenings}</strong> / {metrics.openings} left
                    </td>
                    <td>
                      <div className="hp-vac-tbl-pipeline">
                        <strong>{metrics.total}</strong> total
                        <span> · {metrics.shortlisted} shortlisted · {metrics.interviewed} int.</span>
                      </div>
                    </td>
                    <td>{vac.closingDate ? formatDate(vac.closingDate) : 'Open'}</td>
                    <td>
                      <VacancyStatusBadge status={status} variant="vacancy" />
                    </td>
                    <td>
                      <div className="hp-vac-tbl-actions">
                        <button
                          type="button"
                          className="hp-vac-icon-btn"
                          title="View Details"
                          onClick={() => onViewDetails(vac)}
                        >
                          <span className="material-symbols-outlined">visibility</span>
                        </button>
                        <button
                          type="button"
                          className="hp-vac-icon-btn is-primary"
                          title="Manage Applicants"
                          onClick={() => onManageApplicants(vac)}
                        >
                          <span className="material-symbols-outlined">groups</span>
                        </button>
                        <button
                          type="button"
                          className="hp-vac-icon-btn"
                          title="Edit Vacancy"
                          onClick={() => onEdit(vac)}
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScrollShell>
      </div>

      {/* Compact Mobile List Stack */}
      <div className="hp-vac-mobile-list">
        {pageItems.map((vac) => {
          const metrics = computeVacancyApplicationMetrics(vac, applications);
          const status = normalizeVacancyStatus(vac);
          return (
            <div key={vac.vacancyId || vac.id} className="hp-vac-compact-row">
              <div className="hp-vac-compact-head">
                <div>
                  <span className="hp-vac-id-pill">{vac.vacancyId}</span>
                  <h4>{vac.title}</h4>
                  <p>
                    {vac.department} · {vac.employmentType} · {vac.experienceLabel}
                  </p>
                </div>
                <VacancyStatusBadge status={status} variant="vacancy" />
              </div>
              <div className="hp-vac-compact-meta">
                <span>{metrics.total} Applicants</span>
                <span>{metrics.shortlisted} Shortlisted</span>
                <span>{metrics.remainingOpenings} Openings Left</span>
              </div>
              <div className="hp-vac-compact-actions">
                <button
                  type="button"
                  className="hp-vac-card-btn"
                  onClick={() => onViewDetails(vac)}
                >
                  Details
                </button>
                <button
                  type="button"
                  className="hp-vac-card-btn is-primary"
                  onClick={() => onManageApplicants(vac)}
                >
                  Applicants ({metrics.total})
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={sortedVacancies.length}
          onPageChange={setCurrentPage}
        />
      )}
    </GlassCard>
  );
};

export default VacancyList;
