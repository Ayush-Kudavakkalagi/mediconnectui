/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';

const PRESETS = {
  'no-vacancies': {
    icon: 'work_outline',
    title: 'No hospital vacancies created yet',
    description:
      'Create your first medical or hospital operations requisition to start receiving verified candidate dossiers.',
  },
  'no-published': {
    icon: 'podcasts',
    title: 'No published vacancies right now',
    description:
      'Publish a draft requisition or create a new vacancy opening so doctors and clinical staff can apply.',
  },
  'no-applicants': {
    icon: 'group_off',
    title: 'No applicants recorded for this view',
    description:
      'Applications will appear here as candidates submit resumes, or you can log a verified candidate entry.',
  },
  'no-interviews': {
    icon: 'event_busy',
    title: 'No interviews scheduled yet',
    description:
      'Shortlist a promising applicant and click Schedule Interview to coordinate online or in-person panels.',
  },
  'no-search-results': {
    icon: 'search_off',
    title: 'No matching records found',
    description:
      'Try clearing or broadening your search keywords and active recruitment filters.',
  },
};

const VacancyEmptyState = ({
  variant = 'no-search-results',
  title,
  description,
  primaryAction,
  secondaryAction,
}) => {
  const preset = PRESETS[variant] || PRESETS['no-search-results'];

  return (
    <GlassCard className="hp-vac-empty-card">
      <div className="hp-vac-empty-inner">
        <div className="hp-vac-empty-orb" aria-hidden="true">
          <span className="material-symbols-outlined">{preset.icon}</span>
        </div>
        <h3>{title || preset.title}</h3>
        <p>{description || preset.description}</p>
        {(primaryAction || secondaryAction) && (
          <div className="hp-vac-empty-actions">
            {secondaryAction && (
              <Button
                type="button"
                variant="glass"
                icon={secondaryAction.icon}
                onClick={secondaryAction.onClick}
              >
                {secondaryAction.label}
              </Button>
            )}
            {primaryAction && (
              <Button
                type="button"
                variant="primary"
                icon={primaryAction.icon}
                onClick={primaryAction.onClick}
              >
                {primaryAction.label}
              </Button>
            )}
          </div>
        )}
      </div>
    </GlassCard>
  );
};

export default VacancyEmptyState;
