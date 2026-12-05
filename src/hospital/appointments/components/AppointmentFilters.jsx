/* eslint-disable react/prop-types */
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormSelect,
  SearchInput,
} from '../../../shared/components/formelements';
import {
  APPOINTMENT_STATUSES,
  APPOINTMENT_TYPES,
} from '../../../shared/services/hospitalAppointmentService';

const DATE_PRESET_OPTIONS = [
  { value: '', label: 'All Dates' },
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'this_week', label: 'This Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'custom', label: 'Custom Date Range' },
];

const AppointmentFilters = ({
  filters,
  onChangeFilter,
  onClearFilters,
  departments = [],
  doctors = [],
  hasActiveFilters = false,
}) => {
  const departmentOptions = departments.map((dept) => ({
    value: dept,
    label: dept,
  }));

  const doctorOptions = doctors.map((doc) => ({
    value: doc.id,
    label: `${doc.name} (${doc.specialization})`,
  }));

  return (
    <GlassCard className="hp-appt-filters-card">
      <div className="hp-appt-filters-top">
        <div className="hp-appt-search-col">
          <SearchInput
            id="apptSearchInput"
            value={filters.search}
            onChange={(e) => onChangeFilter('search', e.target.value)}
            placeholder="Search patient name, appointment ID, phone, doctor..."
          />
        </div>

        <div className="hp-appt-filter-item">
          <FormSelect
            id="apptDatePreset"
            icon="date_range"
            value={filters.datePreset}
            options={DATE_PRESET_OPTIONS}
            onChange={(e) => onChangeFilter('datePreset', e.target.value)}
          />
        </div>

        <div className="hp-appt-filter-item">
          <FormSelect
            id="apptDeptFilter"
            icon="domain"
            value={filters.department}
            placeholder="All Departments"
            options={departmentOptions}
            onChange={(e) => onChangeFilter('department', e.target.value)}
          />
        </div>

        <div className="hp-appt-filter-item">
          <FormSelect
            id="apptDoctorFilter"
            icon="stethoscope"
            value={filters.doctorId}
            placeholder="All Doctors"
            options={doctorOptions}
            onChange={(e) => onChangeFilter('doctorId', e.target.value)}
          />
        </div>

        <div className="hp-appt-filter-item">
          <FormSelect
            id="apptTypeFilter"
            icon="medical_services"
            value={filters.appointmentType}
            placeholder="All Types"
            options={APPOINTMENT_TYPES}
            onChange={(e) => onChangeFilter('appointmentType', e.target.value)}
          />
        </div>

        <div className="hp-appt-filter-item">
          <FormSelect
            id="apptStatusFilter"
            icon="flag"
            value={filters.status}
            placeholder="All Statuses"
            options={APPOINTMENT_STATUSES}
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
        <div className="hp-appt-custom-dates">
          <FormDatePicker
            id="apptCustomStart"
            label="From Date"
            value={filters.customStart}
            onChange={(e) => onChangeFilter('customStart', e.target.value)}
          />
          <FormDatePicker
            id="apptCustomEnd"
            label="To Date"
            value={filters.customEnd}
            onChange={(e) => onChangeFilter('customEnd', e.target.value)}
          />
        </div>
      )}
    </GlassCard>
  );
};

export default AppointmentFilters;
