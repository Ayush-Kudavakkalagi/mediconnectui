/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { TableScrollShell } from '../../../shared/components/tables';
import { Pagination } from '../../../shared/components/navigation';
import { FormSelect } from '../../../shared/components/formelements';
import { formatDate } from '../../../shared/utils/formatters';
import TicketCard from './TicketCard';
import HelpEmptyState from './HelpEmptyState';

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

const PAGE_OPTIONS = [
  { value: '6', label: '6 / page' },
  { value: '10', label: '10 / page' },
  { value: '20', label: '20 / page' },
];

const TicketTable = ({
  tickets = [],
  hasActiveFilters = false,
  onClearFilters,
  onOpenCreateTicket,
  onViewTicket,
  onCloseTicket,
}) => {
  const [sortConfig, setSortConfig] = useState({ key: 'createdDate', direction: 'desc' });
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
    setCurrentPage(1);
  };

  const sorted = useMemo(() => {
    const copy = [...tickets];
    copy.sort((a, b) => {
      const aVal = String(a[sortConfig.key] || '').toLowerCase();
      const bVal = String(b[sortConfig.key] || '').toLowerCase();
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [tickets, sortConfig]);

  if (tickets.length === 0) {
    return (
      <HelpEmptyState
        variant="no-tickets"
        action={
          hasActiveFilters
            ? { label: 'Clear Filters', icon: 'filter_alt_off', onClick: onClearFilters }
            : { label: 'Submit Ticket', icon: 'add_circle', variant: 'primary', onClick: onOpenCreateTicket }
        }
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = sorted.slice(startIndex, startIndex + pageSize);

  const sortArrow = (key) => {
    if (sortConfig.key !== key) return 'unfold_more';
    return sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward';
  };

  return (
    <GlassCard className="hp-sup-tkt-table-card">
      <div className="hp-sup-desktop-table">
        <TableScrollShell
          metaLeft={
            <span>
              Showing <strong>{pageItems.length}</strong> of{' '}
              <strong>{sorted.length}</strong> tickets
            </span>
          }
          metaRight={
            <div className="hp-sup-page-size">
              <span>Rows per page</span>
              <FormSelect
                value={String(pageSize)}
                options={PAGE_OPTIONS}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
              />
            </div>
          }
        >
          <table className="hp-table">
            <thead>
              <tr>
                <th>
                  <button type="button" className="hp-sort-btn" onClick={() => toggleSort('ticketId')}>
                    Ticket ID
                    <span className="material-symbols-outlined">{sortArrow('ticketId')}</span>
                  </button>
                </th>
                <th>
                  <button type="button" className="hp-sort-btn" onClick={() => toggleSort('subject')}>
                    Subject
                    <span className="material-symbols-outlined">{sortArrow('subject')}</span>
                  </button>
                </th>
                <th>Category</th>
                <th>
                  <button type="button" className="hp-sort-btn" onClick={() => toggleSort('createdDate')}>
                    Created Date
                    <span className="material-symbols-outlined">{sortArrow('createdDate')}</span>
                  </button>
                </th>
                <th>Last Updated</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((tkt) => (
                <tr key={tkt.ticketId}>
                  <td>
                    <span className="hp-sup-id-pill">{tkt.ticketId}</span>
                  </td>
                  <td>
                    <strong>{tkt.subject}</strong>
                  </td>
                  <td>{tkt.category}</td>
                  <td>{formatDate(tkt.createdDate)}</td>
                  <td>{formatDate(tkt.lastUpdated)}</td>
                  <td>
                    <Badge tone={PRIORITY_TONE[tkt.priority] || 'blue'}>{tkt.priority}</Badge>
                  </td>
                  <td>
                    <Badge tone={STATUS_TONE[tkt.status] || 'blue'}>{tkt.status}</Badge>
                  </td>
                  <td>
                    <div className="hp-sup-tbl-actions">
                      <button
                        type="button"
                        className="hp-sup-icon-btn is-primary"
                        title="View Ticket & Reply"
                        onClick={() => onViewTicket(tkt)}
                      >
                        <span className="material-symbols-outlined">visibility</span>
                      </button>
                      <button
                        type="button"
                        className="hp-sup-icon-btn"
                        title="Reply / Attach"
                        onClick={() => onViewTicket(tkt)}
                      >
                        <span className="material-symbols-outlined">reply</span>
                      </button>
                      {tkt.status !== 'Closed' && (
                        <button
                          type="button"
                          className="hp-sup-icon-btn is-danger"
                          title="Close Ticket"
                          onClick={() => onCloseTicket(tkt)}
                        >
                          <span className="material-symbols-outlined">task_alt</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScrollShell>
      </div>

      {/* Responsive Mobile Cards */}
      <div className="hp-sup-mobile-tkt-grid">
        {pageItems.map((tkt) => (
          <TicketCard
            key={tkt.ticketId}
            ticket={tkt}
            onViewTicket={onViewTicket}
            onCloseTicket={onCloseTicket}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={sorted.length}
          onPageChange={setCurrentPage}
        />
      )}
    </GlassCard>
  );
};

export default TicketTable;
