import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const MedicalRecordsPage = () => {
  const { doctorPatients } = useDoctor();

  return (
    <DoctorModulePlaceholder
      title="Medical Records"
      sectionGroup="CLINICAL WORK"
      subtitle="Inspect longitudinal diagnoses, allergies, surgical history, and uploaded clinical documents."
      icon="folder_shared"
      summary="Centralized physician EHR repository connected to shared patient records and audit-logged clinical updates."
      liveContextLabel={`${doctorPatients.length} patient medical records accessible under physician care scope.`}
      plannedCapabilities={[
        { icon: 'fact_check', title: 'Problem & Allergy Registry', description: 'Maintain verified active problems, chronic diagnoses, and medication hypersensitivity alerts.' },
        { icon: 'upload_file', title: 'Clinical Document Vault', description: 'View discharge summaries, external consult letters, and uploaded PDF/image artifacts.' },
        { icon: 'history_edu', title: 'Clinician Audit Trail', description: 'Every record edit tracks clinician identity, timestamp, and section summary.' },
      ]}
    />
  );
};

export default MedicalRecordsPage;
