/* eslint-disable react/prop-types */
import { Button } from '../../../shared/components/ui-elements';

const HelpSupportHeader = ({
  ticketCount = 0,
  businessHours = '',
  onJumpToTickets,
  onJumpToContact,
  onOpenCreateTicket,
}) => (
  <div className="hp-page-header hp-sup-header">
    <div className="hp-sup-header-left">
      <div className="hp-sup-hero-badge-icon" aria-hidden="true">
        <span className="material-symbols-outlined">support_agent</span>
      </div>
      <div>
        <div className="hp-sup-title-row">
          <h1 className="hp-page-title">Help &amp; Support Center</h1>
          <span className="hp-sup-avail-chip">
            <span className="material-symbols-outlined" aria-hidden="true">
              schedule
            </span>
            {businessHours?.trim()
              ? `Support Hours: ${businessHours}`
              : 'Live Agent Presence Unavailable · Self-Serve Queue Active'}
          </span>
        </div>
        <p className="hp-page-subtitle">
          We&apos;re here to help you get the most out of MediConnect Hospital Portal.
        </p>
      </div>
    </div>

    <div className="hp-sup-header-actions">
      <Button type="button" variant="glass" icon="call" onClick={onJumpToContact}>
        Contact Support
      </Button>
      <Button type="button" variant="glass" icon="confirmation_number" onClick={onJumpToTickets}>
        My Support Tickets ({ticketCount})
      </Button>
      <Button type="button" variant="primary" icon="add_circle" onClick={onOpenCreateTicket}>
        Submit Ticket
      </Button>
    </div>
  </div>
);

export default HelpSupportHeader;
