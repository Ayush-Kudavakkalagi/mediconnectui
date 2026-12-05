import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const ReferralsCarePlansPage = () => (
  <DoctorModulePlaceholder
    title="Referrals & Care Plans"
    sectionGroup="CLINICAL WORK"
    subtitle="Coordinate specialist referrals, post-operative rehab goals, and shared care pathways."
    icon="alt_route"
    summary="Cross-specialty referral and longitudinal care plan management across hospital departments."
    plannedCapabilities={[
      { icon: 'send', title: 'Inter-Department Referrals', description: 'Refer patients seamlessly to Cardiology, Orthopedics, Neurology, or Physiotherapy units.' },
      { icon: 'checklist', title: 'Milestone Care Pathways', description: 'Define post-op mobility targets, titration goals, and checkpoint schedules.' },
      { icon: 'handshake', title: 'Shared Handoff Status', description: 'Track referral acceptance and consultant feedback cleanly.' },
    ]}
  />
);

export default ReferralsCarePlansPage;
