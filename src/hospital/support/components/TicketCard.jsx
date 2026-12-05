/* eslint-disable react/prop-types */
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { formatDate } from '../../../shared/utils/formatters';

const STATUS_TONE = {
  Open: 'blue',
  'In Progress': 'amber',
  'Waiting for Response': 'purple',
  Resolved: 'green',
  Closed: 'gray',
};

const PRIORITY_TONE = {
  Low: 'gray',
  Medium: 'blue',
  High: 'amber',
  Urgent: 'red',
};

const TicketCard = ({ ticket, onViewTicket, onCloseTicket }) => (
  <GlassCard className="hp-sup-mobile-tkt-card">
    <div className="hp-sup-mobile-tkt-head">
      <div>
        <span className="hp-sup-id-pill">{ticket.ticketId}</span>
        <h4>{ticket.subject}</h4>
        <p>
          {ticket.category} · Updated {formatDate(ticket.lastUpdated)}
        </p>
      </div>
      <Badge tone={STATUS_TONE[ticket.status] || 'blue'}>{ticket.status}</Badge>
    </div>

    <div className="hp-sup-mobile-tkt-meta">
      <Badge tone={PRIORITY_TONE[ticket.priority] || 'blue'}>{ticket.priority} Priority</Badge>
      <span>Created {formatDate(ticket.createdDate)}</span>
    </div>

    <div className="hp-sup-mobile-tkt-actions">
      <Button type="button" size="sm" variant="primary" onClick={() => onViewTicket(ticket)}>
        View &amp; Reply
      </Button>
      {ticket.status !== 'Closed' && (
        <Button type="button" size="sm" variant="glass" onClick={() => onCloseTicket(ticket)}>
          Close Ticket
        </Button>
      )}
    </div>
  </GlassCard>
);

export default TicketCard;
