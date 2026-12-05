/* eslint-disable react/prop-types */
import { GlassCard, Button } from '../../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormSelect,
  SearchInput,
} from '../../../../shared/components/formelements';
import { APPOINTMENT_TYPES } from '../../../../shared/services/hospitalAppointmentService';

const STATUS_FILTER_OPTIONS = [
  'Scheduled',
  'Confirmed',
  'Checked In',
  'Waiting',
  'In Consultation',
  'Completed',
  'Cancelled',
  'No Show',
];

const DATE_PRESET_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'this_week', label: 'This Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'specific', label: 'Specific Date' },
];

const SORT_FIELD_OPTIONS = [
  { value: 'time', label: 'Sort: Date & Time' },
  { value: 'patient', label: 'Sort: Patient Name' },
  { value: 'status', label: 'Sort: Status' },
];

const AppointmentToolbar = ({
  filters,
  onChangeFilter,
  onClearFilters,
  departments = [],
  hasActiveFilters,
  resultCount,
  totalCount,
}) => {
  const showDeptFilter = departments.length > 0;

  return (
    <GlassCard className="dp-appt-toolbar-card">
      <div className="dp-appt-toolbar-row">
        <div className="dp-appt-toolbar-search">
          <SearchInput
            id="docApptSearch"
            value={filters.search}
            onChange={(e) => onChangeFilter('search', e.target.value)}
            placeholder="Search patient name, appointment ID, or phone..."
          />
        </div>

        <div className="dp-appt-toolbar-select">
          <FormSelect
            id="docApptStatusFilter"
            icon="filter_list"
            value={filters.status}
            placeholder="All Statuses"
            options={STATUS_FILTER_OPTIONS}
            onChange={(e) => onChangeFilter('status', e.target.value)}
          />
        </div>

        <div className="dp-appt-toolbar-select">
          <FormSelect
            id="docApptTypeFilter"
            icon="medical_services"
            value={filters.appointmentType}
            placeholder="All Types"
            options={APPOINTMENT_TYPES}
            onChange={(e) => onChangeFilter('appointmentType', e.target.value)}
          />
        </div>

        {showDeptFilter && (
          <div className="dp-appt-toolbar-select">
            <FormSelect
              id="docApptDeptFilter"
              icon="domain"
              value={filters.department}
              placeholder="All Departments"
              options={departments}
              onChange={(e) => onChangeFilter('department', e.target.value)}
            />
          </div>
        )}

        <div className="dp-appt-toolbar-select">
          <FormSelect
            id="docApptDatePreset"
            icon="date_range"
            value={filters.datePreset}
            placeholder="All Dates"
            options={DATE_PRESET_OPTIONS}
            onChange={(e) => onChangeFilter('datePreset', e.target.value)}
          />
        </div>

        {filters.datePreset === 'specific' && (
          <div className="dp-appt-toolbar-date">
            <FormDatePicker
              id="docApptSpecificDate"
              value={filters.specificDate}
              aria-label="Specific appointment date"
              onChange={(e) => onChangeFilter('specificDate', e.target.value)}
            />
          </div>
        )}

        <div className="dp-appt-toolbar-sort">
          <FormSelect
            id="docApptSortBy"
            icon="sort"
            value={filters.sortBy}
            options={SORT_FIELD_OPTIONS}
            onChange={(e) => onChangeFilter('sortBy', e.target.value)}
          />
          <button
            type="button"
            className="dp-appt-sort-dir-btn"
            aria-label={
              filters.sortOrder === 'asc'
                ? 'Switch sort order to descending'
                : 'Switch sort order to ascending'
            }
            title={filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'}
            onClick={() =>
              onChangeFilter('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')
            }
          >
            <span className="material-symbols-outlined">
              {filters.sortOrder === 'asc' ? 'arrow_upward' : 'arrow_downward'}
            </span>
          </button>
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

      <div className="dp-appt-toolbar-meta">
        <span>
          Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong>{' '}
          doctor appointments
        </span>
      </div>
    </GlassCard>
  );
};

export default AppointmentToolbar;
