/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormSelect,
  SearchInput,
} from '../../../shared/components/formelements';
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../../../shared/services/hospitalSupportTicketService';

const TicketFilters = ({
  filters,
  onChangeFilter,
  onClearFilters,
  hasActiveFilters = false,
}) => (
  <GlassCard className="hp-sup-tkt-filters">
    <div className="hp-sup-tkt-filters-row">
      <div className="hp-sup-tkt-search">
        <SearchInput
          value={filters.search}
          onChange={(e) => onChangeFilter('search', e.target.value)}
          placeholder="Search ticket ID (MC-TKT-0001) or subject..."
        />
      </div>

      <div className="hp-sup-tkt-sel">
        <FormSelect
          id="tktFilterStatus"
          icon="flag"
          value={filters.status}
          placeholder="All Statuses"
          options={TICKET_STATUSES}
          onChange={(e) => onChangeFilter('status', e.target.value)}
        />
      </div>

      <div className="hp-sup-tkt-sel">
        <FormSelect
          id="tktFilterPriority"
          icon="priority_high"
          value={filters.priority}
          placeholder="All Priorities"
          options={TICKET_PRIORITIES}
          onChange={(e) => onChangeFilter('priority', e.target.value)}
        />
      </div>

      <div className="hp-sup-tkt-sel">
        <FormDatePicker
          id="tktFilterDate"
          value={filters.date}
          onChange={(e) => onChangeFilter('date', e.target.value)}
        />
      </div>

      {hasActiveFilters && (
        <Button
          type="button"
          size="sm"
          variant="glass"
          icon="filter_alt_off"
          onClick={onClearFilters}
        >
          Clear Filters
        </Button>
      )}
    </div>
  </GlassCard>
);

export default TicketFilters;
