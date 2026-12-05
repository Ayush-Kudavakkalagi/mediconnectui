/* eslint-disable react/prop-types */
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { FormSelect } from '../../../shared/components/formelements';

const ToggleSwitch = ({ checked, onChange }) => (
  <label className="hp-set-switch">
    <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
    <span className="hp-set-switch-slider" />
  </label>
);

const AppearanceSettings = ({ appearance = {}, onChange }) => {
  const setVal = (key, val) => onChange({ ...appearance, [key]: val });

  return (
    <div className="hp-set-section-stack">
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>MediConnect Glassmorphism Appearance</h3>
            <p>Fine-tune spacing density and motion without weakening your blue-and-white frosted theme.</p>
          </div>
          <Badge tone="blue">Glassmorphism Active</Badge>
        </div>

        <div className="hp-set-theme-preview">
          <div className="hp-set-theme-card">
            <div className="hp-set-theme-orb" />
            <div>
              <strong>{appearance.themeName}</strong>
              <p>
                Density: <b>{appearance.density}</b> · Motion:{' '}
                <b>{appearance.animationsEnabled ? 'Smooth Transitions' : 'Reduced Motion'}</b>
              </p>
            </div>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormSelect
            id="setAppDensity"
            label="Interface Density"
            icon="view_compact"
            value={appearance.density || 'Comfortable'}
            options={['Comfortable', 'Compact']}
            onChange={(e) => setVal('density', e.target.value)}
          />
          <FormSelect
            id="setAppSidebar"
            label="Default Sidebar State"
            icon="side_navigation"
            value={appearance.sidebarDefault || 'Expanded'}
            options={['Expanded', 'Collapsed']}
            onChange={(e) => setVal('sidebarDefault', e.target.value)}
          />
        </div>

        <div className="hp-set-toggle-list">
          <div className="hp-set-toggle-row">
            <div>
              <strong>Interface Animations &amp; Hover Transitions</strong>
              <small>Smooth glass elevation, tab slides, and modal transitions across portal pages.</small>
            </div>
            <ToggleSwitch
              checked={appearance.animationsEnabled}
              onChange={(v) => setVal('animationsEnabled', v)}
            />
          </div>

          <div className="hp-set-toggle-row is-disabled">
            <div>
              <div className="hp-set-row-title">
                <strong>Dark Appearance Mode</strong>
                <Badge tone="amber">Not Supported in Current Theme</Badge>
              </div>
              <small>
                MediConnect Hospital Portal preserves its standardized Light Blue-and-White Glassmorphism
                theme for consistent medical readability.
              </small>
            </div>
            <span className="hp-set-tag-muted">Light Glass Locked</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default AppearanceSettings;
