import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const DoctorSettingsPage = () => (
  <DoctorModulePlaceholder
    title="Settings"
    sectionGroup="ACCOUNT"
    subtitle="Configure clinical alert preferences, consultation defaults, and session security."
    icon="settings"
    summary="Physician workspace preferences keeping notifications, consultation duration defaults, and account security aligned."
    plannedCapabilities={[
      { icon: 'notifications', title: 'Clinical Alert Routing', description: 'Choose how stat lab alerts, waiting arrivals, and care handoffs notify you.' },
      { icon: 'security', title: 'Account & Session Controls', description: 'Review active physician portal session details and sign-in security.' },
      { icon: 'tune', title: 'Consultation Workflow Defaults', description: 'Configure prep brief visibility and default SOAP section expansion.' },
    ]}
  />
);

export default DoctorSettingsPage;
