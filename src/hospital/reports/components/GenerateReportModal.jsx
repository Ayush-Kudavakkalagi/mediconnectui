/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { Badge, Button, Loader } from '../../../shared/components/ui-elements';
import { FormDatePicker, FormSelect } from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';
import { APPOINTMENT_STATUSES } from '../../../shared/services/hospitalAppointmentService';
import {
  DATE_RANGE_PRESETS,
  PATIENT_TYPE_OPTIONS,
  validateDateFilter,
} from '../../../shared/services/hospitalReportCalculationService';
import {
  buildReportPayload,
  checkReportAvailability,
  REPORT_TYPES,
} from '../../../shared/services/hospitalReportService';
import {
  exportReportAsCsv,
  exportReportAsExcelSpreadsheet,
  exportReportAsPdf,
} from '../../../shared/services/hospitalReportExportService';

const STEPS = [
  { num: 1, label: 'Report' },
  { num: 2, label: 'Date Range' },
  { num: 3, label: 'Filters' },
  { num: 4, label: 'Format' },
  { num: 5, label: 'Generate' },
];

const FORMAT_OPTIONS = [
  { value: 'pdf', label: 'PDF Document (.pdf)', icon: 'picture_as_pdf', desc: 'Formatted printable MediConnect executive report' },
  { value: 'csv', label: 'CSV Dataset (.csv)', icon: 'csv', desc: 'Clean tabular dataset for raw data pipelines' },
  { value: 'excel', label: 'Excel Workbook (.xls)', icon: 'table_view', desc: 'Multi-sheet Excel-compatible summary + data table' },
];

const GenerateReportModal = ({
  isOpen,
  onClose,
  initialReportType = 'Appointment Report',
  initialCustomTitle = '',
  initialFilters = {},
  departments = [],
  doctors = [],
  datasets = {},
  hospitalProfile = {},
  onReportLogged,
  onShowToast,
  onInspectDetails,
}) => {
  const [step, setStep] = useState(1);
  const [reportType, setReportType] = useState(initialReportType);
  const [customTitle, setCustomTitle] = useState(initialCustomTitle);
  const [filterDraft, setFilterDraft] = useState(initialFilters);
  const [format, setFormat] = useState('pdf');
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPayload, setGeneratedPayload] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setReportType(initialReportType || 'Appointment Report');
      setCustomTitle(initialCustomTitle || '');
      setFilterDraft(initialFilters);
      setFormat('pdf');
      setError('');
      setIsGenerating(false);
      setGeneratedPayload(null);
    }
  }, [isOpen, initialReportType, initialCustomTitle, initialFilters]);

  const availability = checkReportAvailability(reportType, datasets);

  const handleGenerate = async () => {
    setError('');
    if (!availability.available) {
      setError(availability.reason);
      return;
    }
    const dateErr = validateDateFilter(filterDraft);
    if (dateErr) {
      setError(dateErr);
      return;
    }

    setIsGenerating(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 260));
      const payload = buildReportPayload({
        reportType,
        customTitle: customTitle.trim(),
        filters: filterDraft,
        datasets,
        hospitalProfile,
      });

      if (payload.unavailable) {
        setError(payload.unavailableReason || 'Source data is unavailable.');
        setGeneratedPayload(null);
        return;
      }

      setGeneratedPayload(payload);
      if (onReportLogged) {
        onReportLogged({
          title: payload.title,
          category: payload.category,
          summary: `${payload.rows.length} rows (${payload.dateRangeLabel}) · Format: ${format.toUpperCase()}`,
        });
      }
      if (onShowToast) {
        onShowToast(`${payload.title} ready for download!`);
      }
    } catch (err) {
      setError(err.message || 'Unable to generate report.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadGenerated = () => {
    if (!generatedPayload) return;
    try {
      let filename = '';
      if (format === 'pdf') filename = exportReportAsPdf(generatedPayload);
      else if (format === 'excel') filename = exportReportAsExcelSpreadsheet(generatedPayload);
      else filename = exportReportAsCsv(generatedPayload);
      if (onShowToast) onShowToast(`Downloaded ${filename}`);
    } catch (err) {
      setError(err.message || 'Export failed.');
      if (onShowToast) onShowToast(err.message || 'Export failed.', 'error');
    }
  };

  const doctorOptions = doctors.map((d) => ({
    value: d.doctorId || d.id,
    label: `${d.name} (${d.department})`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Generate Hospital Analytics Report"
      icon="analytics"
      size="lg"
    >
      <div className="hp-rep-gen-shell">
        {/* 5-Step Progress Bar */}
        <div className="hp-rep-stepper" role="tablist" aria-label="Report generator steps">
          {STEPS.map((s) => (
            <button
              key={s.num}
              type="button"
              className={`hp-rep-step-pill ${step === s.num ? 'is-active' : ''} ${
                step > s.num ? 'is-done' : ''
              }`}
              onClick={() => {
                setError('');
                setStep(s.num);
              }}
            >
              <span>{s.num}</span>
              <strong>{s.label}</strong>
            </button>
          ))}
        </div>

        {error && (
          <div className="hp-rep-filter-error" role="alert">
            <span className="material-symbols-outlined">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* Step 1 — Select Report */}
        {step === 1 && (
          <div className="hp-rep-step-panel">
            <h4>Step 1 — Select Report Domain</h4>
            <div className="hp-rep-type-grid">
              {REPORT_TYPES.map((rt) => {
                const avail = checkReportAvailability(rt, datasets);
                return (
                  <button
                    key={rt}
                    type="button"
                    className={`hp-rep-type-option ${reportType === rt ? 'is-selected' : ''} ${
                      !avail.available ? 'is-disabled' : ''
                    }`}
                    onClick={() => {
                      setReportType(rt);
                      setError('');
                      setGeneratedPayload(null);
                    }}
                  >
                    <div className="hp-rep-type-top">
                      <strong>{rt}</strong>
                      {!avail.available && <Badge tone="amber">Unavailable</Badge>}
                    </div>
                    <span>
                      {avail.available
                        ? 'Real hospital records ready'
                        : 'Requires payment ledger'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2 — Select Date Range */}
        {step === 2 && (
          <div className="hp-rep-step-panel">
            <h4>Step 2 — Select Reporting Date Window</h4>
            <FormSelect
              id="genDatePreset"
              label="Date Range Preset"
              icon="calendar_month"
              value={filterDraft.datePreset}
              options={DATE_RANGE_PRESETS}
              onChange={(e) => setFilterDraft((p) => ({ ...p, datePreset: e.target.value }))}
            />

            {filterDraft.datePreset === 'custom' && (
              <div className="hp-rep-custom-dates">
                <FormDatePicker
                  id="genCustomStart"
                  label="Start Date *"
                  value={filterDraft.startDate}
                  onChange={(e) => setFilterDraft((p) => ({ ...p, startDate: e.target.value }))}
                />
                <FormDatePicker
                  id="genCustomEnd"
                  label="End Date *"
                  value={filterDraft.endDate}
                  onChange={(e) => setFilterDraft((p) => ({ ...p, endDate: e.target.value }))}
                />
              </div>
            )}
          </div>
        )}

        {/* Step 3 — Select Filters */}
        {step === 3 && (
          <div className="hp-rep-step-panel">
            <h4>Step 3 — Refine Scope Filters</h4>
            <div className="hp-rep-gen-filters-grid">
              <FormSelect
                id="genDeptFilter"
                label="Department"
                icon="domain"
                value={filterDraft.department}
                placeholder="All Departments"
                options={departments}
                onChange={(e) => setFilterDraft((p) => ({ ...p, department: e.target.value }))}
              />
              <FormSelect
                id="genDocFilter"
                label="Doctor"
                icon="stethoscope"
                value={filterDraft.doctorId}
                placeholder="All Doctors"
                options={doctorOptions}
                onChange={(e) => setFilterDraft((p) => ({ ...p, doctorId: e.target.value }))}
              />
              <FormSelect
                id="genStatusFilter"
                label="Appointment Status"
                icon="flag"
                value={filterDraft.appointmentStatus}
                placeholder="All Statuses"
                options={APPOINTMENT_STATUSES}
                onChange={(e) =>
                  setFilterDraft((p) => ({ ...p, appointmentStatus: e.target.value }))
                }
              />
              <FormSelect
                id="genPatTypeFilter"
                label="Patient Type"
                icon="groups"
                value={filterDraft.patientType}
                options={PATIENT_TYPE_OPTIONS}
                onChange={(e) => setFilterDraft((p) => ({ ...p, patientType: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* Step 4 — Select Format */}
        {step === 4 && (
          <div className="hp-rep-step-panel">
            <h4>Step 4 — Select Output Format</h4>
            <div className="hp-rep-format-grid">
              {FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`hp-rep-format-option ${format === opt.value ? 'is-selected' : ''}`}
                  onClick={() => setFormat(opt.value)}
                >
                  <span className="material-symbols-outlined">{opt.icon}</span>
                  <strong>{opt.label}</strong>
                  <small>{opt.desc}</small>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 5 — Generate & Download */}
        {step === 5 && (
          <div className="hp-rep-step-panel">
            <h4>Step 5 — Generate &amp; Download</h4>

            {!availability.available ? (
              <div className="hp-rep-filter-error">
                <span className="material-symbols-outlined">block</span>
                <span>{availability.reason}</span>
              </div>
            ) : isGenerating ? (
              <Loader label="Compiling hospital analytics report..." />
            ) : generatedPayload ? (
              <div className="hp-rep-gen-success">
                <div className="hp-rep-gen-success-top">
                  <span className="material-symbols-outlined">verified</span>
                  <div>
                    <h5>{generatedPayload.title}</h5>
                    <p>
                      {generatedPayload.hospitalName} · Period: {generatedPayload.dateRangeLabel} ·{' '}
                      {generatedPayload.rows.length} rows ready
                    </p>
                  </div>
                </div>

                <div className="hp-rep-gen-kpis">
                  {generatedPayload.summaryMetrics.map((m) => (
                    <div key={m.label}>
                      <span>{m.label}</span>
                      <strong>{m.value}</strong>
                    </div>
                  ))}
                </div>

                <div className="hp-rep-gen-download-row">
                  <Button
                    type="button"
                    variant="glass"
                    icon="visibility"
                    onClick={() => {
                      onClose();
                      onInspectDetails(generatedPayload);
                    }}
                  >
                    Inspect Full Table
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    icon="download"
                    onClick={handleDownloadGenerated}
                  >
                    Download {format.toUpperCase()}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="hp-rep-gen-ready">
                <p>
                  Ready to compile <strong>{customTitle || reportType}</strong> using live{' '}
                  {hospitalProfile?.name || 'MediConnect'} data in{' '}
                  <strong>{format.toUpperCase()}</strong> format.
                </p>
                <Button
                  type="button"
                  variant="primary"
                  icon="play_arrow"
                  onClick={handleGenerate}
                >
                  Generate Now
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Wizard Navigation Footer */}
        <div className="hp-rep-wizard-footer">
          <Button type="button" variant="glass" onClick={onClose}>
            Close
          </Button>
          <div className="hp-rep-wizard-nav">
            {step > 1 && (
              <Button
                type="button"
                variant="glass"
                icon="chevron_left"
                onClick={() => setStep((s) => s - 1)}
              >
                Back
              </Button>
            )}
            {step < 5 && (
              <Button
                type="button"
                variant="primary"
                trailingIcon="chevron_right"
                onClick={() => {
                  if (step === 2) {
                    const dErr = validateDateFilter(filterDraft);
                    if (dErr) {
                      setError(dErr);
                      return;
                    }
                  }
                  setError('');
                  setStep((s) => s + 1);
                }}
              >
                Continue
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default GenerateReportModal;
