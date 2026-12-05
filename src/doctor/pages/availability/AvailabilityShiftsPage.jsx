import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const AvailabilityShiftsPage = () => {
  const { activeDoctor, scheduleMeta } = useDoctor();

  return (
    <DoctorModulePlaceholder
      title="Availability & Shifts"
      sectionGroup="WORKSPACE"
      subtitle="Control real-time duty status, shift blocks, and open hospital shift opportunities."
      icon="event_available"
      summary="Manage your daily clinic duty status, break overrides, and blocked dates, while browsing verified hospital shifts."
      liveContextLabel={`Current status: ${activeDoctor?.availability || 'Available'} · Working today: ${scheduleMeta.isWorkingToday ? 'Yes' : 'Off'}.`}
      plannedCapabilities={[
        { icon: 'toggle_on', title: 'Live Duty Status', description: 'Switch between Available, Busy, and On Leave directly with hospital roster sync.' },
        { icon: 'work', title: 'Partner Shift Openings', description: 'Review verified locum and specialist hospital shifts posted in MediConnect.' },
        { icon: 'block', title: 'Date Blocks & Special Hours', description: 'Request blocked clinic hours cleanly with automatic appointment conflict detection.' },
      ]}
    />
  );
};

export default AvailabilityShiftsPage;
