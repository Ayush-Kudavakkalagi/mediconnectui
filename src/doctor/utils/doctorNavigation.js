export const DOCTOR_SIDEBAR_GROUPS = [
  {
    id: 'workspace',
    label: 'WORKSPACE',
    items: [
      { label: 'Doctor Dashboard', icon: 'grid_view', to: '/DoctorDashboard', end: true },
      { label: 'My Appointments', icon: 'calendar_month', to: '/DoctorDashboard/appointments' },
      { label: 'My Patients', icon: 'groups', to: '/DoctorDashboard/patients' },
      { label: 'My Schedule', icon: 'schedule', to: '/DoctorDashboard/schedule' },
      { label: 'Availability & Shifts', icon: 'event_available', to: '/DoctorDashboard/availability' },
    ],
  },
  {
    id: 'clinical-work',
    label: 'CLINICAL WORK',
    items: [
      { label: 'Consultations', icon: 'stethoscope', to: '/DoctorDashboard/consultations' },
      { label: 'Medical Records', icon: 'folder_shared', to: '/DoctorDashboard/medical-records' },
      { label: 'Prescriptions', icon: 'prescriptions', to: '/DoctorDashboard/prescriptions' },
      { label: 'Lab Results', icon: 'biotech', to: '/DoctorDashboard/lab-results' },
      { label: 'Imaging & Reports', icon: 'radiology', to: '/DoctorDashboard/imaging' },
      { label: 'Referrals & Care Plans', icon: 'alt_route', to: '/DoctorDashboard/referrals' },
    ],
  },
  {
    id: 'smart-tools',
    label: 'SMART CLINICAL TOOLS',
    items: [
      { label: 'Clinical Assistant', icon: 'auto_awesome', to: '/DoctorDashboard/clinical-assistant' },
      { label: 'Clinical Notes', icon: 'edit_note', to: '/DoctorDashboard/clinical-notes' },
      { label: 'Follow-up Tracker', icon: 'radar', to: '/DoctorDashboard/follow-ups' },
      { label: 'Patient Health Timeline', icon: 'timeline', to: '/DoctorDashboard/health-timeline' },
      { label: 'Care Coordination', icon: 'hub', to: '/DoctorDashboard/care-coordination' },
    ],
  },
  {
    id: 'personal-professional',
    label: 'PERSONAL & PROFESSIONAL',
    items: [
      { label: 'Leave Management', icon: 'event_busy', to: '/DoctorDashboard/leave' },
      { label: 'Earnings & Payments', icon: 'payments', to: '/DoctorDashboard/earnings' },
      { label: 'Performance & Insights', icon: 'monitoring', to: '/DoctorDashboard/performance' },
      { label: 'Learning & Certifications', icon: 'workspace_premium', to: '/DoctorDashboard/learning' },
    ],
  },
  {
    id: 'account',
    label: 'ACCOUNT',
    items: [
      { label: 'My Profile', icon: 'person', to: '/DoctorDashboard/profile' },
      { label: 'Settings', icon: 'settings', to: '/DoctorDashboard/settings' },
      { label: 'Help & Support', icon: 'support_agent', to: '/DoctorDashboard/support' },
    ],
  },
];

export const DOCTOR_ALL_NAV_ITEMS = DOCTOR_SIDEBAR_GROUPS.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.label }))
);
