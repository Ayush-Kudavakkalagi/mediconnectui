import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const LabResultsPage = () => {
  const { doctorLabs } = useDoctor();
  const unreviewed = doctorLabs.filter((l) => !l.reviewed).length;

  return (
    <DoctorModulePlaceholder
      title="Lab Results"
      sectionGroup="CLINICAL WORK"
      subtitle="Review diagnostic pathology panels, flag abnormal biomarkers, and log physician sign-offs."
      icon="biotech"
      summary="Physician diagnostic inbox linking pending and signed laboratory panels directly to patient charts."
      liveContextLabel={`${unreviewed} unreviewed lab panel(s) · ${doctorLabs.length} total panel(s) on file.`}
      plannedCapabilities={[
        { icon: 'priority_high', title: 'Abnormal Flag Triage', description: 'Prioritizes borderline and stat biomarkers for immediate physician review.' },
        { icon: 'verified', title: 'Diagnostic Sign-off Ledger', description: 'Tracks exact timestamp and reviewing physician for every completed panel.' },
        { icon: 'compare', title: 'Trend Comparison', description: 'Compare serial HbA1c, lipid, and cardiac biomarker progression over time.' },
      ]}
    />
  );
};

export default LabResultsPage;
