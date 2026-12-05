const INTEGRATIONS_STORAGE_KEY = 'mediconnect_integrations_meta_v1';

export const DEFAULT_INTEGRATIONS = [
  {
    id: 'int-email',
    name: 'Email Service (SMTP / Relay)',
    category: 'Email Service',
    icon: 'mail',
    description: 'Transactional appointment confirmations, password resets, and candidate interview alerts.',
    status: 'Not Configured',
    endpointHint: '',
    hasStoredSecret: false,
  },
  {
    id: 'int-sms',
    name: 'SMS Gateway (Twilio / MSG91)',
    category: 'SMS Gateway',
    icon: 'sms',
    description: 'Patient OPD reminders, OTP verification, and emergency physician shift dispatches.',
    status: 'Not Configured',
    endpointHint: '',
    hasStoredSecret: false,
  },
  {
    id: 'int-payment',
    name: 'Payment Gateway (Razorpay / Stripe)',
    category: 'Payment Gateway',
    icon: 'payments',
    description: 'Consultation fee checkout, hospital invoicing, and verified financial analytics ledger.',
    status: 'Not Configured',
    endpointHint: '',
    hasStoredSecret: false,
  },
  {
    id: 'int-calendar',
    name: 'Calendar Sync (Google / Outlook)',
    category: 'Calendar Integration',
    icon: 'calendar_month',
    description: 'Two-way consultation block sync with specialist doctors and interview panels.',
    status: 'Not Configured',
    endpointHint: '',
    hasStoredSecret: false,
  },
  {
    id: 'int-storage',
    name: 'Cloud Storage (S3 / GCS Vault)',
    category: 'Cloud Storage',
    icon: 'cloud_upload',
    description: 'Encrypted storage for patient medical records, doctor licenses, and candidate resumes.',
    status: 'Not Configured',
    endpointHint: '',
    hasStoredSecret: false,
  },
  {
    id: 'int-notify',
    name: 'Push & Webhook Notification Hub',
    category: 'Notification Service',
    icon: 'notifications_active',
    description: 'Real-time WebSocket / FCM alerts for front-desk check-ins and recruitment updates.',
    status: 'Not Configured',
    endpointHint: '',
    hasStoredSecret: false,
  },
];

export const loadPersistedIntegrations = () => {
  try {
    const raw = localStorage.getItem(INTEGRATIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Never restore raw secret strings in client state
        return parsed.map((item) => ({
          ...item,
          secretToken: undefined,
          apiKey: undefined,
        }));
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_INTEGRATIONS;
};

export const savePersistedIntegrations = (items = []) => {
  try {
    // Strip secrets before storing metadata locally; production saves secrets exclusively server-side
    const sanitized = items.map(({ id, name, category, icon, description, status, endpointHint, hasStoredSecret }) => ({
      id,
      name,
      category,
      icon,
      description,
      status,
      endpointHint,
      hasStoredSecret: Boolean(hasStoredSecret),
    }));
    localStorage.setItem(INTEGRATIONS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // ignore storage errors
  }
};

export const getBackupSystemMetadata = () => ({
  appVersion: 'v2.4.0 (Hospital Portal)',
  systemStatus: 'Frontend Active · Backend Sync Optional',
  lastBackupLabel: 'Not Configured',
  backupStatus: 'Requires Backend Backup Service',
  backupFrequency: 'Backend Schedule Pending',
  backupStorage: 'Unconfigured (Connect Cloud Storage Integration)',
  history: [],
});
