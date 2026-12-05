import { initialSupportTickets } from './mockHospitalData.js';

const TICKETS_STORAGE_KEY = 'mediconnect_support_tickets_v2';
const SUPPORT_CONTACT_STORAGE_KEY = 'mediconnect_support_contact_v1';
const SUPPORT_FEEDBACK_STORAGE_KEY = 'mediconnect_support_feedback_v1';

export const TICKET_CATEGORIES = [
  'Account & Login',
  'Appointments',
  'Patients',
  'Doctors',
  'Vacancies',
  'Reports',
  'Settings',
  'Technical Issues',
  'Other',
];

export const ISSUE_TYPES = [
  'Bug / Unexpected Error',
  'Feature Question / How-to',
  'Access & Permissions',
  'Data Sync / Export Issue',
  'Configuration Request',
];

export const TICKET_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const TICKET_STATUSES = [
  'Open',
  'In Progress',
  'Waiting for Response',
  'Resolved',
  'Closed',
];

export const SYSTEM_SERVICES_LIST = [
  { id: 'srv-portal', name: 'Hospital Portal', icon: 'dashboard' },
  { id: 'srv-auth', name: 'Authentication', icon: 'verified_user' },
  { id: 'srv-appts', name: 'Appointments', icon: 'calendar_month' },
  { id: 'srv-patients', name: 'Patient Records', icon: 'groups' },
  { id: 'srv-uploads', name: 'Document Uploads', icon: 'cloud_upload' },
  { id: 'srv-reports', name: 'Reports & Exports', icon: 'analytics' },
  { id: 'srv-notify', name: 'Notifications', icon: 'notifications' },
];

export const ALLOWED_TICKET_ATTACHMENT_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'application/pdf',
]);

export const MAX_TICKET_ATTACHMENT_BYTES = 5 * 1024 * 1024;

export const generateNextTicketId = (existingTickets = []) => {
  let maxNum = 0;
  existingTickets.forEach((t) => {
    const raw = String(t?.ticketId || t?.id || '');
    const m = raw.match(/(\d+)$/);
    if (m) {
      const n = Number(m[1]);
      if (n > maxNum && n < 900) maxNum = n;
    }
  });
  return `MC-TKT-${String(maxNum + 1).padStart(4, '0')}`;
};

export const normalizeTicketRecord = (raw = {}) => {
  const nowIso = new Date().toISOString();
  const createdDate = raw.createdDate || raw.date || nowIso.slice(0, 10);
  const ticketId = raw.ticketId || raw.id || `MC-TKT-0001`;
  const status = TICKET_STATUSES.includes(raw.status) ? raw.status : 'Open';
  const priority = TICKET_PRIORITIES.includes(raw.priority) ? raw.priority : 'Medium';

  const baseMessages =
    Array.isArray(raw.conversations) && raw.conversations.length > 0
      ? raw.conversations
      : [
          {
            id: `MSG-${ticketId}-1`,
            senderName: raw.contactName || 'Hospital Administrator',
            senderEmail: raw.contactEmail || '',
            senderRole: 'Administrator',
            timestamp: raw.createdAt || `${createdDate}T10:00:00.000Z`,
            body: raw.description || raw.message || 'Support request submitted.',
            attachments: raw.attachments || [],
          },
        ];

  return {
    ...raw,
    id: ticketId,
    ticketId,
    subject: raw.subject || 'Hospital Support Request',
    category: raw.category || 'Technical Issues',
    issueType: raw.issueType || 'Feature Question / How-to',
    priority,
    status,
    date: createdDate,
    createdDate,
    lastUpdated: raw.lastUpdated || createdDate,
    description: raw.description || raw.message || '',
    stepsToReproduce: raw.stepsToReproduce || '',
    expectedResult: raw.expectedResult || '',
    actualResult: raw.actualResult || '',
    contactName: raw.contactName || 'Hospital Admin',
    contactEmail: raw.contactEmail || '',
    contactPhone: raw.contactPhone || '',
    attachments: Array.isArray(raw.attachments) ? raw.attachments : [],
    conversations: baseMessages,
    backendSynced: Boolean(raw.backendSynced),
  };
};

export const loadPersistedTickets = () => {
  try {
    const raw = localStorage.getItem(TICKETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeTicketRecord);
      }
    }
  } catch (err) {
    console.warn('Unable to read persisted support tickets:', err);
  }

  return initialSupportTickets.map((t, idx) =>
    normalizeTicketRecord({
      ...t,
      ticketId: `MC-TKT-${String(idx + 1).padStart(4, '0')}`,
      priority: idx === 1 ? 'High' : 'Low',
      description: t.message,
    })
  );
};

export const savePersistedTickets = (tickets = []) => {
  try {
    localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(tickets));
  } catch (err) {
    console.warn('Unable to save support tickets:', err);
  }
};

export const validateTicketAttachment = (file) => {
  if (!file) return { valid: false, error: 'No file selected.' };
  if (!ALLOWED_TICKET_ATTACHMENT_TYPES.has(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type (${file.name}). Allowed: PNG, JPG, WEBP, or PDF.`,
    };
  }
  if (file.size > MAX_TICKET_ATTACHMENT_BYTES) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds the 5 MB attachment limit.`,
    };
  }
  return { valid: true, error: '' };
};

export const createSupportTicketRecord = (input, existingTickets = [], hospitalProfile = {}) => {
  const nowIso = new Date().toISOString();
  const todayIso = nowIso.slice(0, 10);
  const ticketId = generateNextTicketId(existingTickets);

  return normalizeTicketRecord({
    id: ticketId,
    ticketId,
    subject: input.subject.trim(),
    category: input.category || 'Technical Issues',
    issueType: input.issueType || 'Bug / Unexpected Error',
    priority: input.priority || 'Medium',
    status: 'Open',
    date: todayIso,
    createdDate: todayIso,
    lastUpdated: todayIso,
    createdAt: nowIso,
    description: input.description?.trim() || input.message?.trim() || '',
    stepsToReproduce: input.stepsToReproduce?.trim() || '',
    expectedResult: input.expectedResult?.trim() || '',
    actualResult: input.actualResult?.trim() || '',
    contactName: input.contactName?.trim() || hospitalProfile.adminName || 'Hospital Admin',
    contactEmail: input.contactEmail?.trim() || hospitalProfile.adminEmail || hospitalProfile.email || '',
    contactPhone: input.contactPhone?.trim() || hospitalProfile.adminNumber || hospitalProfile.number || '',
    attachments: input.attachments || [],
    backendSynced: false,
    conversations: [
      {
        id: `MSG-${Date.now()}`,
        senderName: input.contactName?.trim() || hospitalProfile.adminName || 'Hospital Admin',
        senderEmail: input.contactEmail?.trim() || hospitalProfile.email || '',
        senderRole: 'Administrator',
        timestamp: nowIso,
        body: input.description?.trim() || input.message?.trim() || '',
        attachments: input.attachments || [],
      },
    ],
  });
};

export const computeTicketStats = (tickets = []) => ({
  total: tickets.length,
  open: tickets.filter((t) => t.status === 'Open').length,
  inProgress: tickets.filter((t) => t.status === 'In Progress').length,
  resolved: tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length,
});

// Contact details are strictly Not Configured until set by administrator or backend config
export const loadSupportContactConfig = () => {
  try {
    const raw = localStorage.getItem(SUPPORT_CONTACT_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  return {
    supportEmail: '',
    supportPhone: '',
    supportWebsite: '',
    businessHours: '',
  };
};

export const saveSupportContactConfig = (config) => {
  try {
    localStorage.setItem(SUPPORT_CONTACT_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
  return config;
};

export const saveSupportFeedbackRecord = (feedback) => {
  const entry = {
    id: `FB-${Date.now()}`,
    rating: Number(feedback.rating) || 0,
    aspect: feedback.aspect || 'Ease of use',
    message: feedback.message.trim(),
    submittedAt: new Date().toISOString(),
    backendSynced: false,
  };
  try {
    const raw = localStorage.getItem(SUPPORT_FEEDBACK_STORAGE_KEY);
    const prev = raw ? JSON.parse(raw) : [];
    localStorage.setItem(SUPPORT_FEEDBACK_STORAGE_KEY, JSON.stringify([entry, ...prev]));
  } catch {
    // ignore
  }
  return entry;
};
