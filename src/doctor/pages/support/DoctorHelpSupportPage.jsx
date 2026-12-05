import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const DoctorHelpSupportPage = () => (
  <DoctorModulePlaceholder
    title="Help & Support"
    sectionGroup="ACCOUNT"
    subtitle="Browse physician portal guides, contact IT/clinical support, and report workflow issues."
    icon="support_agent"
    summary="Physician Help & Support Center for onboarding walkthroughs, EHR assistance, and hospital IT escalation."
    plannedCapabilities={[
      { icon: 'menu_book', title: 'Physician Quick Guides', description: 'Step-by-step guides for queue management, pre-visit briefs, and lab sign-offs.' },
      { icon: 'confirmation_number', title: 'Support Requests', description: 'Raise technical or clinical-data access tickets for hospital portal administrators.' },
      { icon: 'shield', title: 'Privacy & Clinical AI Policy', description: 'Documentation on data boundaries and physician-in-the-loop AI safety standards.' },
    ]}
  />
);

export default DoctorHelpSupportPage;
