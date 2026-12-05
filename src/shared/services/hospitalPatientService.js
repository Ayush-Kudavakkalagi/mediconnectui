import { downloadTextFile } from '../utils/formatters.js';
import { initialPatients } from './mockHospitalData.js';

const PATIENTS_STORAGE_KEY = 'mediconnect_hospital_patients_v2';

export const PATIENT_GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];

export const BLOOD_GROUPS = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
  'Unknown',
];

export const MARITAL_STATUSES = ['Single', 'Married', 'Divorced', 'Widowed', 'Other'];

export const DOCUMENT_CATEGORIES = [
  'Patient ID Proof',
  'Medical Reports',
  'Lab Reports',
  'Prescription Documents',
  'Insurance Documents',
  'Discharge Summaries',
  'Other Documents',
];

export const ALLOWED_DOC_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

export const MAX_DOC_BYTES = 5 * 1024 * 1024;

export const getTodayIso = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const calculateAgeFromDob = (dobStr = '') => {
  if (!dobStr) return '';
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return '';
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : '';
};

export const getAgeGroup = (age) => {
  const num = Number(age);
  if (Number.isNaN(num) || age === '' || age === null || age === undefined) return '';
  if (num < 18) return 'Child';
  if (num >= 60) return 'Senior Citizen';
  return 'Adult';
};

export const normalizePatientStatus = (rawStatus) => {
  const val = String(rawStatus || '').trim().toLowerCase();
  if (val === 'inactive') return 'Inactive';
  return 'Active';
};

export const normalizePatientRecord = (raw = {}) => {
  const nowIso = new Date().toISOString();
  const todayIso = getTodayIso();

  const existingPersonal = raw.personalInfo || {};
  const splitName = String(raw.name || '').trim().split(/\s+/).filter(Boolean);
  const firstName =
    existingPersonal.firstName ?? splitName[0] ?? 'Patient';
  const lastName =
    existingPersonal.lastName ??
    (splitName.length > 1 ? splitName.slice(1).join(' ') : '');
  const middleName = existingPersonal.middleName ?? '';

  const fullName = [firstName, middleName, lastName]
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .join(' ') || raw.name || 'Unnamed Patient';

  const dateOfBirth = existingPersonal.dateOfBirth || raw.dateOfBirth || '';
  const derivedAge =
    dateOfBirth
      ? calculateAgeFromDob(dateOfBirth)
      : raw.age !== undefined && raw.age !== ''
      ? Number(raw.age)
      : existingPersonal.age ?? '';

  const gender = existingPersonal.gender || raw.gender || 'Prefer not to say';
  const bloodGroup = existingPersonal.bloodGroup || raw.bloodGroup || 'Unknown';
  const phone = raw.contactInfo?.phone ?? raw.phone ?? '';
  const email = raw.contactInfo?.email ?? raw.email ?? '';
  const registrationDate = raw.registrationDate || todayIso;

  const medicalSource = raw.medicalInfo || {};
  const followUpRequired = Boolean(
    raw.followUpRequired ?? medicalSource.followUpRequired
  );
  const followUpDate = raw.followUpDate ?? medicalSource.followUpDate ?? '';
  const followUpNote = raw.followUpNote ?? medicalSource.followUpNote ?? '';

  return {
    ...raw,
    id: raw.id || raw.patientId || `PAT-${Date.now()}`,
    patientId: raw.patientId || raw.id || `PAT-${Date.now()}`,
    name: fullName,
    age: derivedAge,
    gender,
    bloodGroup,
    phone,
    email,
    ward: raw.ward || raw.contactInfo?.city || 'General OPD',
    status: normalizePatientStatus(raw.status),
    isDraft: Boolean(raw.isDraft),
    registrationDate,
    lastVisit: raw.lastVisit || registrationDate,
    followUpRequired,
    followUpDate,
    followUpNote,
    notes: raw.notes || '',
    personalInfo: {
      firstName,
      middleName,
      lastName,
      dateOfBirth,
      gender,
      bloodGroup,
      maritalStatus: existingPersonal.maritalStatus || '',
      nationality: existingPersonal.nationality || 'Indian',
      preferredLanguage: existingPersonal.preferredLanguage || '',
      profilePhoto: existingPersonal.profilePhoto || null,
    },
    contactInfo: {
      phone,
      alternatePhone: raw.contactInfo?.alternatePhone || '',
      email,
      address: raw.contactInfo?.address || '',
      city: raw.contactInfo?.city || '',
      state: raw.contactInfo?.state || '',
      pinCode: raw.contactInfo?.pinCode || '',
      country: raw.contactInfo?.country || 'India',
    },
    emergencyContact: {
      name: raw.emergencyContact?.name || '',
      relationship: raw.emergencyContact?.relationship || '',
      phone: raw.emergencyContact?.phone || '',
      alternatePhone: raw.emergencyContact?.alternatePhone || '',
    },
    medicalInfo: {
      allergies: Array.isArray(medicalSource.allergies)
        ? medicalSource.allergies
        : [],
      conditions: Array.isArray(medicalSource.conditions)
        ? medicalSource.conditions
        : [],
      medications: Array.isArray(medicalSource.medications)
        ? medicalSource.medications
        : [],
      previousSurgeries: Array.isArray(medicalSource.previousSurgeries)
        ? medicalSource.previousSurgeries
        : [],
      medicalHistory: medicalSource.medicalHistory || '',
      primaryDoctorId: medicalSource.primaryDoctorId || null,
      clinicalNotes: medicalSource.clinicalNotes || '',
      auditTrail: Array.isArray(medicalSource.auditTrail)
        ? medicalSource.auditTrail
        : [],
    },
    insuranceInfo: {
      provider: raw.insuranceInfo?.provider || '',
      policyNumber: raw.insuranceInfo?.policyNumber || '',
      policyHolder: raw.insuranceInfo?.policyHolder || '',
      expiryDate: raw.insuranceInfo?.expiryDate || '',
      documents: Array.isArray(raw.insuranceInfo?.documents)
        ? raw.insuranceInfo.documents
        : [],
    },
    documents: Array.isArray(raw.documents) ? raw.documents : [],
    auditHistory:
      Array.isArray(raw.auditHistory) && raw.auditHistory.length > 0
        ? raw.auditHistory
        : [
            {
              id: `PAT-AUD-${Date.now()}`,
              timestamp: raw.createdAt || nowIso,
              actor: 'Hospital Admin',
              action: 'Patient Registered',
              details: 'Record initialized.',
            },
          ],
    createdAt: raw.createdAt || nowIso,
    updatedAt: raw.updatedAt || raw.createdAt || nowIso,
  };
};

export const loadPersistedPatients = () => {
  try {
    const raw = localStorage.getItem(PATIENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizePatientRecord);
      }
    }
  } catch {
    // Fallback to initial seeded patients
  }
  const seeded = initialPatients.map(normalizePatientRecord);
  savePersistedPatients(seeded);
  return seeded;
};

export const savePersistedPatients = (list) => {
  try {
    localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors in dev environment
  }
};

export const generateNextPatientId = (existingPatients = []) => {
  const existingSet = new Set(
    existingPatients.map((p) => String(p.id || p.patientId || '').toUpperCase())
  );
  let maxNum = existingPatients.reduce((maxVal, p) => {
    const match = String(p.id || p.patientId || '').match(/(\d+)/);
    const parsed = match ? Number(match[1]) : 2000;
    return parsed > maxVal ? parsed : maxVal;
  }, 2000);

  let candidate = `PAT-${maxNum + 1}`;
  while (existingSet.has(candidate.toUpperCase())) {
    maxNum += 1;
    candidate = `PAT-${maxNum + 1}`;
  }
  return candidate;
};

export const isPatientNewThisMonth = (patient) => {
  const todayMonth = getTodayIso().slice(0, 7);
  return String(patient?.registrationDate || '').slice(0, 7) === todayMonth;
};

export const isPatientFollowUpRequired = (patient, appointments = []) => {
  if (!patient) return false;
  if (patient.followUpRequired) return true;
  const todayIso = getTodayIso();
  return appointments.some(
    (a) =>
      a.patientId === patient.id &&
      (a.appointmentDate || a.date) >= todayIso &&
      a.status !== 'Cancelled' &&
      a.status !== 'No Show' &&
      a.status !== 'Completed' &&
      String(a.appointmentType || a.type || '')
        .toLowerCase()
        .includes('follow-up')
  );
};

export const getPatientAppointmentMetrics = (patientId, appointments = []) => {
  const list = appointments
    .filter((a) => a.patientId === patientId)
    .sort((a, b) =>
      String(b.appointmentDate || b.date).localeCompare(
        String(a.appointmentDate || a.date)
      )
    );
  const todayIso = getTodayIso();
  const completed = list.filter((a) => a.status === 'Completed');
  const cancelled = list.filter(
    (a) => a.status === 'Cancelled' || a.status === 'No Show'
  );
  const upcoming = list
    .filter(
      (a) =>
        (a.appointmentDate || a.date) >= todayIso &&
        a.status !== 'Cancelled' &&
        a.status !== 'No Show' &&
        a.status !== 'Completed'
    )
    .sort((a, b) =>
      String(a.appointmentDate || a.date).localeCompare(
        String(b.appointmentDate || b.date)
      )
    );

  return {
    all: list,
    totalCount: list.length,
    completedCount: completed.length,
    cancelledCount: cancelled.length,
    nextAppointment: upcoming[0] || null,
    latestVisitDate:
      completed[0]?.appointmentDate || completed[0]?.date || null,
  };
};

export const computePatientStats = (patients = [], appointments = []) => {
  let newThisMonth = 0;
  let activeCount = 0;
  let followUpCount = 0;

  patients.forEach((p) => {
    if (isPatientNewThisMonth(p)) newThisMonth += 1;
    if (normalizePatientStatus(p.status) === 'Active') activeCount += 1;
    if (isPatientFollowUpRequired(p, appointments)) followUpCount += 1;
  });

  return {
    total: patients.length,
    newThisMonth,
    active: activeCount,
    followUp: followUpCount,
  };
};

export const getRegistrationDateBounds = (preset, customStart = '', customEnd = '') => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  const toIso = (d) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  if (preset === 'today') {
    const iso = toIso(today);
    return { start: iso, end: iso };
  }
  if (preset === 'this_week') {
    const day = today.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const start = new Date(today);
    start.setDate(today.getDate() + diff);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start: toIso(start), end: toIso(end) };
  }
  if (preset === 'this_month') {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return { start: toIso(start), end: toIso(end) };
  }
  if (preset === 'custom') {
    return { start: customStart || '', end: customEnd || '' };
  }
  return { start: '', end: '' };
};

export const validatePatientDocumentFile = (file) => {
  if (!file) return 'No file selected.';
  if (!ALLOWED_DOC_TYPES.has(file.type)) {
    return 'Unsupported file type. Upload PDF, PNG, JPG, or WEBP only.';
  }
  if (file.size > MAX_DOC_BYTES) {
    return 'File exceeds 5 MB limit.';
  }
  return '';
};

export const formatFileSizeLabel = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const buildPatientActivityTimeline = (patient, appointments = []) => {
  if (!patient) return [];
  const events = [];

  (patient.auditHistory || []).forEach((item) => {
    events.push({
      id: item.id,
      timestamp: item.timestamp,
      icon: item.action?.includes('Document')
        ? 'upload_file'
        : item.action?.includes('Deactivated')
        ? 'person_off'
        : item.action?.includes('Reactivated')
        ? 'how_to_reg'
        : item.action?.includes('Registered')
        ? 'person_add'
        : 'edit',
      tone: item.action?.includes('Deactivated')
        ? 'amber'
        : item.action?.includes('Document')
        ? 'purple'
        : 'blue',
      title: item.action || 'Profile Event',
      details: item.details || '',
      actor: item.actor || 'Hospital Admin',
    });
  });

  if (patient.followUpRequired && patient.followUpDate) {
    events.push({
      id: `FU-${patient.id}`,
      timestamp: `${patient.followUpDate}T09:00:00.000Z`,
      icon: 'event_upcoming',
      tone: 'amber',
      title: 'Follow-up Scheduled',
      details: patient.followUpNote || 'Follow-up care scheduled',
      actor: 'Care Team',
    });
  }

  appointments
    .filter((a) => a.patientId === patient.id)
    .forEach((appt) => {
      const icon =
        appt.status === 'Completed'
          ? 'check_circle'
          : appt.status === 'Cancelled'
          ? 'event_busy'
          : 'calendar_month';
      const tone =
        appt.status === 'Completed'
          ? 'green'
          : appt.status === 'Cancelled'
          ? 'amber'
          : 'blue';
      events.push({
        id: `APT-EV-${appt.id}`,
        timestamp: appt.updatedAt || appt.createdAt || `${appt.appointmentDate}T09:00:00.000Z`,
        icon,
        tone,
        title: `Appointment ${appt.status} (${appt.appointmentNumber || appt.id})`,
        details: `${appt.doctorName} · ${appt.department} · ${appt.appointmentDate} ${appt.startTime || appt.time}`,
        actor: 'Appointments Module',
      });
    });

  return events.sort((a, b) =>
    String(b.timestamp || '').localeCompare(String(a.timestamp || ''))
  );
};

export const exportPatientsToCsv = (
  patients = [],
  appointments = [],
  hospitalName = 'MediConnect'
) => {
  const escapeCsv = (val) => `"${String(val ?? '').replaceAll('"', '""')}"`;
  const headers = [
    'Patient ID',
    'Full Name',
    'Age',
    'Gender',
    'Blood Group',
    'Phone',
    'Email',
    'City',
    'Registration Date',
    'Last Visit',
    'Total Appointments',
    'Follow-up Required',
    'Status',
  ];

  const rows = patients.map((p) => {
    const metrics = getPatientAppointmentMetrics(p.id, appointments);
    return [
      p.id,
      p.name,
      p.age ?? '',
      p.gender,
      p.bloodGroup,
      p.phone,
      p.email,
      p.contactInfo?.city || '',
      p.registrationDate || '',
      metrics.latestVisitDate || p.lastVisit || '',
      metrics.totalCount,
      isPatientFollowUpRequired(p, appointments) ? 'Yes' : 'No',
      p.status,
    ]
      .map(escapeCsv)
      .join(',');
  });

  const safeSlug = String(hospitalName || 'hospital')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  downloadTextFile(
    `${safeSlug}-patients-${getTodayIso()}.csv`,
    [headers.join(','), ...rows].join('\n')
  );
};
