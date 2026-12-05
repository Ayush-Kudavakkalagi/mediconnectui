/* eslint-disable react/prop-types */
import { useState } from 'react';
import { GlassCard } from '../../../shared/components/ui-elements';
import { EmptyState } from '../../../shared/components/feedback';
import { Pagination } from '../../../shared/components/navigation';
import DoctorCard from './DoctorCard';

const CARDS_PER_PAGE = 6;

const DoctorGrid = ({
  doctors = [],
  appointments = [],
  isLoading = false,
  onClearFilters,
  onAddNew,
  onViewProfile,
  onEdit,
  onToggleStatus,
}) => {
  const [currentPage, setCurrentPage] = useState(1);

  if (isLoading) {
    return (
      <div className="hp-doc-cards-grid" aria-busy="true" aria-label="Loading doctors">
        {Array.from({ length: CARDS_PER_PAGE }).map((_, idx) => (
          <GlassCard key={idx} className="hp-doc-skeleton-card" />
        ))}
      </div>
    );
  }

  if (doctors.length === 0) {
    return (
      <GlassCard className="hp-doc-empty-card">
        <EmptyState
          icon="stethoscope"
          title="No doctors match your filters"
          description="Adjust your search or department filters, or register a new medical professional."
          action={
            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {onClearFilters && (
                <button
                  type="button"
                  className="hp-btn hp-btn-glass"
                  onClick={onClearFilters}
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                className="hp-btn hp-btn-primary"
                onClick={onAddNew}
              >
                <span className="material-symbols-outlined">person_add</span>
                Add New Doctor
              </button>
            </div>
          }
        />
      </GlassCard>
    );
  }

  const totalPages = Math.max(1, Math.ceil(doctors.length / CARDS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * CARDS_PER_PAGE;
  const paginatedDoctors = doctors.slice(startIndex, startIndex + CARDS_PER_PAGE);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    if (typeof document !== 'undefined') {
      document.querySelector('.hp-doc-cards-grid')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <div className="hp-doc-grid-wrapper">
      <div className="hp-doc-cards-grid">
        {paginatedDoctors.map((doctor) => (
          <DoctorCard
            key={doctor.id}
            doctor={doctor}
            appointments={appointments}
            onViewProfile={onViewProfile}
            onEdit={onEdit}
            onToggleStatus={onToggleStatus}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <GlassCard className="hp-doc-grid-footer">
          <div className="hp-doc-grid-footer-meta">
            <span>
              Showing <strong>{startIndex + 1}</strong>–
              <strong>{Math.min(startIndex + paginatedDoctors.length, doctors.length)}</strong> of{' '}
              <strong>{doctors.length}</strong> doctors (6 per page)
            </span>
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={doctors.length}
            onPageChange={handlePageChange}
          />
        </GlassCard>
      )}
    </div>
  );
};

export default DoctorGrid;
