/* eslint-disable react/prop-types */
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { FormSelect } from '../../../shared/components/formelements';

const ToggleSwitch = ({ checked, onChange }) => (
  <label className="hp-set-switch">
    <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
    <span className="hp-set-switch-slider" />
  </label>
);

const ReportsDataSettings = ({ reportsData = {}, onChange }) => {
  const setVal = (key, val) => onChange({ ...reportsData, [key]: val });

  return (
    <div className="hp-set-section-stack">
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Report Generation &amp; Export Preferences</h3>
            <p>Defaults for MediConnect PDF, CSV, and Excel operational analytics exports.</p>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormSelect
            id="setRepRange"
            label="Default Report Date Range"
            icon="date_range"
            value={reportsData.defaultDateRange || '30d'}
            options={[
              { value: 'today', label: 'Today' },
              { value: '7d', label: 'Last 7 Days' },
              { value: '30d', label: 'Last 30 Days' },
              { value: '3m', label: 'Last 3 Months' },
              { value: 'year', label: 'This Year' },
            ]}
            onChange={(e) => setVal('defaultDateRange', e.target.value)}
          />
          <FormSelect
            id="setRepFmt"
            label="Default Export Format"
            icon="download"
            value={reportsData.defaultExportFormat || 'pdf'}
            options={[
              { value: 'pdf', label: 'PDF Document (.pdf)' },
              { value: 'csv', label: 'CSV Dataset (.csv)' },
              { value: 'excel', label: 'Excel Workbook (.xls)' },
            ]}
            onChange={(e) => setVal('defaultExportFormat', e.target.value)}
          />
          <FormSelect
            id="setRepRetention"
            label="Audit Log Retention Window"
            icon="history"
            value={reportsData.dataRetentionDays || '365'}
            options={[
              { value: '90', label: '90 Days' },
              { value: '180', label: '180 Days' },
              { value: '365', label: '1 Year (365 Days)' },
              { value: '1825', label: '5 Years (Healthcare Compliance)' },
            ]}
            onChange={(e) => setVal('dataRetentionDays', e.target.value)}
          />
        </div>

        <div className="hp-set-toggle-list">
          <div className="hp-set-toggle-row">
            <div>
              <strong>Include Hospital Branding Header</strong>
              <small>Stamp hospital name and MediConnect branding on exported documents.</small>
            </div>
            <ToggleSwitch
              checked={reportsData.includeHospitalLogo}
              onChange={(v) => setVal('includeHospitalLogo', v)}
            />
          </div>
          <div className="hp-set-toggle-row">
            <div>
              <strong>Include Generated Timestamp</strong>
              <small>Print exact administrator export date and time inside report metadata headers.</small>
            </div>
            <ToggleSwitch
              checked={reportsData.includeGeneratedDate}
              onChange={(v) => setVal('includeGeneratedDate', v)}
            />
          </div>
          <div className="hp-set-toggle-row">
            <div>
              <strong>Include Summary KPI Block</strong>
              <small>Prepend aggregate metrics above tabular records in PDF and Excel sheets.</small>
            </div>
            <ToggleSwitch
              checked={reportsData.includeReportSummary}
              onChange={(v) => setVal('includeReportSummary', v)}
            />
          </div>
        </div>
      </GlassCard>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Data Backup Policy</h3>
            <p>Server-side archival backup automation requires backend cloud storage connection.</p>
          </div>
          <Badge tone="amber">Not Configured</Badge>
        </div>
        <div className="hp-set-alert is-info">
          <span className="material-symbols-outlined">cloud_off</span>
          <span>{reportsData.backupPolicyNote}</span>
        </div>
      </GlassCard>
    </div>
  );
};

export default ReportsDataSettings;
