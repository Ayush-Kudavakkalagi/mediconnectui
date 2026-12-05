/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormSelect,
  SearchInput,
} from '../../../shared/components/formelements';
import {
  APPLICANT_EXPERIENCE_FILTERS,
  APPLICATION_STATUSES,
} from '../../../shared/services/hospitalApplicationService';

const ApplicantFilters = ({
  filters,
  onChangeFilter,
  onClearFilters,
  qualifications = [],
  hasActiveFilters = false,
}) => (
  <GlassCard className="hp-vac-filters-card">
    <div className="hp-app-filters-row">
      <div className="hp-app-search-col">
        <SearchInput
          id="applicantSearchInput"
          value={filters.search}
          onChange={(e) => onChangeFilter('search', e.target.value)}
          placeholder="Search applicant name, MC-APP ID, email, or phone..."
        />
      </div>

      <div className="hp-vac-filter-select">
        <FormSelect
          id="appStatusFilter"
          icon="flag"
          value={filters.status}
          placeholder="Application Status"
          options={APPLICATION_STATUSES}
          onChange={(e) => onChangeFilter('status', e.target.value)}
        />
      </div>

      <div className="hp-vac-filter-select">
        <FormSelect
          id="appExpFilter"
          icon="work_history"
          value={filters.experienceRange}
          placeholder="All Experience"
          options={APPLICANT_EXPERIENCE_FILTERS}
          onChange={(e) => onChangeFilter('experienceRange', e.target.value)}
        />
      </div>

      <div className="hp-vac-filter-select">
        <FormSelect
          id="appQualFilter"
          icon="school"
          value={filters.qualification}
          placeholder="All Qualifications"
          options={qualifications}
          onChange={(e) => onChangeFilter('qualification', e.target.value)}
        />
      </div>

      <div className="hp-vac-filter-select">
        <FormDatePicker
          id="appDateFilter"
          value={filters.appliedDate}
          onChange={(e) => onChangeFilter('appliedDate', e.target.value)}
        />
      </div>

      {hasActiveFilters && (
        <Button
          type="button"
          variant="glass"
          size="sm"
          icon="filter_alt_off"
          onClick={onClearFilters}
        >
          Clear Filters
        </Button>
      )}
    </div>
  </GlassCard>
);

export default ApplicantFilters;
