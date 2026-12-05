/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { ConfirmDialog } from '../../../shared/components/modals';
import TicketStats from './TicketStats';
import TicketFilters from './TicketFilters';
import TicketTable from './TicketTable';

const INITIAL_FILTERS = {
  search: '',
  status: '',
  priority: '',
  date: '',
};

const TABS = [
  'All',
  'Open',
  'In Progress',
  'Waiting for Response',
  'Resolved',
  'Closed',
];

const MySupportTickets = ({
  tickets = [],
  onOpenCreateTicket,
  onViewTicket,
  onCloseTicket,
}) => {
  const [activeTab, setActiveTab] = useState('All');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [closeTarget, setCloseTarget] = useState(null);
  const debouncedSearch = useDebounce(filters.search, 160);

  const tabCounts = useMemo(() => {
    const map = { All: tickets.length };
    TABS.slice(1).forEach((st) => {
      map[st] = tickets.filter((t) => t.status === st).length;
    });
    return map;
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return tickets.filter((t) => {
      if (activeTab !== 'All' && t.status !== activeTab) return false;
      if (filters.status && t.status !== filters.status) return false;
      if (filters.priority && t.priority !== filters.priority) return false;
      if (filters.date && t.createdDate !== filters.date) return false;
      if (q) {
        const hay = `${t.ticketId} ${t.subject} ${t.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, activeTab, filters, debouncedSearch]);

  const hasActiveFilters = Boolean(
    filters.search.trim() || filters.status || filters.priority || filters.date
  );

  return (
    <section id="my-tickets-section" className="hp-sup-section" aria-label="My support tickets">
      <div className="hp-sup-section-head">
        <div>
          <h2>My Support Tickets</h2>
          <p>Track submitted requests, conversation updates, attachments, and resolutions.</p>
        </div>
      </div>

      <TicketStats tickets={tickets} />

      <div className="hp-sup-pill-tabs" role="tablist" aria-label="Filter support tickets by status">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`hp-sup-pill-tab ${activeTab === tab ? 'is-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            <span>{tab}</span>
            <span className="hp-sup-tab-num">{tabCounts[tab] ?? 0}</span>
          </button>
        ))}
      </div>

      <TicketFilters
        filters={filters}
        onChangeFilter={(k, v) => setFilters((p) => ({ ...p, [k]: v }))}
        onClearFilters={() => setFilters(INITIAL_FILTERS)}
        hasActiveFilters={hasActiveFilters}
      />

      <TicketTable
        tickets={filteredTickets}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={() => {
          setFilters(INITIAL_FILTERS);
          setActiveTab('All');
        }}
        onOpenCreateTicket={onOpenCreateTicket}
        onViewTicket={onViewTicket}
        onCloseTicket={(tkt) => setCloseTarget(tkt)}
      />

      <ConfirmDialog
        isOpen={Boolean(closeTarget)}
        onClose={() => setCloseTarget(null)}
        title={`Close Support Ticket · ${closeTarget?.ticketId || ''}`}
        confirmVariant="primary"
        confirmLabel="Close Ticket"
        message={`Mark "${closeTarget?.subject}" as Closed? Existing conversation history and attachments will remain preserved.`}
        onConfirm={() => {
          if (closeTarget) onCloseTicket(closeTarget.ticketId || closeTarget.id);
        }}
      />
    </section>
  );
};

export default MySupportTickets;
