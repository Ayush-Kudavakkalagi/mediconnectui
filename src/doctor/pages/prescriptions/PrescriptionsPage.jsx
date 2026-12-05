import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const PrescriptionsPage = () => (
  <DoctorModulePlaceholder
    title="Prescriptions"
    sectionGroup="CLINICAL WORK"
    subtitle="Author, review, and track outpatient e-prescriptions with documented allergy cross-checks."
    icon="prescriptions"
    summary="Structured digital prescription authoring linked directly to patient allergy profiles and active medication lists."
    plannedCapabilities={[
      { icon: 'warning', title: 'Allergy Cross-Check Guard', description: 'Highlights documented drug sensitivities (e.g., Penicillin, Sulfa Drugs) before finalizing orders.' },
      { icon: 'medication', title: 'Regimen & Titration History', description: 'Compare prior prescribed dosages and duration across patient encounters.' },
      { icon: 'print', title: 'Signed Rx Export', description: 'Generate printable digital prescriptions bearing physician registration credentials.' },
    ]}
  />
);

export default PrescriptionsPage;
