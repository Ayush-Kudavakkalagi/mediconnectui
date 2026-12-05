/* eslint-disable react/prop-types */
import { GlassCard } from '../../../shared/components/ui-elements';
import { FormInput, FormSelect } from '../../../shared/components/formelements';
import { VACANCY_EMPLOYMENT_TYPES } from '../../../shared/services/hospitalVacancyService';

const RESUME_FORMATS = ['PDF', 'DOCX', 'DOC'];

const ToggleSwitch = ({ checked, onChange }) => (
  <label className="hp-set-switch">
    <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
    <span className="hp-set-switch-slider" />
  </label>
);

const VacancySettings = ({ vacancies = {}, errors = {}, onChange }) => {
  const setVal = (key, val) => onChange({ ...vacancies, [key]: val });

  const toggleResumeFormat = (fmt) => {
    const cur = Array.isArray(vacancies.allowedResumeFormats) ? vacancies.allowedResumeFormats : [];
    const exists = cur.includes(fmt);
    if (exists && cur.length <= 1) return;
    setVal('allowedResumeFormats', exists ? cur.filter((f) => f !== fmt) : [...cur, fmt]);
  };

  return (
    <div className="hp-set-section-stack">
      <div className="hp-set-alert is-info">
        <span className="material-symbols-outlined">info</span>
        <span>
          <strong>Recruitment History Protection:</strong> Existing vacancy codes and submitted candidate
          applications are never altered when these defaults are updated.
        </span>
      </div>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Vacancy &amp; Hiring Defaults</h3>
            <p>Configure requisition numbering, application windows, resume constraints, and panel lengths.</p>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormInput
            id="setVacPrefix"
            label="Vacancy ID Prefix"
            icon="work"
            value={vacancies.idPrefix || 'MC-VAC-'}
            onChange={(e) => setVal('idPrefix', e.target.value.toUpperCase())}
          />
          <FormSelect
            id="setVacPeriod"
            label="Default Application Window"
            icon="date_range"
            value={vacancies.defaultApplicationDays || '21'}
            options={[
              { value: '14', label: '14 Days' },
              { value: '21', label: '21 Days' },
              { value: '30', label: '30 Days' },
              { value: '60', label: '60 Days' },
            ]}
            onChange={(e) => setVal('defaultApplicationDays', e.target.value)}
          />
          <FormSelect
            id="setVacEmpType"
            label="Default Employment Type"
            icon="badge"
            value={vacancies.defaultEmploymentType || 'Full-time'}
            options={VACANCY_EMPLOYMENT_TYPES}
            onChange={(e) => setVal('defaultEmploymentType', e.target.value)}
          />
          <FormSelect
            id="setVacDefaultStatus"
            label="Default New Vacancy Status"
            icon="flag"
            value={vacancies.defaultVacancyStatus || 'Draft'}
            options={['Draft', 'Published']}
            onChange={(e) => setVal('defaultVacancyStatus', e.target.value)}
          />
          <FormSelect
            id="setVacIntDuration"
            label="Default Interview Slot Duration"
            icon="event_available"
            value={vacancies.defaultInterviewDuration || '45'}
            options={[
              { value: '30', label: '30 Minutes' },
              { value: '45', label: '45 Minutes' },
              { value: '60', label: '60 Minutes' },
            ]}
            onChange={(e) => setVal('defaultInterviewDuration', e.target.value)}
          />
          <FormInput
            id="setVacMaxResume"
            type="number"
            min="1"
            max="25"
            label="Maximum Resume Size (MB) *"
            icon="upload_file"
            value={vacancies.maxResumeSizeMb || '5'}
            onChange={(e) => setVal('maxResumeSizeMb', e.target.value)}
            error={errors['vacancies.maxResumeSizeMb']}
          />
        </div>

        <div className="hp-set-chip-section">
          <span className="hp-set-sub-label">Allowed Resume Upload Formats</span>
          <div className="hp-set-chip-grid">
            {RESUME_FORMATS.map((fmt) => {
              const active = (vacancies.allowedResumeFormats || []).includes(fmt);
              return (
                <button
                  key={fmt}
                  type="button"
                  className={`hp-set-toggle-chip ${active ? 'is-active' : ''}`}
                  onClick={() => toggleResumeFormat(fmt)}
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
              <strong>Application Intake Alerts</strong>
              <small>Highlight incoming candidate submissions inside Recruitment Overview and Notification Bell.</small>
            </div>
            <ToggleSwitch
              checked={vacancies.notifyOnApplication}
              onChange={(v) => setVal('notifyOnApplication', v)}
            />
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default VacancySettings;
