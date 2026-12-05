import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const MyPatientsPage = () => {
  const { doctorPatients } = useDoctor();

  return (
    <DoctorModulePlaceholder
      title="My Patients"
      sectionGroup="WORKSPACE"
      subtitle="Access longitudinal charts, allergy alerts, active medications, and visit history for your panel."
      icon="groups"
      summary="Physician panel directory reusing shared hospital patient records to ensure a single clinical source of truth."
      liveContextLabel={`Active patient panel linked: ${doctorPatients.length} patient chart(s).`}
      plannedCapabilities={[
        { icon: 'medical_information', title: 'Chart Overview & Allergies', description: 'Instant visibility into documented allergies, chronic conditions, and maintenance regimens.' },
        { icon: 'history', title: 'Unified Encounter Log', description: 'Track every prior OPD visit, procedure note, and diagnostic follow-up in one place.' },
        { icon: 'filter_alt', title: 'Risk & Follow-up Filter', description: 'Segment patients by follow-up urgency, blood group, age band, and primary complaint.' },
      ]}
    />
  );
};

export default MyPatientsPage;
