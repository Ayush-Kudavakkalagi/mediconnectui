/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';

const SupportTicketSection = ({ onOpenCreateTicket }) => (
  <GlassCard className="hp-sup-cta-banner">
    <div className="hp-sup-cta-left">
      <span className="hp-sup-cta-orb" aria-hidden="true">
        <span className="material-symbols-outlined">confirmation_number</span>
      </span>
      <div>
        <h2>Need More Help? Submit a Support Request</h2>
        <p>
          Can&apos;t find the answer you&apos;re looking for? Send us a support request and our team can help.
        </p>
      </div>
    </div>

    <Button type="button" variant="primary" icon="add_circle" onClick={onOpenCreateTicket}>
      Create Support Ticket
    </Button>
  </GlassCard>
);

export default SupportTicketSection;
