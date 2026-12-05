/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormDatePicker, FormSelect } from '../../../shared/components/formelements';
import { APPOINTMENT_STATUSES } from '../../../shared/services/hospitalAppointmentService';
import {
  DATE_RANGE_PRESETS,
  PATIENT_TYPE_OPTIONS,
  REPORT_CATEGORY_OPTIONS,
  validateDateFilter,
} from '../../../shared/services/hospitalReportCalculationService';

const ReportFilters = ({
  appliedFilters,
  onApplyFilters,
  onResetFilters,
  departments = [],
  doctors = [],
  lastUpdatedLabel = 'Just now',
}) => {
  const [draft, setDraft] = useState(appliedFilters);
  const [dateError, setDateError] = useState('');

  const handleField = (key, val) => {
    setDraft((prev) => ({ ...prev, [key]: val }));
    if (dateError) setDateError('');
  };

  const handleApply = (e) => {
    e.preventDefault();
    const err = validateDateFilter(draft);
    if (err) {
      setDateError(err);
      return;
    }
    setDateError('');
    onApplyFilters(draft);
  };

  const handleReset = () => {
    setDateError('');
    const clean = onResetFilters();
    if (clean) setDraft(clean);
  };

  const doctorOptions = doctors.map((d) => ({
    value: d.doctorId || d.id,
    label: `${d.name} (${d.department})`,
  }));

  return (
    <GlassCard className="hp-rep-filters-card">
      <form className="hp-rep-filters-form" onSubmit={handleApply}>
        <div className="hp-rep-filters-head">
          <div className="hp-rep-filters-title">
            <span className="material-symbols-outlined">tune</span>
            <span>Analytics Control Panel</span>
          </div>
          <span className="hp-rep-updated-chip">
            <span className="material-symbols-outlined">update</span>
            Last Updated: {lastUpdatedLabel}
          </span>
        </div>

        <div className="hp-rep-filters-grid">
          <FormSelect
            id="repDatePreset"
            label="Date Range"
            icon="calendar_month"
            value={draft.datePreset}
            options={DATE_RANGE_PRESETS}
            onChange={(e) => handleField('datePreset', e.target.value)}
          />

          <FormSelect
            id="repDeptFilter"
            label="Department"
            icon="domain"
            value={draft.department}
            placeholder="All Departments"
            options={departments}
            onChange={(e) => handleField('department', e.target.value)}
          />

          <FormSelect
            id="repDoctorFilter"
            label="Doctor"
            icon="stethoscope"
            value={draft.doctorId}
            placeholder="All Doctors"
            options={doctorOptions}
            onChange={(e) => handleField('doctorId', e.target.value)}
          />

          <FormSelect
            id="repAptStatusFilter"
            label="Appointment Status"
            icon="flag"
            value={draft.appointmentStatus}
            placeholder="All Statuses"
            options={APPOINTMENT_STATUSES}
            onChange={(e) => handleField('appointmentStatus', e.target.value)}
          />

          <FormSelect
            id="repPatientTypeFilter"
            label="Patient Type"
            icon="groups"
            value={draft.patientType}
            options={PATIENT_TYPE_OPTIONS}
            onChange={(e) => handleField('patientType', e.target.value)}
          />

          <FormSelect
            id="repCategoryFilter"
            label="Report Category"
            icon="category"
            value={draft.reportCategory}
            options={REPORT_CATEGORY_OPTIONS}
            onChange={(e) => handleField('reportCategory', e.target.value)}
          />
        </div>

        {draft.datePreset === 'custom' && (
          <div className="hp-rep-custom-dates">
            <FormDatePicker
              id="repCustomStart"
              label="Start Date *"
              value={draft.startDate}
              onChange={(e) => handleField('startDate', e.target.value)}
            />
            <FormDatePicker
              id="repCustomEnd"
              label="End Date *"
              value={draft.endDate}
              onChange={(e) => handleField('endDate', e.target.value)}
            />
          </div>
        )}

        {dateError && (
          <div className="hp-rep-filter-error" role="alert">
            <span className="material-symbols-outlined">error</span>
            <span>{dateError}</span>
          </div>
        )}

        <div className="hp-rep-filters-actions">
          <Button type="button" variant="glass" size="sm" icon="restart_alt" onClick={handleReset}>
            Reset Filters
          </Button>
          <Button type="submit" variant="primary" size="sm" icon="check_circle">
            Apply Filters
          </Button>
        </div>
      </form>
    </GlassCard>
  );
};

export default ReportFilters;
