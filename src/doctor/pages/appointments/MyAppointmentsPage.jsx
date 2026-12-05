import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const MyAppointmentsPage = () => {
  const { doctorAppointments, todayAppointments } = useDoctor();

  return (
    <DoctorModulePlaceholder
      title="My Appointments"
      sectionGroup="WORKSPACE"
      subtitle="View, filter, check in, and manage your scheduled OPD and tele-consult sessions."
      icon="calendar_month"
      summary="Dedicated physician appointment workspace synchronized directly with the MediConnect Hospital appointment schedule."
      liveContextLabel={`Synced records: ${todayAppointments.length} appointment(s) today · ${doctorAppointments.length} total assigned.`}
      plannedCapabilities={[
        { icon: 'today', title: 'Daily Queue & Status Flow', description: 'Advance patients cleanly across Confirmed, Checked In, In Consultation, and Completed stages.' },
        { icon: 'videocam', title: 'Tele-Consult Launchpad', description: 'Join online consultations directly with chart context and pre-visit preparation briefs.' },
        { icon: 'event_repeat', title: 'Follow-up Rebooking', description: 'Convert completed visits directly into targeted follow-up slots without double booking.' },
      ]}
    />
  );
};

export default MyAppointmentsPage;
