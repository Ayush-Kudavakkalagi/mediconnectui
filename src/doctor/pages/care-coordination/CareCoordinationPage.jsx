import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const CareCoordinationPage = () => {
  const { doctorHandoffs } = useDoctor();
  const openHandoffs = doctorHandoffs.filter((h) => h.status !== 'Coordinated').length;

  return (
    <DoctorModulePlaceholder
      title="Care Coordination"
      sectionGroup="SMART CLINICAL TOOLS"
      subtitle="Collaborate with triage nursing, pharmacy, diagnostic labs, and rehabilitation teams."
      icon="hub"
      summary="Clinical Handoff Board synchronizing nursing triage updates, pharmacy clarifications, and diagnostic holds."
      liveContextLabel={`${openHandoffs} handoff(s) awaiting acknowledgement · ${doctorHandoffs.length} total care threads.`}
      plannedCapabilities={[
        { icon: 'swap_horiz', title: 'Shift & Unit Handoffs', description: 'Acknowledge incoming triage notes, lab reservations, and discharge transitions.' },
        { icon: 'local_pharmacy', title: 'Pharmacy & Lab Sync', description: 'Resolve medication clarifications and stat diagnostic holds without phone tag.' },
        { icon: 'verified_user', title: 'Signed Handoff Log', description: 'Maintains clear accountability timestamps across multi-disciplinary care teams.' },
      ]}
    />
  );
};

export default CareCoordinationPage;
