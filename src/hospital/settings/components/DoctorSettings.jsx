/* eslint-disable react/prop-types */
import { GlassCard } from '../../../shared/components/ui-elements';
import { FormInput, FormSelect } from '../../../shared/components/formelements';
import {
  CONSULTATION_TYPES,
  DOCTOR_DOCUMENT_CATEGORIES,
} from '../../../shared/services/hospitalDoctorService';

const ToggleSwitch = ({ checked, onChange }) => (
  <label className="hp-set-switch">
    <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
    <span className="hp-set-switch-slider" />
  </label>
);

const DoctorSettings = ({ doctors = {}, onChange }) => {
  const setVal = (key, val) => onChange({ ...doctors, [key]: val });

  const toggleDocCategory = (cat) => {
    const cur = Array.isArray(doctors.requiredDocuments) ? doctors.requiredDocuments : [];
    const exists = cur.includes(cat);
    if (exists && cur.length <= 1) return;
    setVal('requiredDocuments', exists ? cur.filter((c) => c !== cat) : [...cur, cat]);
  };

  return (
    <div className="hp-set-section-stack">
      <div className="hp-set-alert is-info">
        <span className="material-symbols-outlined">info</span>
        <span>
          <strong>Schedule Safety:</strong> Changes here act as onboarding defaults for new doctors and
          will not silently modify existing doctor rosters or booked appointments.
        </span>
      </div>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Doctor Onboarding &amp; Consultation Defaults</h3>
            <p>ID numbering format, default slot length, consultation mode, and credential baseline.</p>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormInput
            id="setDocPrefix"
            label="Doctor ID Prefix"
            icon="badge"
            value={doctors.idPrefix || 'MC-DOC-'}
            onChange={(e) => setVal('idPrefix', e.target.value.toUpperCase())}
          />
          <FormSelect
            id="setDocFormat"
            label="Doctor ID Format"
            icon="tag"
            value={doctors.idFormat || 'MC-DOC-NNN'}
            options={['MC-DOC-NNN', 'DOC-NNN', 'HOSP-DOC-NNN']}
            onChange={(e) => setVal('idFormat', e.target.value)}
          />
          <FormSelect
            id="setDocDuration"
            label="Default Consultation Duration"
            icon="timer"
            value={doctors.defaultConsultationDuration || '30'}
            options={[
              { value: '15', label: '15 Minutes' },
              { value: '20', label: '20 Minutes' },
              { value: '30', label: '30 Minutes' },
              { value: '45', label: '45 Minutes' },
            ]}
            onChange={(e) => setVal('defaultConsultationDuration', e.target.value)}
          />
          <FormSelect
            id="setDocConsultType"
            label="Default Consultation Type"
            icon="videocam"
            value={doctors.defaultConsultationType || 'Both'}
            options={CONSULTATION_TYPES}
            onChange={(e) => setVal('defaultConsultationType', e.target.value)}
          />
          <FormInput
            id="setDocAvail"
            label="Default Availability Summary"
            icon="calendar_month"
            value={doctors.defaultWorkingDays || ''}
            onChange={(e) => setVal('defaultWorkingDays', e.target.value)}
          />
          <FormInput
            id="setDocQual"
            label="Minimum Qualification Requirement"
            icon="school"
            value={doctors.requiredQualification || ''}
            onChange={(e) => setVal('requiredQualification', e.target.value)}
          />
        </div>

        <div className="hp-set-chip-section">
          <span className="hp-set-sub-label">Mandatory Doctor Onboarding Documents</span>
          <div className="hp-set-chip-grid">
            {DOCTOR_DOCUMENT_CATEGORIES.map((cat) => {
              const active = (doctors.requiredDocuments || []).includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  className={`hp-set-toggle-chip ${active ? 'is-active' : ''}`}
                  onClick={() => toggleDocCategory(cat)}
                >
                  <span className="material-symbols-outlined">
                    {active ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hp-set-toggle-list">
          <div className="hp-set-toggle-row">
            <div>
              <strong>Require Administrator Approval for Doctor Leaves</strong>
              <small>Hold submitted physician leave entries in Pending status until verified by Hospital Admin.</small>
            </div>
            <ToggleSwitch
              checked={doctors.requireLeaveApproval}
              onChange={(v) => setVal('requireLeaveApproval', v)}
            />
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default DoctorSettings;
