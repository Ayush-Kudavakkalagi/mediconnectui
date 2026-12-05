/* eslint-disable react/prop-types */
import { useState } from 'react';
import { GlassCard } from '../../../shared/components/ui-elements';
import { Pagination } from '../../../shared/components/navigation';
import VacancyCard from './VacancyCard';
import VacancyEmptyState from './VacancyEmptyState';

const CARDS_PER_PAGE = 6;

const VacancyGrid = ({
  vacancies = [],
  allVacanciesCount = 0,
  activeTab = 'all',
  applications = [],
  isLoading = false,
  hasActiveFilters = false,
  onClearFilters,
  onCreateVacancy,
  onViewDetails,
  onManageApplicants,
  onEdit,
  onDuplicate,
  onChangeStatus,
  onDelete,
}) => {
  const [currentPage, setCurrentPage] = useState(1);

  if (isLoading) {
    return (
      <div className="hp-vac-pro-grid" aria-busy="true" aria-label="Loading vacancies">
        {Array.from({ length: 4 }).map((_, idx) => (
          <GlassCard key={idx} className="hp-vac-skeleton-card" />
        ))}
      </div>
    );
  }

  if (vacancies.length === 0) {
    if (allVacanciesCount === 0) {
      return (
        <VacancyEmptyState
          variant="no-vacancies"
          primaryAction={{
            label: 'Create Vacancy',
            icon: 'add_circle',
            onClick: onCreateVacancy,
          }}
        />
      );
    }

    if (activeTab === 'Published' && !hasActiveFilters) {
      return (
        <VacancyEmptyState
          variant="no-published"
          primaryAction={{
            label: 'Create Vacancy',
            icon: 'add_circle',
            onClick: onCreateVacancy,
          }}
        />
      );
    }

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

  const totalPages = Math.max(1, Math.ceil(vacancies.length / CARDS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * CARDS_PER_PAGE;
  const paginated = vacancies.slice(startIndex, startIndex + CARDS_PER_PAGE);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    if (typeof document !== 'undefined') {
      document.querySelector('.hp-vac-pro-grid')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <div className="hp-vac-grid-shell">
      <div className="hp-vac-pro-grid">
        {paginated.map((vac) => (
          <VacancyCard
            key={vac.vacancyId || vac.id}
            vacancy={vac}
            applications={applications}
            onViewDetails={onViewDetails}
            onManageApplicants={onManageApplicants}
            onEdit={onEdit}
            onDuplicate={onDuplicate}
            onChangeStatus={onChangeStatus}
            onDelete={onDelete}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <GlassCard className="hp-vac-pagination-footer">
          <span className="hp-vac-page-meta">
            Showing <strong>{startIndex + 1}</strong>–
            <strong>{Math.min(startIndex + paginated.length, vacancies.length)}</strong> of{' '}
            <strong>{vacancies.length}</strong> vacancies
          </span>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={vacancies.length}
            onPageChange={handlePageChange}
          />
        </GlassCard>
      )}
    </div>
  );
};

export default VacancyGrid;
