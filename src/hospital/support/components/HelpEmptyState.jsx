/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';

const PRESETS = {
  'no-faq': {
    icon: 'quiz',
    title: 'No matching FAQs found',
    description: 'Try a different keyword or select "All Categories" to view all frequently asked questions.',
  },
  'no-articles': {
    icon: 'menu_book',
    title: 'No help articles available here',
    description: 'Select another support category or clear search filters to browse the full knowledge base.',
  },
  'no-tickets': {
    icon: 'confirmation_number',
    title: 'No support tickets matched',
    description: 'Submit a new support request or clear your ticket status and priority filters.',
  },
  'no-conversations': {
    icon: 'forum',
    title: 'No follow-up messages yet',
    description: 'Use the reply form below to append notes or screenshots to this support ticket.',
  },
  'no-attachments': {
    icon: 'attach_file_off',
    title: 'No attachments uploaded',
    description: 'Attach screenshots or diagnostic PDFs using the attachment control.',
  },
  'no-search': {
    icon: 'search_off',
    title: 'No help content matched your search',
    description: 'Try broader terms like Appointments, Patients, Doctors, Vacancies, Reports, or Settings.',
  },
  'no-contact': {
    icon: 'contact_support',
    title: 'Support contact channels not configured',
    description: 'Hospital administrators can configure email, phone, website, and business hours below.',
  },
};

const HelpEmptyState = ({ variant = 'no-search', action, compact = false }) => {
  const preset = PRESETS[variant] || PRESETS['no-search'];
  return (
    <GlassCard className={`hp-sup-empty-card ${compact ? 'is-compact' : ''}`}>
      <div className="hp-sup-empty-inner">
        <span className="hp-sup-empty-orb" aria-hidden="true">
          <span className="material-symbols-outlined">{preset.icon}</span>
        </span>
        <h4>{preset.title}</h4>
        <p>{preset.description}</p>
        {action && (
          <Button type="button" size="sm" variant={action.variant || 'glass'} icon={action.icon} onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </div>
    </GlassCard>
  );
};

export default HelpEmptyState;
