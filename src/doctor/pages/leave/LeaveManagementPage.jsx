import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const LeaveManagementPage = () => {
  const { activeDoctor } = useDoctor();
  const leaves = activeDoctor?.schedule?.leavePeriods?.length || 0;

  return (
    <DoctorModulePlaceholder
      title="Leave Management"
      sectionGroup="PERSONAL & PROFESSIONAL"
      subtitle="Submit time-off requests, inspect approval status, and check appointment conflicts."
      icon="event_busy"
      summary="Physician leave portal integrated directly with the Hospital Portal's doctor roster and appointment conflict checks."
      liveContextLabel={`${leaves} recorded leave period(s) on your hospital roster record.`}
      plannedCapabilities={[
        { icon: 'date_range', title: 'Leave Request Submission', description: 'Submit casual, sick, or conference leave dates for hospital admin approval.' },
        { icon: 'warning', title: 'Conflict Preview', description: 'Automatically surfaces existing patient appointments affected by requested leave dates.' },
        { icon: 'event_available', title: 'Coverage & Handoff', description: 'Nominate covering department specialists during approved absence windows.' },
      ]}
    />
  );
};

export default LeaveManagementPage;
