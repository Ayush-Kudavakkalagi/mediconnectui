import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const ConsultationsPage = () => {
  const { todayAppointments } = useDoctor();

  return (
    <DoctorModulePlaceholder
      title="Consultations"
      sectionGroup="CLINICAL WORK"
      subtitle="Conduct structured in-person and tele-consult visits with integrated prep briefs."
      icon="stethoscope"
      summary="Focused consultation workspace bringing vitals, chief complaint, chart history, and AI-assisted prep briefs onto one screen."
      liveContextLabel={`${todayAppointments.filter((a) => a.status === 'In Consultation').length} in progress · ${todayAppointments.filter((a) => a.status === 'Completed').length} completed today.`}
      showAiDisclaimer
      plannedCapabilities={[
        { icon: 'assignment', title: 'Encounter Workbench', description: 'Side-by-side chart history, allergy guardrails, and structured SOAP encounter capture.' },
        { icon: 'prescriptions', title: 'One-Step Orders', description: 'Draft prescriptions, lab panels, and imaging orders directly within the active visit.' },
        { icon: 'auto_awesome', title: 'Chart-Grounded Prep Brief', description: 'Physician-reviewed pre-visit summary sourced strictly from recorded hospital charts.' },
      ]}
    />
  );
};

export default ConsultationsPage;
