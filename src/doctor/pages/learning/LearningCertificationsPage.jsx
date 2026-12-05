import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const LearningCertificationsPage = () => {
  const { activeDoctor } = useDoctor();
  const docsCount = activeDoctor?.documents?.length || 0;

  return (
    <DoctorModulePlaceholder
      title="Learning & Certifications"
      sectionGroup="PERSONAL & PROFESSIONAL"
      subtitle="Manage medical council renewals, CME credits, and verified clinical credentials."
      icon="workspace_premium"
      summary="Track medical licenses, licensing authority registration details, and continuing medical education milestones."
      liveContextLabel={`Registration: ${activeDoctor?.professionalInfo?.registrationNumber || 'On file'} · ${docsCount} verified credential document(s).`}
      plannedCapabilities={[
        { icon: 'badge', title: 'Credential & License Vault', description: 'Displays synced verification statuses for degrees and medical council certificates.' },
        { icon: 'school', title: 'CME Activity Log', description: 'Track continuing medical education hours and specialty board renewals.' },
        { icon: 'verified', title: 'Hospital Compliance Sync', description: 'Shares updated certifications seamlessly with partner hospital HR compliance.' },
      ]}
    />
  );
};

export default LearningCertificationsPage;
