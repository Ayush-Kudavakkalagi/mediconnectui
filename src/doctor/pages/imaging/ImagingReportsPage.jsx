import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const ImagingReportsPage = () => (
  <DoctorModulePlaceholder
    title="Imaging & Reports"
    sectionGroup="CLINICAL WORK"
    subtitle="Access echocardiography, ECG strips, X-ray, MRI, and radiology interpretive reports."
    icon="radiology"
    summary="Structured radiology and diagnostic imaging repository integrating study findings with patient follow-up workflows."
    plannedCapabilities={[
      { icon: 'monitor_heart', title: 'Cardiac & Diagnostic Studies', description: 'Inspect attached Holter summaries, stress echo reports, and ECG interpretations.' },
      { icon: 'description', title: 'Radiologist Sign-off', description: 'View impressions alongside ordering physician notes and urgency indicators.' },
      { icon: 'link', title: 'Encounter Linking', description: 'Attach imaging findings directly to follow-up visits and clinical handoffs.' },
    ]}
  />
);

export default ImagingReportsPage;
