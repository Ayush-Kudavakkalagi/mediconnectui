/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormSelect, SearchInput } from '../../../shared/components/formelements';
import {
  CONSULTATION_TYPES,
  EXPERIENCE_RANGES,
} from '../../../shared/services/hospitalDoctorService';

const DoctorFilters = ({
  filters,
  onChangeFilter,
  onClearFilters,
  departments = [],
  specializations = [],
  hasActiveFilters,
}) => (
  <GlassCard className="hp-doc-filters-card">
    <div className="hp-doc-filters-top">
      <div className="hp-doc-search-col">
        <SearchInput
          id="doctorSearchInput"
          value={filters.search}
          onChange={(e) => onChangeFilter('search', e.target.value)}
          placeholder="Search doctor name, ID (MC-DOC), specialty, qualification..."
        />
      </div>

      <div className="hp-doc-filter-item">
        <FormSelect
          id="docDeptFilter"
          icon="domain"
          value={filters.department}
          placeholder="All Departments"
          options={departments}
          onChange={(e) => onChangeFilter('department', e.target.value)}
        />
      </div>

      <div className="hp-doc-filter-item">
        <FormSelect
          id="docSpecFilter"
          icon="medical_services"
          value={filters.specialization}
          placeholder="All Specializations"
          options={specializations}
          onChange={(e) => onChangeFilter('specialization', e.target.value)}
        />
      </div>

      <div className="hp-doc-filter-item">
        <FormSelect
          id="docExpFilter"
          icon="work_history"
          value={filters.experienceRange}
          placeholder="All Experience"
          options={EXPERIENCE_RANGES}
          onChange={(e) => onChangeFilter('experienceRange', e.target.value)}
        />
      </div>

      <div className="hp-doc-filter-item">
        <FormSelect
          id="docAvailFilterSelect"
          icon="event_available"
          value={filters.availability}
          placeholder="All Availability"
          options={['Available', 'Busy', 'On Leave', 'Inactive']}
          onChange={(e) => onChangeFilter('availability', e.target.value)}
        />
      </div>

      <div className="hp-doc-filter-item">
        <FormSelect
          id="docConsultFilter"
          icon="videocam"
          value={filters.consultationType}
          placeholder="All Consult Modes"
          options={CONSULTATION_TYPES}
          onChange={(e) => onChangeFilter('consultationType', e.target.value)}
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

export default DoctorFilters;
