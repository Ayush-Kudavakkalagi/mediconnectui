/* eslint-disable react/prop-types */
import { GlassCard } from '../../../shared/components/ui-elements';
import { FormSelect } from '../../../shared/components/formelements';
import { SETTINGS_CATEGORIES } from '../../../shared/services/hospitalSettingsService';

const GROUPS = [
  'Workspace',
  'Access Control',
  'Communication & Security',
  'Clinical Modules',
  'System & Platform',
];

const SettingsNavigation = ({
  activeCategory,
  onSelectCategory,
  dirtyCategories = new Set(),
}) => {
  const selectOptions = SETTINGS_CATEGORIES.map((c) => ({
    value: c.id,
    label: dirtyCategories.has(c.id) ? `${c.label} •` : c.label,
  }));

  return (
    <>
      {/* Desktop Internal Glass Sidebar */}
      <GlassCard className="hp-set-nav-rail" aria-label="Settings categories">
        <div className="hp-set-nav-groups">
          {GROUPS.map((group) => {
            const items = SETTINGS_CATEGORIES.filter((c) => c.group === group);
            return (
              <div key={group} className="hp-set-nav-group">
                <span className="hp-set-nav-group-label">{group}</span>
                {items.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  const isDirty = dirtyCategories.has(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`hp-set-nav-item ${isActive ? 'is-active' : ''}`}
                      onClick={() => onSelectCategory(cat.id)}
                    >
                      <span className="material-symbols-outlined" aria-hidden="true">
                        {cat.icon}
                      </span>
                      <span className="hp-set-nav-text">{cat.label}</span>
                      {isDirty && <span className="hp-set-dirty-dot" title="Unsaved changes" />}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Tablet / Mobile Compact Strip + Dropdown */}
      <div className="hp-set-mobile-nav">
        <FormSelect
          id="settingsMobileCatSelect"
          icon="tune"
          value={activeCategory}
          options={selectOptions}
          onChange={(e) => onSelectCategory(e.target.value)}
        />
        <div className="hp-set-mobile-pills">
          {SETTINGS_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`hp-set-mobile-pill ${activeCategory === cat.id ? 'is-active' : ''}`}
              onClick={() => onSelectCategory(cat.id)}
            >
              <span className="material-symbols-outlined">{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
};

export default SettingsNavigation;
