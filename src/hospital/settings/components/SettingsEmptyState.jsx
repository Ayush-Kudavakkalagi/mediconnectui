/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';

const PRESETS = {
  'no-search': {
    icon: 'manage_search',
    title: 'No matching settings found',
    description: 'Try searching for terms like "Hospital Name", "Time Zone", "Password", "Notifications", or "Backup".',
  },
  'no-users': {
    icon: 'group_off',
    title: 'No portal users match your query',
    description: 'Add a staff member or adjust your search and role filters.',
  },
  'no-backups': {
    icon: 'cloud_off',
    title: 'Backup storage not configured',
    description: 'Connect a backend cloud storage provider to enable encrypted automated hospital snapshots.',
  },
  'no-events': {
    icon: 'history_toggle_off',
    title: 'No security events recorded yet',
    description: 'Authentication actions, password updates, and permission changes appear here automatically.',
  },
};

const SettingsEmptyState = ({ variant = 'no-search', action, compact = false }) => {
  const preset = PRESETS[variant] || PRESETS['no-search'];
  return (
    <GlassCard className={`hp-set-empty-card ${compact ? 'is-compact' : ''}`}>
      <div className="hp-set-empty-inner">
        <span className="hp-set-empty-orb" aria-hidden="true">
          <span className="material-symbols-outlined">{preset.icon}</span>
        </span>
        <h4>{preset.title}</h4>
        <p>{preset.description}</p>
        {action && (
          <Button type="button" size="sm" variant="glass" icon={action.icon} onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </div>
    </GlassCard>
  );
};

export default SettingsEmptyState;
