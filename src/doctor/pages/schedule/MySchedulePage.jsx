import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const MySchedulePage = () => {
  const { scheduleMeta } = useDoctor();

  return (
    <DoctorModulePlaceholder
      title="My Schedule"
      sectionGroup="WORKSPACE"
      subtitle="Inspect weekly clinic calendars, slot intervals, breaks, and hospital duty sessions."
      icon="schedule"
      summary="Structured physician calendar view aligned with partner hospital OPD room allocations and tele-consultation blocks."
      liveContextLabel={`Current weekly cadence: ${scheduleMeta.weeklySummary} (${scheduleMeta.slotMinutes} min slots).`}
      plannedCapabilities={[
        { icon: 'calendar_view_week', title: 'Week & Day Grid', description: 'Visualize all OPD, surgical, and online consultation blocks with break-window guards.' },
        { icon: 'timer', title: 'Buffer & Utilization Telemetry', description: 'Monitor slot utilization and buffer windows to prevent outpatient queue bottlenecks.' },
        { icon: 'event_note', title: 'Hospital Session Sync', description: 'Reflects changes approved in Hospital Portal schedules without duplicate configuration.' },
      ]}
    />
  );
};

export default MySchedulePage;
