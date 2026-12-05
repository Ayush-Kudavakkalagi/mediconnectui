/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';

const PRESETS = {
  'no-patients': {
    icon: 'group_off',
    title: 'No patient records in this period',
    description: 'Adjust the registration date range or patient type filter to inspect additional records.',
  },
  'no-appointments': {
    icon: 'event_busy',
    title: 'No appointment records matched',
    description: 'Try broadening the date range, department, doctor, or appointment status filter.',
  },
  'no-doctors': {
    icon: 'medical_services',
    title: 'No doctors match this filter',
    description: 'Reset your department or doctor filter to view all clinical performance metrics.',
  },
  'no-financial': {
    icon: 'account_balance_wallet',
    title: 'Financial data not available',
    description:
      'No verified billing or payment transaction records exist yet. MediConnect does not estimate or invent revenue from appointment counts.',
  },
  'no-recruitment': {
    icon: 'work_off',
    title: 'No recruitment activity in selected scope',
    description: 'Create a hospital vacancy or broaden your department filter to view hiring metrics.',
  },
  'no-reports': {
    icon: 'description',
    title: 'No generated reports logged yet',
    description: 'Use Generate Report to build custom PDF, CSV, or Excel operational packages.',
  },
  'no-results': {
    icon: 'search_off',
    title: 'No matching report data',
    description: 'Clear active search terms or reset filters to inspect available records.',
  },
  error: {
    icon: 'error_outline',
    title: 'Unable to compute report',
    description: 'Please verify your date selection and try generating the report again.',
  },
  unauthorized: {
    icon: 'lock',
    title: 'Restricted report access',
    description: 'Authorized Hospital Administrator credentials are required to view or export sensitive records.',
  },
};

const ReportEmptyState = ({
  variant = 'no-results',
  title,
  description,
  action,
  compact = false,
}) => {
  const preset = PRESETS[variant] || PRESETS['no-results'];

  return (
    <GlassCard className={`hp-rep-empty-card ${compact ? 'is-compact' : ''}`}>
      <div className="hp-rep-empty-inner">
        <div className="hp-rep-empty-orb" aria-hidden="true">
          <span className="material-symbols-outlined">{preset.icon}</span>
        </div>
        <h4>{title || preset.title}</h4>
        <p>{description || preset.description}</p>
        {action && (
          <div className="hp-rep-empty-action">
            <Button
              type="button"
              variant={action.variant || 'glass'}
              size="sm"
              icon={action.icon}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          </div>
        )}
      </div>
    </GlassCard>
  );
};

export default ReportEmptyState;
