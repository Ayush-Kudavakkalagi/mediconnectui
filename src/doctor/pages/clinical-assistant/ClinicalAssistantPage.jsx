import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const ClinicalAssistantPage = () => {
  const { doctorPatients } = useDoctor();

  return (
    <DoctorModulePlaceholder
      title="Clinical Assistant"
      sectionGroup="SMART CLINICAL TOOLS"
      subtitle="Source-grounded chart preparation, SOAP drafting assistance, and clinical reference support."
      icon="auto_awesome"
      summary="MediConnect Clinical Assistant compiles structured pre-visit summaries strictly from recorded patient charts, medications, allergies, and lab panels — never generating autonomous diagnoses or prescriptions."
      liveContextLabel={`Ready with chart grounding across ${doctorPatients.length} assigned patient record(s).`}
      showAiDisclaimer
      plannedCapabilities={[
        { icon: 'summarize', title: 'Patient Preparation Briefs', description: 'Synthesizes allergies, chronic conditions, and recent labs with explicit record citations.' },
        { icon: 'edit_note', title: 'Assisted SOAP Structure', description: 'Structures clinician intake notes cleanly for rapid doctor review and sign-off.' },
        { icon: 'fact_check', title: 'Human-in-the-Loop Gate', description: 'Every AI-assisted output stays labelled, sourced, and locked behind explicit physician review.' },
      ]}
    />
  );
};

export default ClinicalAssistantPage;
