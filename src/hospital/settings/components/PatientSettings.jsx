/* eslint-disable react/prop-types */
import { GlassCard } from '../../../shared/components/ui-elements';
import { FormInput, FormSelect } from '../../../shared/components/formelements';

const ALL_REQ_FIELDS = [
  'Full Name',
  'Phone Number',
  'Gender',
  'Registration Date',
  'Email Address',
  'Blood Group',
  'Date of Birth',
];

const DOC_FORMATS = ['PDF', 'PNG', 'JPG', 'WEBP'];

const ToggleSwitch = ({ checked, onChange }) => (
  <label className="hp-set-switch">
    <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
    <span className="hp-set-switch-slider" />
  </label>
);

const PatientSettings = ({ patients = {}, errors = {}, onChange }) => {
  const setVal = (key, val) => onChange({ ...patients, [key]: val });

  const toggleArrayChip = (key, item) => {
    const cur = Array.isArray(patients[key]) ? patients[key] : [];
    const exists = cur.includes(item);
    if (exists && cur.length <= 1) return;
    setVal(key, exists ? cur.filter((x) => x !== item) : [...cur, item]);
  };

  return (
    <div className="hp-set-section-stack">
      <div className="hp-set-alert is-info">
        <span className="material-symbols-outlined">info</span>
        <span>
          <strong>Existing ID Integrity:</strong> Changing Patient ID Prefix or Format applies only to
          newly registered patients and never alters existing Patient IDs or causes duplicates.
        </span>
      </div>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Patient Registration &amp; ID Format</h3>
            <p>Configure new patient numbering conventions and intake requirements.</p>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormInput
            id="setPatPrefix"
            label="Patient ID Prefix"
            icon="badge"
            value={patients.idPrefix || 'PAT-'}
            onChange={(e) => setVal('idPrefix', e.target.value.toUpperCase())}
          />
          <FormSelect
            id="setPatFmt"
            label="Patient ID Format"
            icon="tag"
            value={patients.idFormat || 'PAT-NNNN'}
            options={['PAT-NNNN', 'MC-PAT-NNNN', 'YYYY-NNNN']}
            onChange={(e) => setVal('idFormat', e.target.value)}
          />
          <FormSelect
            id="setPatDefaultStatus"
            label="Default Patient Status"
            icon="flag"
            value={patients.defaultStatus || 'Active'}
            options={['Active', 'Inactive']}
            onChange={(e) => setVal('defaultStatus', e.target.value)}
          />
          <FormInput
            id="setPatMaxDoc"
            type="number"
            min="1"
            max="25"
            label="Maximum Document Size (MB) *"
            icon="upload_file"
            value={patients.maxDocumentSizeMb || '5'}
            onChange={(e) => setVal('maxDocumentSizeMb', e.target.value)}
            error={errors['patients.maxDocumentSizeMb']}
          />
        </div>

        <div className="hp-set-chip-section">
          <span className="hp-set-sub-label">Required Registration Fields</span>
          <div className="hp-set-chip-grid">
            {ALL_REQ_FIELDS.map((field) => {
              const active = (patients.requiredFields || []).includes(field);
              return (
                <button
                  key={field}
                  type="button"
                  className={`hp-set-toggle-chip ${active ? 'is-active' : ''}`}
                  onClick={() => toggleArrayChip('requiredFields', field)}
                >
                  <span className="material-symbols-outlined">
                    {active ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <span>{field}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hp-set-chip-section">
          <span className="hp-set-sub-label">Allowed Document Formats</span>
          <div className="hp-set-chip-grid">
            {DOC_FORMATS.map((fmt) => {
              const active = (patients.allowedDocumentFormats || []).includes(fmt);
              return (
                <button
                  key={fmt}
                  type="button"
                  className={`hp-set-toggle-chip ${active ? 'is-active' : ''}`}
                  onClick={() => toggleArrayChip('allowedDocumentFormats', fmt)}
                >
                  <span className="material-symbols-outlined">
                    {active ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <span>{fmt}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hp-set-toggle-list">
          <div className="hp-set-toggle-row">
            <div>
              <strong>Enable Emergency Contact Section</strong>
              <small>Collect emergency guardian name, relation, and contact number during intake.</small>
            </div>
            <ToggleSwitch
              checked={patients.enableEmergencyContact}
              onChange={(v) => setVal('enableEmergencyContact', v)}
            />
          </div>
          <div className="hp-set-toggle-row">
            <div>
              <strong>Enable Insurance Information Section</strong>
              <small>Include insurer, policy number, and TPA coverage fields in patient profiles.</small>
            </div>
            <ToggleSwitch
              checked={patients.enableInsuranceInfo}
              onChange={(v) => setVal('enableInsuranceInfo', v)}
            />
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default PatientSettings;
