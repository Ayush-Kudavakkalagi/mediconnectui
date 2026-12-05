import { isValidEmail, isValidPhone } from '../utils/validators.js';
import { getStoredHospital } from '../utils/auth.js';

const SETTINGS_STORAGE_KEY = 'mediconnect_hospital_settings_v3';

export const SETTINGS_CATEGORIES = [
  { id: 'general', label: 'General Settings', icon: 'tune', group: 'Workspace' },
  { id: 'hospital', label: 'Hospital Information', icon: 'apartment', group: 'Workspace' },
  { id: 'account', label: 'Account & Profile', icon: 'manage_accounts', group: 'Workspace' },
  { id: 'users', label: 'User Management', icon: 'group', group: 'Access Control' },
  { id: 'roles', label: 'Roles & Permissions', icon: 'admin_panel_settings', group: 'Access Control' },
  { id: 'notifications', label: 'Notifications', icon: 'notifications', group: 'Communication & Security' },
  { id: 'security', label: 'Security & Privacy', icon: 'shield_lock', group: 'Communication & Security' },
  { id: 'appointments', label: 'Appointment Settings', icon: 'calendar_month', group: 'Clinical Modules' },
  { id: 'patients', label: 'Patient Settings', icon: 'personal_injury', group: 'Clinical Modules' },
  { id: 'doctors', label: 'Doctor Settings', icon: 'stethoscope', group: 'Clinical Modules' },
  { id: 'vacancies', label: 'Vacancy Settings', icon: 'work', group: 'Clinical Modules' },
  { id: 'reports', label: 'Reports & Data', icon: 'analytics', group: 'System & Platform' },
  { id: 'appearance', label: 'Appearance', icon: 'palette', group: 'System & Platform' },
  { id: 'integrations', label: 'Integrations', icon: 'extension', group: 'System & Platform' },
  { id: 'backup', label: 'Backup & Maintenance', icon: 'backup', group: 'System & Platform' },
];

export const SETTINGS_SEARCH_INDEX = [
  { id: 's-disp', label: 'Hospital Display Name & Language', category: 'general', keywords: 'hospital name display language timezone currency' },
  { id: 's-tz', label: 'Time Zone & Date/Time Format', category: 'general', keywords: 'time zone date format 12h 24h week start' },
  { id: 's-reg', label: 'Regional Country, State & City', category: 'general', keywords: 'country state city postal code region' },
  { id: 's-hosp', label: 'Hospital Logo, Registration & Contact', category: 'hospital', keywords: 'hospital logo registration number website address phone email' },
  { id: 's-acc', label: 'Administrator Name, Photo & Email', category: 'account', keywords: 'admin profile photo name email phone job title' },
  { id: 's-pwd', label: 'Change Password & Strength Policy', category: 'account', keywords: 'password reset security change password' },
  { id: 's-usr', label: 'Portal Users & Staff Invitations', category: 'users', keywords: 'user management invite staff activate deactivate' },
  { id: 's-role', label: 'Roles & Permission Matrix', category: 'roles', keywords: 'roles permissions rbac access control admin doctor receptionist' },
  { id: 's-not', label: 'Appointment, Patient, Doctor & Recruitment Notifications', category: 'notifications', keywords: 'notifications alerts email sms in-app reminders' },
  { id: 's-sec', label: 'Two-Factor Auth, Timeout & Active Sessions', category: 'security', keywords: '2fa two factor session timeout security privacy audit logs' },
  { id: 's-apt', label: 'Appointment Duration, Booking Notice & Buffers', category: 'appointments', keywords: 'appointment duration buffer online booking cancellation working hours' },
  { id: 's-pat', label: 'Patient ID Prefix, Required Fields & Documents', category: 'patients', keywords: 'patient id prefix insurance emergency contact document upload' },
  { id: 's-doc', label: 'Doctor ID Prefix, Consultation Type & Leave Rules', category: 'doctors', keywords: 'doctor id consultation duration leave approval qualification' },
  { id: 's-vac', label: 'Vacancy ID Prefix, Application Window & Resume Size', category: 'vacancies', keywords: 'vacancy id application period resume format employment type' },
  { id: 's-rep', label: 'Default Report Range, Export Format & Retention', category: 'reports', keywords: 'report date range export pdf csv excel data retention' },
  { id: 's-app', label: 'Glassmorphism Theme, Density & Animations', category: 'appearance', keywords: 'appearance theme light dark compact comfortable density animations sidebar' },
  { id: 's-int', label: 'Email, SMS, Payment, Calendar & Cloud Integrations', category: 'integrations', keywords: 'integrations email sms stripe razorpay calendar cloud storage' },
  { id: 's-bak', label: 'Backup Status, Version & System Diagnostics', category: 'backup', keywords: 'backup restore maintenance cache version diagnostics' },
];

export const LANGUAGES = ['English (India)', 'English (US)', 'Hindi', 'Marathi', 'Kannada', 'Tamil'];
export const TIMEZONES = [
  'Asia/Kolkata (IST, UTC+05:30)',
  'UTC (Coordinated Universal Time)',
  'Asia/Dubai (GST, UTC+04:00)',
  'Europe/London (GMT/BST)',
  'America/New_York (EST/EDT)',
];
export const DATE_FORMATS = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD', 'DD MMM YYYY'];
export const CURRENCIES = ['INR (₹)', 'USD ($)', 'EUR (€)', 'GBP (£)', 'AED (د.إ)'];
export const WEEK_DAYS = ['Monday', 'Sunday', 'Saturday'];
export const LANDING_PAGES = [
  { value: '/HospDashboard', label: 'Hospital Dashboard' },
  { value: '/HospDashboard/appointments', label: 'Appointments Desk' },
  { value: '/HospDashboard/patients', label: 'Patients Directory' },
  { value: '/HospDashboard/doctors', label: 'Doctors Roster' },
  { value: '/HospDashboard/reports', label: 'Reports & Analytics' },
];

export const createDefaultSettings = (hospitalProfile = {}) => ({
  // Backward-compatible top-level shortcuts used across existing modules
  emailAlerts: true,
  smsAlerts: false,
  vacancyAlerts: true,
  twoFactorAuth: false,
  autoApproveVerified: false,
  sessionTimeout: '30',
  defaultShiftHours: '8 Hours',
  workingDays: 'Mon – Sat',

  general: {
    displayName: hospitalProfile?.name || 'MediConnect Partner Hospital',
    language: 'English (India)',
    timezone: 'Asia/Kolkata (IST, UTC+05:30)',
    dateFormat: 'DD MMM YYYY',
    timeFormat: '12-hour',
    currency: 'INR (₹)',
    weekStartDay: 'Monday',
    country: hospitalProfile?.country || 'India',
    state: hospitalProfile?.state || 'Karnataka',
    city: hospitalProfile?.city || 'Bengaluru',
    postalCode: hospitalProfile?.pinCode || '560038',
    defaultLandingPage: '/HospDashboard',
    defaultPageSize: '6',
    defaultDashboardRange: '30d',
    maintenanceMode: false,
  },

  account: {
    photo: '',
    fullName: hospitalProfile?.adminName || 'Hospital Administrator',
    email: hospitalProfile?.adminEmail || hospitalProfile?.email || 'admin@hospital.com',
    phone: hospitalProfile?.adminNumber || hospitalProfile?.number || '+91 98765 43210',
    jobTitle: 'Hospital Portal Administrator',
    department: 'Hospital Administration',
    accountId: hospitalProfile?.id || 'ADM-MC-101',
    createdDate: '2026-01-15',
  },

  notifications: {
    channels: {
      inApp: true,
      email: false, // Honest default until SMTP/backend mail relay configured
      sms: false,
    },
    appointments: {
      newAppointment: true,
      confirmation: true,
      cancellation: true,
      rescheduled: true,
      reminder: true,
    },
    patients: {
      newRegistration: true,
      followUpReminder: true,
      importantUpdates: true,
    },
    doctors: {
      availabilityChange: true,
      leaveRequests: true,
      scheduleUpdates: true,
    },
    recruitment: {
      newApplications: true,
      candidateShortlisted: true,
      interviewScheduled: true,
      closingReminder: true,
    },
    system: {
      securityAlerts: true,
      loginAlerts: true,
      systemUpdates: true,
      backupNotifications: false,
    },
  },

  security: {
    twoFactorEnabled: false,
    loginAlerts: true,
    sessionTimeout: '30',
    dataAccessRestricted: true,
    patientExportAuthorizedOnly: true,
    documentAccessRestricted: true,
    auditLogVisible: true,
  },

  appointments: {
    defaultDuration: '30',
    minBookingNoticeHours: '2',
    maxAdvanceBookingDays: '60',
    bufferTimeMinutes: '5',
    allowOnlineBooking: true,
    allowCancellation: true,
    cancellationDeadlineHours: '4',
    enableReminders: true,
    workingDays: 'Mon – Sat',
    workingHoursStart: '09:00',
    workingHoursEnd: '18:00',
    slotDuration: '30',
    breakWindow: '13:00 – 14:00',
  },

  patients: {
    idPrefix: 'PAT-',
    idFormat: 'PAT-NNNN',
    defaultStatus: 'Active',
    requiredFields: ['Full Name', 'Phone Number', 'Gender', 'Registration Date'],
    enableEmergencyContact: true,
    enableInsuranceInfo: true,
    allowedDocumentFormats: ['PDF', 'PNG', 'JPG', 'WEBP'],
    maxDocumentSizeMb: '5',
  },

  doctors: {
    idPrefix: 'MC-DOC-',
    idFormat: 'MC-DOC-NNN',
    defaultConsultationDuration: '30',
    defaultConsultationType: 'Both',
    defaultWorkingDays: 'Mon – Sat · 09:00 AM – 05:00 PM',
    requiredDocuments: ['Medical Degree Certificate', 'Medical Registration Certificate'],
    requiredQualification: 'MBBS / MD / MS or Recognized Medical Degree',
    requireLeaveApproval: true,
  },

  vacancies: {
    idPrefix: 'MC-VAC-',
    defaultApplicationDays: '21',
    defaultEmploymentType: 'Full-time',
    defaultVacancyStatus: 'Draft',
    allowedResumeFormats: ['PDF', 'DOCX'],
    maxResumeSizeMb: '5',
    notifyOnApplication: true,
    defaultInterviewDuration: '45',
  },

  reportsData: {
    defaultDateRange: '30d',
    defaultExportFormat: 'pdf',
    includeHospitalLogo: true,
    includeGeneratedDate: true,
    includeReportSummary: true,
    dataRetentionDays: '365',
    auditLoggingEnabled: true,
    backupPolicyNote: 'Automated server backups require backend storage API integration.',
  },

  appearance: {
    themeName: 'MediConnect Healthcare Blue & White Glassmorphism',
    colorMode: 'Light',
    density: 'Comfortable',
    sidebarDefault: 'Expanded',
    animationsEnabled: true,
  },
});

export const normalizeSettingsState = (raw = {}, hospitalProfile = {}) => {
  const defaults = createDefaultSettings(hospitalProfile);
  return {
    ...defaults,
    ...raw,
    general: { ...defaults.general, ...(raw.general || {}) },
    account: { ...defaults.account, ...(raw.account || {}) },
    notifications: {
      channels: { ...defaults.notifications.channels, ...(raw.notifications?.channels || {}) },
      appointments: { ...defaults.notifications.appointments, ...(raw.notifications?.appointments || {}) },
      patients: { ...defaults.notifications.patients, ...(raw.notifications?.patients || {}) },
      doctors: { ...defaults.notifications.doctors, ...(raw.notifications?.doctors || {}) },
      recruitment: { ...defaults.notifications.recruitment, ...(raw.notifications?.recruitment || {}) },
      system: { ...defaults.notifications.system, ...(raw.notifications?.system || {}) },
    },
    security: { ...defaults.security, ...(raw.security || {}) },
    appointments: { ...defaults.appointments, ...(raw.appointments || {}) },
    patients: { ...defaults.patients, ...(raw.patients || {}) },
    doctors: { ...defaults.doctors, ...(raw.doctors || {}) },
    vacancies: { ...defaults.vacancies, ...(raw.vacancies || {}) },
    reportsData: { ...defaults.reportsData, ...(raw.reportsData || {}) },
    appearance: { ...defaults.appearance, ...(raw.appearance || {}) },
  };
};

export const loadPersistedSettings = (hospitalProfile = {}) => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      return normalizeSettingsState(JSON.parse(raw), hospitalProfile);
    }
  } catch (err) {
    console.warn('Unable to read persisted settings:', err);
  }
  return createDefaultSettings(hospitalProfile);
};

export const savePersistedSettings = async (settingsData) => {
  // Structured cleanly for future backend PATCH /hospital/settings integration
  await new Promise((resolve) => setTimeout(resolve, 220));
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settingsData));
  return settingsData;
};

export const applyAppearancePreferences = (appearance = {}) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.hpDensity = appearance.density === 'Compact' ? 'compact' : 'comfortable';
  root.dataset.hpAnimations = appearance.animationsEnabled === false ? 'reduced' : 'normal';
};

export const validateSettingsBundle = (draftSettings, draftHospitalProfile) => {
  const errors = {};

  if (!draftSettings.general?.displayName?.trim()) {
    errors['general.displayName'] = 'Hospital display name is required.';
  }

  if (draftHospitalProfile) {
    if (!draftHospitalProfile.name?.trim()) {
      errors['hospital.name'] = 'Hospital name is required.';
    }
    if (!isValidEmail(draftHospitalProfile.email)) {
      errors['hospital.email'] = 'Enter a valid official hospital email.';
    }
    if (!isValidPhone(draftHospitalProfile.number)) {
      errors['hospital.number'] = 'Enter a valid hospital phone number.';
    }
  }

  if (!draftSettings.account?.fullName?.trim()) {
    errors['account.fullName'] = 'Administrator full name is required.';
  }
  if (!isValidEmail(draftSettings.account?.email)) {
    errors['account.email'] = 'Valid administrator email is required.';
  }
  if (!isValidPhone(draftSettings.account?.phone)) {
    errors['account.phone'] = 'Valid phone number is required.';
  }

  const maxDocSize = Number(draftSettings.patients?.maxDocumentSizeMb);
  if (!maxDocSize || maxDocSize < 1 || maxDocSize > 25) {
    errors['patients.maxDocumentSizeMb'] = 'Document size limit must be between 1 MB and 25 MB.';
  }

  const maxResumeSize = Number(draftSettings.vacancies?.maxResumeSizeMb);
  if (!maxResumeSize || maxResumeSize < 1 || maxResumeSize > 25) {
    errors['vacancies.maxResumeSizeMb'] = 'Resume limit must be between 1 MB and 25 MB.';
  }

  return errors;
};

export const detectActiveSessionInfo = () => {
  const hosp = getStoredHospital() || {};
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  let browser = 'Web Browser';
  if (ua.includes('Edg/')) browser = 'Microsoft Edge';
  else if (ua.includes('Chrome/')) browser = 'Google Chrome';
  else if (ua.includes('Firefox/')) browser = 'Mozilla Firefox';
  else if (ua.includes('Safari/')) browser = 'Apple Safari';

  let device = 'Desktop Computer';
  if (/Mobile|Android|iPhone/i.test(ua)) device = 'Mobile Device';
  else if (/iPad|Tablet/i.test(ua)) device = 'Tablet Device';

  return {
    id: 'CURRENT-SESSION',
    device,
    browser,
    location: hosp.city ? `${hosp.city} (Profile Context · Verified Geo Requires Backend)` : 'Backend Geo-IP Pending',
    lastActive: 'Active Now',
    status: 'Current Session',
    isCurrent: true,
  };
};
