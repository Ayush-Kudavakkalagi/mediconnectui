import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const ClinicalNotesPage = () => {
  const { doctorNotes } = useDoctor();
  const pending = doctorNotes.filter((n) => n.status !== 'Signed').length;

  return (
    <DoctorModulePlaceholder
      title="Clinical Notes"
      sectionGroup="SMART CLINICAL TOOLS"
      subtitle="Draft, review, amend, and digitally sign outpatient consultation SOAP notes."
      icon="edit_note"
      summary="Structured clinical documentation center synchronizing unsigned consultation drafts and finalized visit summaries."
      liveContextLabel={`${pending} note(s) awaiting signature · ${doctorNotes.length} total clinical note(s).`}
      showAiDisclaimer
      plannedCapabilities={[
        { icon: 'article', title: 'SOAP Documentation Templates', description: 'Subjective, Objective, Assessment, and Plan templates tailored by specialty.' },
        { icon: 'verified', title: 'Cosign & Lock Workflow', description: 'Finalize and lock visit notes with physician timestamp and credential audit trail.' },
        { icon: 'history', title: 'Addendum Support', description: 'Append signed addenda cleanly without mutating finalized historical documentation.' },
      ]}
    />
  );
};

export default ClinicalNotesPage;
