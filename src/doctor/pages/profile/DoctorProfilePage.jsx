import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const DoctorProfilePage = () => {
  const { activeDoctor } = useDoctor();

  return (
    <DoctorModulePlaceholder
      title="My Profile"
      sectionGroup="ACCOUNT"
      subtitle="Review your physician biography, qualifications, specialization, and contact details."
      icon="person"
      summary="Dedicated physician profile workspace linked to your roster identity in MediConnect."
      liveContextLabel={`${activeDoctor?.name || 'Physician'} · ${activeDoctor?.department || 'General Medicine'} · ID ${activeDoctor?.doctorId || '—'}`}
      plannedCapabilities={[
        { icon: 'clinical_notes', title: 'Credentials & Bio', description: 'Manage university degrees, registration number, languages, and areas of expertise.' },
        { icon: 'badge', title: 'Hospital Assignment', description: 'Inspect active department assignment, designation, and reporting structure.' },
        { icon: 'contact_phone', title: 'Clinic Contact Info', description: 'Verify phone and registered email used for schedule and lab notifications.' },
      ]}
    />
  );
};

export default DoctorProfilePage;
