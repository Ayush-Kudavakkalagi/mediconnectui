import { initialInterviews } from './mockHospitalData.js';

const INTERVIEWS_STORAGE_KEY = 'mediconnect_hospital_interviews_v2';

export const INTERVIEW_TYPES = [
  'Online',
  'In-person',
  'Technical',
  'HR',
  'Final Interview',
];

export const INTERVIEW_STATUSES = [
  'Scheduled',
  'Rescheduled',
  'Cancelled',
  'Completed',
];

export const generateNextInterviewId = (existingInterviews = []) => {
  let maxNum = 5000;
  existingInterviews.forEach((item) => {
    const raw = String(item?.interviewId || item?.id || '');
    const match = raw.match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum && n < 900000) maxNum = n;
    }
  });
  return `INT-${maxNum + 1}`;
};

export const normalizeInterviewRecord = (raw = {}) => {
  const nowIso = new Date().toISOString();
  const id = raw.interviewId || raw.id || 'INT-5001';
  return {
    ...raw,
    id,
    interviewId: id,
    applicationId: raw.applicationId || '',
    applicantName: raw.applicantName || '',
    vacancyId: raw.vacancyId || '',
    vacancyTitle: raw.vacancyTitle || '',
    interviewType: INTERVIEW_TYPES.includes(raw.interviewType)
      ? raw.interviewType
      : 'Online',
    date: raw.date || '',
    startTime: raw.startTime || '10:00',
    endTime: raw.endTime || '10:45',
    locationOrLink: raw.locationOrLink || '',
    interviewerName: raw.interviewerName || '',
    interviewerEmail: raw.interviewerEmail || '',
    instructions: raw.instructions || '',
    status: INTERVIEW_STATUSES.includes(raw.status) ? raw.status : 'Scheduled',
    cancelReason: raw.cancelReason || '',
    notificationNote:
      raw.notificationNote ||
      'Frontend confirmation logged; external email/SMS notification service will send alerts once connected.',
    createdAt: raw.createdAt || nowIso,
    updatedAt: raw.updatedAt || nowIso,
  };
};

export const loadPersistedInterviews = () => {
  try {
    const raw = localStorage.getItem(INTERVIEWS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeInterviewRecord);
      }
    }
  } catch (err) {
    console.warn('Unable to load persisted interviews:', err);
  }
  return initialInterviews.map(normalizeInterviewRecord);
};

export const savePersistedInterviews = (interviews = []) => {
  try {
    localStorage.setItem(INTERVIEWS_STORAGE_KEY, JSON.stringify(interviews));
  } catch (err) {
    console.warn('Unable to save persisted interviews:', err);
  }
};

export const parseTime24ToMins = (timeStr = '') => {
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
};

export const format24ToDisplay = (timeStr = '') => {
  const mins = parseTime24ToMins(timeStr);
  if (mins < 0) return timeStr || '—';
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const mer = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${mer}`;
};

export const validateInterviewInput = (values = {}) => {
  const errors = {};
  const d = new Date();
  const todayIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;

  if (!values.interviewType) {
    errors.interviewType = 'Please choose an interview format.';
  }
  if (!values.date) {
    errors.date = 'Interview date is required.';
  } else if (values.date < todayIso) {
    errors.date = 'Interview date cannot be in the past.';
  }

  const startMins = parseTime24ToMins(values.startTime);
  const endMins = parseTime24ToMins(values.endTime);

  if (startMins < 0) {
    errors.startTime = 'Start time is required.';
  }
  if (endMins < 0) {
    errors.endTime = 'End time is required.';
  } else if (startMins >= 0 && endMins <= startMins) {
    errors.endTime = 'End time must be later than start time.';
  }

  if (!String(values.locationOrLink || '').trim()) {
    errors.locationOrLink =
      values.interviewType === 'Online'
        ? 'Meeting link is required for online interviews.'
        : 'Interview room or location is required.';
  }

  if (!String(values.interviewerName || '').trim()) {
    errors.interviewerName = 'Interviewer name is required.';
  }

  if (!String(values.interviewerEmail || '').trim()) {
    errors.interviewerEmail = 'Interviewer email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.interviewerEmail.trim())) {
    errors.interviewerEmail = 'Enter a valid email address.';
  }

  return errors;
};

export const createInterviewRecord = (values, existingInterviews = []) => {
  const nowIso = new Date().toISOString();
  const id = generateNextInterviewId(existingInterviews);
  return normalizeInterviewRecord({
    ...values,
    id,
    interviewId: id,
    status: 'Scheduled',
    createdAt: nowIso,
    updatedAt: nowIso,
  });
};

export const rescheduleInterviewRecord = (existing, updates) => {
  return normalizeInterviewRecord({
    ...existing,
    ...updates,
    status: 'Rescheduled',
    updatedAt: new Date().toISOString(),
  });
};

export const cancelInterviewRecord = (existing, reason = '') => {
  return normalizeInterviewRecord({
    ...existing,
    status: 'Cancelled',
    cancelReason: reason.trim() || 'Cancelled by Hospital Administration',
    updatedAt: new Date().toISOString(),
  });
};
