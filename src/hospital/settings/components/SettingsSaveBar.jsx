/* eslint-disable react/prop-types */
import { Button } from '../../../shared/components/ui-elements';

const SettingsSaveBar = ({
  isDirty,
  changedCount = 0,
  isSaving = false,
  onSave,
  onDiscard,
  onReset,
}) => {
  if (!isDirty) return null;

  return (
    <div className="hp-set-save-bar" role="status" aria-live="polite">
      <div className="hp-set-save-bar-left">
        <span className="hp-set-save-pulse" aria-hidden="true" />
        <div>
          <strong>
            {changedCount} unsaved {changedCount === 1 ? 'setting change' : 'setting changes'}
          </strong>
          <span>Save to apply preferences across your MediConnect portal.</span>
        </div>
      </div>

      <div className="hp-set-save-bar-actions">
        <Button type="button" size="sm" variant="glass" disabled={isSaving} onClick={onDiscard}>
          Cancel Edits
        </Button>
        <Button type="button" size="sm" variant="glass" disabled={isSaving} onClick={onReset}>
          Reset Defaults
        </Button>
        <Button type="button" size="sm" variant="primary" icon="save" disabled={isSaving} onClick={onSave}>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};

export default SettingsSaveBar;
