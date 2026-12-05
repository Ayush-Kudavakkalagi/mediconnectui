import { downloadTextFile, formatDate } from '../utils/formatters.js';
import { initialAppointments } from './mockHospitalData.js';
import { getDoctorDaySchedule } from './hospitalDoctorService.js';

const APPOINTMENTS_STORAGE_KEY = 'mediconnect_hospital_appointments_v2';

export const APPOINTMENT_STATUSES = [
  'Scheduled',
  'Confirmed',
  'Checked In',
  'In Consultation',
  'Completed',
  'Cancelled',
  'No Show',
];

export const APPOINTMENT_TYPES = [
  'General Consultation',
  'Follow-up',
  'Emergency Consultation',
  'Specialist Consultation',
  'Online Consultation',
];

export const CONSULTATION_MODES = ['In-Person', 'Online'];

export const APPOINTMENT_PRIORITIES = ['Normal', 'Urgent', 'Emergency'];

export const STATUS_FLOW_TRANSITIONS = {
  Scheduled: ['Confirmed', 'Checked In', 'Cancelled', 'No Show'],
  Confirmed: ['Checked In', 'Cancelled', 'No Show'],
  'Checked In': ['In Consultation', 'Cancelled'],
  'In Consultation': ['Completed'],
  Completed: [],
  Cancelled: [],
  'No Show': [],
};

export const PENDING_STATUSES = new Set([
  'Scheduled',
  'Confirmed',
  'Checked In',
  'In Consultation',
]);

export const INACTIVE_SLOT_STATUSES = new Set(['Cancelled', 'No Show']);

export const formatLocalIsoDate = (dateObj = new Date()) => {
  const date = new Date(dateObj);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseTimeToMinutes = (timeStr = '') => {
  const clean = String(timeStr).trim().toUpperCase();
  if (!clean) return 0;

  const amPmMatch = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (amPmMatch) {
    let hour = Number(amPmMatch[1]);
    const mins = Number(amPmMatch[2]);
    const meridian = amPmMatch[3];
    if (meridian === 'PM' && hour !== 12) hour += 12;
    if (meridian === 'AM' && hour === 12) hour = 0;
    return hour * 60 + mins;
  }

  const hhMmMatch = clean.match(/^(\d{1,2}):(\d{2})$/);
  if (hhMmMatch) {
    return Number(hhMmMatch[1]) * 60 + Number(hhMmMatch[2]);
  }
  return 0;
};

export const formatMinutesTo12Hour = (totalMinutes) => {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(clamped / 60);
  const mins = clamped % 60;
  const meridian = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${meridian}`;
};

export const normalizeAppointmentRecord = (raw) => {
  const appointmentDate = raw.appointmentDate || raw.date || formatLocalIsoDate();
  const startTime = raw.startTime || raw.time || '09:00 AM';
  const startMins = parseTimeToMinutes(startTime);
  const endTime = raw.endTime || formatMinutesTo12Hour(startMins + 30);
  const appointmentType = raw.appointmentType || raw.type || 'General Consultation';
  const notes = raw.additionalNotes ?? raw.notes ?? '';
  const nowIso = new Date().toISOString();

  return {
    ...raw,
    id: raw.id || raw.appointmentNumber || `APT-${Date.now()}`,
    appointmentNumber: raw.appointmentNumber || raw.id || `APT-${Date.now()}`,
    patientId: raw.patientId || '',
    patientName: raw.patientName || '',
    doctorId: raw.doctorId || '',
    doctorName: raw.doctorName || '',
    department: raw.department || 'General Medicine',
    appointmentDate,
    date: appointmentDate,
    startTime,
    endTime,
    time: startTime,
    appointmentType,
    type: appointmentType,
    consultationMode:
      raw.consultationMode ||
      (appointmentType === 'Online Consultation' ? 'Online' : 'In-Person'),
    priority: raw.priority || 'Normal',
    reasonForVisit: raw.reasonForVisit || notes || 'General outpatient consultation',
    additionalNotes: notes,
    notes,
    meetingLink: raw.meetingLink || '',
    status: raw.status || 'Scheduled',
    createdAt: raw.createdAt || nowIso,
    updatedAt: raw.updatedAt || raw.createdAt || nowIso,
    statusHistory:
      Array.isArray(raw.statusHistory) && raw.statusHistory.length > 0
        ? raw.statusHistory
        : [
            {
              status: raw.status || 'Scheduled',
              timestamp: raw.createdAt || nowIso,
              note: 'Appointment record created',
              by: 'Hospital Admin',
            },
          ],
  };
};

export const loadPersistedAppointments = () => {
  try {
    const raw = localStorage.getItem(APPOINTMENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeAppointmentRecord);
      }
    }
  } catch {
    // Fallback to initial seeded records if storage is corrupted
  }
  const seeded = initialAppointments.map(normalizeAppointmentRecord);
  savePersistedAppointments(seeded);
  return seeded;
};

export const savePersistedAppointments = (list) => {
  try {
    localStorage.setItem(APPOINTMENTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors in dev environment
  }
};

export const isValidStatusTransition = (currentStatus, nextStatus) => {
  if (!nextStatus || currentStatus === nextStatus) return true;
  const allowed = STATUS_FLOW_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
};

export const getValidNextStatuses = (currentStatus) =>
  STATUS_FLOW_TRANSITIONS[currentStatus] || [];

export const hasDoctorSlotConflict = ({
  doctorId,
  doctorName,
  appointmentDate,
  startTime,
  endTime,
  appointments = [],
  excludeAppointmentId = null,
}) => {
  if (!appointmentDate || !startTime || (!doctorId && !doctorName)) return null;

  const targetStart = parseTimeToMinutes(startTime);
  const targetEnd = endTime
    ? parseTimeToMinutes(endTime)
    : targetStart + 30;

  return (
    appointments.find((appt) => {
      if (excludeAppointmentId && appt.id === excludeAppointmentId) return false;
      if (INACTIVE_SLOT_STATUSES.has(appt.status)) return false;

      const sameDoctor =
        (doctorId && appt.doctorId && appt.doctorId === doctorId) ||
        (doctorName &&
          appt.doctorName &&
          appt.doctorName.toLowerCase() === doctorName.toLowerCase());
      if (!sameDoctor) return false;

      const apptDate = appt.appointmentDate || appt.date;
      if (apptDate !== appointmentDate) return false;

      const existingStart = parseTimeToMinutes(appt.startTime || appt.time);
      const existingEnd = appt.endTime
        ? parseTimeToMinutes(appt.endTime)
        : existingStart + 30;

      return targetStart < existingEnd && targetEnd > existingStart;
    }) || null
  );
};

export const getDoctorSlotAvailabilityReason = (doctor, dateStr) => {
  const daySched = getDoctorDaySchedule(doctor, dateStr);
  return daySched.bookable ? '' : daySched.reason || 'Doctor unavailable';
};

export const generateDoctorTimeSlots = ({
  doctor,
  dateStr,
  appointments = [],
  excludeAppointmentId = null,
}) => {
  if (!doctor || !dateStr) return [];
  const daySchedule = getDoctorDaySchedule(doctor, dateStr);
  if (!daySchedule.bookable) {
    return [];
  }

  const startMins = parseTimeToMinutes(daySchedule.startTime || '09:00');
  const endMins = parseTimeToMinutes(daySchedule.endTime || '17:00');
  const step = Number(daySchedule.slotMinutes) || 30;
  const breakStartMins = daySchedule.breakStart
    ? parseTimeToMinutes(daySchedule.breakStart)
    : -1;
  const breakEndMins = daySchedule.breakEnd
    ? parseTimeToMinutes(daySchedule.breakEnd)
    : -1;
  const maxSlots = Number(daySchedule.maxSlots) || 32;

  const slots = [];
  for (let mins = startMins; mins + step <= endMins; mins += step) {
    if (
      breakStartMins >= 0 &&
      breakEndMins > breakStartMins &&
      mins < breakEndMins &&
      mins + step > breakStartMins
    ) {
      continue;
    }

    if (slots.length >= maxSlots) break;

    const slotStart = formatMinutesTo12Hour(mins);
    const slotEnd = formatMinutesTo12Hour(mins + step);
    const conflict = hasDoctorSlotConflict({
      doctorId: doctor.id,
      doctorName: doctor.name,
      appointmentDate: dateStr,
      startTime: slotStart,
      endTime: slotEnd,
      appointments,
      excludeAppointmentId,
    });

    slots.push({
      startTime: slotStart,
      endTime: slotEnd,
      label: `${slotStart} – ${slotEnd}`,
      available: !conflict,
      conflictPatient: conflict?.patientName || '',
      conflictId: conflict?.appointmentNumber || conflict?.id || '',
    });
  }
  return slots;
};

export const generateNextAppointmentNumber = (existingAppointments = []) => {
  const maxNum = existingAppointments.reduce((maxVal, appt) => {
    const match = String(appt.appointmentNumber || appt.id || '').match(/(\d+)/);
    const parsed = match ? Number(match[1]) : 1000;
    return parsed > maxVal ? parsed : maxVal;
  }, 1000);
  return `APT-${maxNum + 1}`;
};

export const createAppointmentRecord = (payload, existingAppointments = [], actor = 'Hospital Admin') => {
  const nowIso = new Date().toISOString();
  const appointmentNumber = generateNextAppointmentNumber(existingAppointments);
  const initialStatus = payload.status === 'Confirmed' ? 'Confirmed' : 'Scheduled';
  const statusHistory = [
    {
      status: 'Scheduled',
      timestamp: nowIso,
      note: 'Appointment booked via Hospital Portal',
      by: actor,
    },
  ];
  if (initialStatus === 'Confirmed') {
    statusHistory.push({
      status: 'Confirmed',
      timestamp: nowIso,
      note: 'Confirmed immediately upon booking',
      by: actor,
    });
  }

  return normalizeAppointmentRecord({
    ...payload,
    id: appointmentNumber,
    appointmentNumber,
    status: initialStatus,
    createdAt: nowIso,
    updatedAt: nowIso,
    statusHistory,
  });
};

export const updateAppointmentRecord = (existing, updates, actor = 'Hospital Admin') => {
  const nowIso = new Date().toISOString();
  const nextHistory = [...(existing.statusHistory || [])];
  if (updates.status && updates.status !== existing.status) {
    nextHistory.push({
      status: updates.status,
      timestamp: nowIso,
      note: updates.historyNote || `Status updated to ${updates.status}`,
      by: actor,
    });
  } else {
    nextHistory.push({
      status: updates.status || existing.status,
      timestamp: nowIso,
      note: 'Appointment details edited',
      by: actor,
    });
  }

  return normalizeAppointmentRecord({
    ...existing,
    ...updates,
    updatedAt: nowIso,
    statusHistory: nextHistory,
  });
};

export const transitionAppointmentStatus = (
  existing,
  nextStatus,
  actor = 'Hospital Admin',
  note = ''
) => {
  if (!isValidStatusTransition(existing.status, nextStatus)) {
    throw new Error(`Invalid transition from ${existing.status} to ${nextStatus}`);
  }
  const nowIso = new Date().toISOString();
  const nextHistory = [
    ...(existing.statusHistory || []),
    {
      status: nextStatus,
      timestamp: nowIso,
      note: note || `Status changed to ${nextStatus}`,
      by: actor,
    },
  ];
  return normalizeAppointmentRecord({
    ...existing,
    status: nextStatus,
    updatedAt: nowIso,
    statusHistory: nextHistory,
  });
};

export const rescheduleAppointmentRecord = (
  existing,
  { appointmentDate, startTime, endTime, reason },
  actor = 'Hospital Admin'
) => {
  const nowIso = new Date().toISOString();
  const previousLabel = `${formatDate(existing.appointmentDate || existing.date)} · ${existing.startTime || existing.time}`;
  const nextLabel = `${formatDate(appointmentDate)} · ${startTime}`;
  const note = `Rescheduled from ${previousLabel} to ${nextLabel}${
    reason ? ` (${reason})` : ''
  }`;

  const nextStatus = existing.status === 'Cancelled' ? existing.status : existing.status;

  return normalizeAppointmentRecord({
    ...existing,
    appointmentDate,
    date: appointmentDate,
    startTime,
    endTime,
    time: startTime,
    status: nextStatus,
    updatedAt: nowIso,
    statusHistory: [
      ...(existing.statusHistory || []),
      {
        status: existing.status,
        timestamp: nowIso,
        note,
        by: actor,
      },
    ],
  });
};

export const getDatePresetBounds = (preset, customStart = '', customEnd = '') => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayIso = formatLocalIsoDate(today);

  if (preset === 'today') {
    return { start: todayIso, end: todayIso };
  }
  if (preset === 'tomorrow') {
    const tmrw = new Date(today);
    tmrw.setDate(today.getDate() + 1);
    const tmrwIso = formatLocalIsoDate(tmrw);
    return { start: tmrwIso, end: tmrwIso };
  }
  if (preset === 'this_week') {
    const dayOfWeek = today.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() + diffToMonday);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    return {
      start: formatLocalIsoDate(weekStart),
      end: formatLocalIsoDate(weekEnd),
    };
  }
  if (preset === 'this_month') {
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return {
      start: formatLocalIsoDate(monthStart),
      end: formatLocalIsoDate(monthEnd),
    };
  }
  if (preset === 'custom') {
    return { start: customStart || '', end: customEnd || '' };
  }
  return { start: '', end: '' };
};

export const computeAppointmentStats = (appointments = []) => {
  const todayIso = formatLocalIsoDate();
  const todayDate = new Date(`${todayIso}T12:00:00`);

  const current7Start = new Date(todayDate);
  current7Start.setDate(todayDate.getDate() - 6);
  const prev7Start = new Date(todayDate);
  prev7Start.setDate(todayDate.getDate() - 13);
  const prev7End = new Date(todayDate);
  prev7End.setDate(todayDate.getDate() - 7);

  const curStartIso = formatLocalIsoDate(current7Start);
  const prevStartIso = formatLocalIsoDate(prev7Start);
  const prevEndIso = formatLocalIsoDate(prev7End);

  let todayCount = 0;
  let completedCount = 0;
  let pendingCount = 0;
  let currentWindowCount = 0;
  let previousWindowCount = 0;

  appointments.forEach((appt) => {
    const d = appt.appointmentDate || appt.date;
    if (d === todayIso && !INACTIVE_SLOT_STATUSES.has(appt.status)) {
      todayCount += 1;
    }
    if (appt.status === 'Completed') {
      completedCount += 1;
    }
    if (PENDING_STATUSES.has(appt.status)) {
      pendingCount += 1;
    }
    if (d >= curStartIso && d <= todayIso) {
      currentWindowCount += 1;
    } else if (d >= prevStartIso && d <= prevEndIso) {
      previousWindowCount += 1;
    }
  });

  let periodTrend = '';
  if (previousWindowCount > 0) {
    const pct = Math.round(
      ((currentWindowCount - previousWindowCount) / previousWindowCount) * 100
    );
    periodTrend = `${pct >= 0 ? '+' : ''}${pct}% vs prior 7d`;
  }

  return {
    total: appointments.length,
    today: todayCount,
    completed: completedCount,
    pending: pendingCount,
    periodTrend,
  };
};

export const exportAppointmentsToCsv = (appointments = [], hospitalName = 'MediConnect') => {
  const escapeCsv = (val) => `"${String(val ?? '').replaceAll('"', '""')}"`;
  const headers = [
    'Appointment ID',
    'Patient ID',
    'Patient Name',
    'Doctor Name',
    'Department',
    'Date',
    'Start Time',
    'End Time',
    'Type',
    'Consultation Mode',
    'Priority',
    'Status',
    'Reason for Visit',
    'Notes',
  ];

  const rows = appointments.map((a) =>
    [
      a.appointmentNumber || a.id,
      a.patientId,
      a.patientName,
      a.doctorName,
      a.department,
      a.appointmentDate || a.date,
      a.startTime || a.time,
      a.endTime || '',
      a.appointmentType || a.type,
      a.consultationMode || 'In-Person',
      a.priority || 'Normal',
      a.status,
      a.reasonForVisit || '',
      a.additionalNotes || a.notes || '',
    ]
      .map(escapeCsv)
      .join(',')
  );

  const safeSlug = String(hospitalName || 'hospital')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  downloadTextFile(
    `${safeSlug}-appointments-${formatLocalIsoDate()}.csv`,
    [headers.join(','), ...rows].join('\n')
  );
};
