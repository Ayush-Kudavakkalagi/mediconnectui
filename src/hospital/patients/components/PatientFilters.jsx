/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormSelect,
  SearchInput,
} from '../../../shared/components/formelements';
import {
  BLOOD_GROUPS,
  PATIENT_GENDERS,
} from '../../../shared/services/hospitalPatientService';

const DATE_PRESETS = [
  { value: '', label: 'All Registration Dates' },
  { value: 'today', label: 'Today' },
  { value: 'this_week', label: 'This Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'custom', label: 'Custom Date Range' },
];

const PatientFilters = ({
  filters,
  onChangeFilter,
  onClearFilters,
  hasActiveFilters,
}) => (
  <GlassCard className="hp-pat-filters-card">
    <div className="hp-pat-filters-top">
      <div className="hp-pat-search-col">
        <SearchInput
          id="patientSearchInput"
          value={filters.search}
          onChange={(e) => onChangeFilter('search', e.target.value)}
          placeholder="Search name, patient ID, phone, email, blood group..."
        />
      </div>

      <div className="hp-pat-filter-item">
        <FormSelect
          id="patGenderFilter"
          icon="wc"
          value={filters.gender}
          placeholder="All Genders"
          options={PATIENT_GENDERS}
          onChange={(e) => onChangeFilter('gender', e.target.value)}
        />
      </div>

      <div className="hp-pat-filter-item">
        <FormSelect
          id="patAgeGroupFilter"
          icon="cake"
          value={filters.ageGroup}
          placeholder="All Age Groups"
          options={['Child', 'Adult', 'Senior Citizen']}
          onChange={(e) => onChangeFilter('ageGroup', e.target.value)}
        />
      </div>

      <div className="hp-pat-filter-item">
        <FormSelect
          id="patBloodFilter"
          icon="bloodtype"
          value={filters.bloodGroup}
          placeholder="All Blood Groups"
          options={BLOOD_GROUPS}
          onChange={(e) => onChangeFilter('bloodGroup', e.target.value)}
        />
      </div>

      <div className="hp-pat-filter-item">
        <FormSelect
          id="patRegDateFilter"
          icon="date_range"
          value={filters.datePreset}
          options={DATE_PRESETS}
          onChange={(e) => onChangeFilter('datePreset', e.target.value)}
        />
      </div>

      <div className="hp-pat-filter-item">
        <FormSelect
          id="patStatusFilter"
          icon="verified"
          value={filters.status}
          placeholder="All Statuses"
          options={['Active', 'Inactive']}
          onChange={(e) => onChangeFilter('status', e.target.value)}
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

    {filters.datePreset === 'custom' && (
      <div className="hp-pat-custom-dates">
        <FormDatePicker
          id="patRegStart"
          label="Registered From"
          value={filters.customStart}
          onChange={(e) => onChangeFilter('customStart', e.target.value)}
        />
        <FormDatePicker
          id="patRegEnd"
          label="Registered To"
          value={filters.customEnd}
          onChange={(e) => onChangeFilter('customEnd', e.target.value)}
        />
      </div>
    )}
  </GlassCard>
);

export default PatientFilters;
