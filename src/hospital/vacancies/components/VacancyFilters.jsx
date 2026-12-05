/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormSelect, SearchInput } from '../../../shared/components/formelements';
import {
  EXPERIENCE_LEVELS,
  JOB_CATEGORIES,
  PUBLICATION_DATE_FILTERS,
  VACANCY_EMPLOYMENT_TYPES,
  VACANCY_STATUSES,
} from '../../../shared/services/hospitalVacancyService';

const FILTER_LABELS = {
  department: 'Department',
  jobCategory: 'Category',
  employmentType: 'Type',
  experienceLevel: 'Experience',
  location: 'Location',
  status: 'Status',
  publishedRange: 'Published',
};

const VacancyFilters = ({
  filters,
  onChangeFilter,
  onClearFilters,
  departments = [],
  locations = [],
  hasActiveFilters = false,
}) => {
  const activeEntries = Object.entries(filters).filter(
    ([key, val]) => key !== 'search' && Boolean(val)
  );

  return (
    <GlassCard className="hp-vac-filters-card">
      <div className="hp-vac-filters-row">
        <div className="hp-vac-search-col">
          <SearchInput
            id="vacancySearchInput"
            value={filters.search}
            onChange={(e) => onChangeFilter('search', e.target.value)}
            placeholder="Search job title, MC-VAC ID, department, employment type..."
          />
        </div>

        <div className="hp-vac-filter-select">
          <FormSelect
            id="vacDeptFilter"
            icon="domain"
            value={filters.department}
            placeholder="All Departments"
            options={departments}
            onChange={(e) => onChangeFilter('department', e.target.value)}
          />
        </div>

        <div className="hp-vac-filter-select">
          <FormSelect
            id="vacCategoryFilter"
            icon="category"
            value={filters.jobCategory}
            placeholder="All Categories"
            options={JOB_CATEGORIES}
            onChange={(e) => onChangeFilter('jobCategory', e.target.value)}
          />
        </div>

        <div className="hp-vac-filter-select">
          <FormSelect
            id="vacTypeFilter"
            icon="badge"
            value={filters.employmentType}
            placeholder="Employment Type"
            options={VACANCY_EMPLOYMENT_TYPES}
            onChange={(e) => onChangeFilter('employmentType', e.target.value)}
          />
        </div>

        <div className="hp-vac-filter-select">
          <FormSelect
            id="vacExpFilter"
            icon="work_history"
            value={filters.experienceLevel}
            placeholder="Experience Level"
            options={EXPERIENCE_LEVELS}
            onChange={(e) => onChangeFilter('experienceLevel', e.target.value)}
          />
        </div>

        <div className="hp-vac-filter-select">
          <FormSelect
            id="vacLocationFilter"
            icon="location_on"
            value={filters.location}
            placeholder="All Locations"
            options={locations}
            onChange={(e) => onChangeFilter('location', e.target.value)}
          />
        </div>

        <div className="hp-vac-filter-select">
          <FormSelect
            id="vacStatusFilter"
            icon="flag"
            value={filters.status}
            placeholder="All Statuses"
            options={VACANCY_STATUSES}
            onChange={(e) => onChangeFilter('status', e.target.value)}
          />
        </div>

        <div className="hp-vac-filter-select">
          <FormSelect
            id="vacPubDateFilter"
            icon="calendar_today"
            value={filters.publishedRange}
            placeholder="Publication Date"
            options={PUBLICATION_DATE_FILTERS}
            onChange={(e) => onChangeFilter('publishedRange', e.target.value)}
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="hp-vac-active-filters">
          <span className="hp-vac-active-label">
            <span className="material-symbols-outlined">filter_list</span>
            Active Filters:
          </span>

          {filters.search.trim() && (
            <button
              type="button"
              className="hp-vac-filter-chip"
              onClick={() => onChangeFilter('search', '')}
            >
              <span>Search: &ldquo;{filters.search.trim()}&rdquo;</span>
              <span className="material-symbols-outlined">close</span>
            </button>
          )}

          {activeEntries.map(([key, val]) => {
            const labelValue =
              key === 'publishedRange'
                ? PUBLICATION_DATE_FILTERS.find((p) => p.value === val)?.label || val
                : val;
            return (
              <button
                key={key}
                type="button"
                className="hp-vac-filter-chip"
                onClick={() => onChangeFilter(key, '')}
              >
                <span>
                  {FILTER_LABELS[key] || key}: {labelValue}
                </span>
                <span className="material-symbols-outlined">close</span>
              </button>
            );
          })}

          <Button
            type="button"
            variant="glass"
            size="sm"
            icon="filter_alt_off"
            onClick={onClearFilters}
          >
            Clear All Filters
          </Button>
        </div>
      )}
    </GlassCard>
  );
};

export default VacancyFilters;
