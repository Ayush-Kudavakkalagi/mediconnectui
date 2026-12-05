/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { computeTicketStats } from '../../../shared/services/hospitalSupportTicketService';

const TicketStats = ({ tickets = [] }) => {
  const stats = useMemo(() => computeTicketStats(tickets), [tickets]);

  const cards = [
    { key: 'total', label: 'Total Tickets', value: stats.total, icon: 'confirmation_number', tone: 'blue' },
    { key: 'open', label: 'Open Tickets', value: stats.open, icon: 'mark_email_unread', tone: 'purple' },
    { key: 'progress', label: 'In Progress', value: stats.inProgress, icon: 'pending_actions', tone: 'amber' },
    { key: 'resolved', label: 'Resolved & Closed', value: stats.resolved, icon: 'task_alt', tone: 'green' },
  ];

  return (
    <div className="hp-sup-ticket-stats">
      {cards.map((c) => (
        <article key={c.key} className={`hp-stat-card hp-sup-stat-card tone-${c.tone}`}>
          <div className="hp-stat-icon" aria-hidden="true">
            <span className="material-symbols-outlined">{c.icon}</span>
          </div>
          <div className="hp-stat-body">
            <p className="hp-stat-label">{c.label}</p>
            <div className="hp-stat-value">{c.value}</div>
          </div>
        </article>
      ))}
    </div>
  );
};

export default TicketStats;
