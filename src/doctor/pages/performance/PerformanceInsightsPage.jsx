import { useDoctor } from '../../hooks/useDoctor';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const PerformanceInsightsPage = () => {
  const { doctorAppointments, doctorLabs, doctorNotes } = useDoctor();
  const completed = doctorAppointments.filter((a) => a.status === 'Completed').length;

  return (
    <DoctorModulePlaceholder
      title="Performance & Insights"
      sectionGroup="PERSONAL & PROFESSIONAL"
      subtitle="Track consultation completion trends, documentation turnaround, and workload balance."
      icon="monitoring"
      summary="Doctor Workload Intelligence analytics calculated strictly from live portal consultations, lab reviews, and clinical note turnaround."
      liveContextLabel={`${completed} completed visit(s) · ${doctorLabs.filter((l) => l.reviewed).length} reviewed lab(s) · ${doctorNotes.filter((n) => n.status === 'Signed').length} signed note(s).`}
      plannedCapabilities={[
        { icon: 'speed', title: 'Workload & Utilization', description: 'Monitor daily clinic utilization rates and peak OPD hours without fabricated benchmarks.' },
        { icon: 'check_circle', title: 'Documentation SLA', description: 'Track timely completion of consultation notes and lab acknowledgements.' },
        { icon: 'insights', title: 'Follow-up Continuity Rate', description: 'Measure scheduled vs. completed follow-up adherence across your patient panel.' },
      ]}
    />
  );
};

export default PerformanceInsightsPage;
