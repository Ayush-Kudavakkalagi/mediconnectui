import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const FollowUpTrackerPage = () => {
  const { doctorPatients } = useDoctor();
  const followUps = doctorPatients.filter((p) => p.followUpRequired).length;

  return (
    <DoctorModulePlaceholder
      title="Follow-up Tracker"
      sectionGroup="SMART CLINICAL TOOLS"
      subtitle="Monitor upcoming patient checkbacks, post-op windows, and continuity outreach."
      icon="radar"
      summary="Dedicated Follow-up Radar tracking post-operative reviews, medication titrations, and chronic-care checkpoints."
      liveContextLabel={`${followUps} active patient follow-up(s) flagged in your care panel.`}
      plannedCapabilities={[
        { icon: 'notifications_active', title: 'Due-Window Triage', description: 'Flags overdue, due-today, and next-4-day patient follow-up windows automatically.' },
        { icon: 'call', title: 'Outreach Logging', description: 'Record coordination outreach and confirm scheduled return visits.' },
        { icon: 'event_available', title: 'One-Click Slot Reservation', description: 'Reserve follow-up slots against your live weekly clinic availability.' },
      ]}
    />
  );
};

export default FollowUpTrackerPage;
