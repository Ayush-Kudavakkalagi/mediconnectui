/* eslint-disable react/prop-types */
import { StatCard } from '../../../../shared/components/cards';

const DashboardStatsGrid = ({
  todayTotal,
  waitingCount,
  completedCount,
  followUpsCount,
  pendingNotesCount,
  unreviewedLabsCount,
}) => (
  <section className="dp-dash-stats-grid" aria-label="Doctor clinical overview statistics">
    <StatCard
      label="Today's Appointments"
      value={todayTotal}
      trend={`${waitingCount + completedCount} active/done`}
      icon="calendar_month"
      tone="blue"
    />
    <StatCard
      label="Waiting Patients"
      value={waitingCount}
      trend="Checked In & Confirmed"
      icon="hourglass_top"
      tone="amber"
    />
    <StatCard
      label="Completed Consultations"
      value={completedCount}
      trend="Shift progress"
      icon="task_alt"
      tone="green"
    />
    <StatCard
      label="Upcoming Follow-ups"
      value={followUpsCount}
      trend="Follow-up Radar"
      icon="radar"
      tone="purple"
    />
    <StatCard
      label="Pending Clinical Notes"
      value={pendingNotesCount}
      trend="Awaiting signature"
      icon="edit_note"
      tone="blue"
    />
    <StatCard
      label="Unreviewed Lab Results"
      value={unreviewedLabsCount}
      trend="Physician inbox"
      icon="biotech"
      tone="amber"
    />
  </section>
);

export default DashboardStatsGrid;
