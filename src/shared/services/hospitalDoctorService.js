import { downloadTextFile } from '../utils/formatters.js';
import { initialDoctors } from './mockHospitalData.js';

const DOCTORS_STORAGE_KEY = 'mediconnect_hospital_doctors_v2';
const VIEW_PREF_STORAGE_KEY = 'mediconnect_doctors_view_pref';

export const WEEKDAY_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DISPLAY_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const WEEKDAY_FULL_LABELS = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
};

export const EXTRA_DEPARTMENTS = ['ENT', 'Ophthalmology', 'Psychiatry'];

export const EMPLOYMENT_TYPES = [
  'Full-Time',
  'Part-Time',
  'Visiting Consultant',
  'Contract',
];

export const EMPLOYMENT_STATUSES = ['Active', 'On Leave', 'Inactive'];

export const CONSULTATION_TYPES = ['In-Person', 'Online', 'Both'];

export const LEAVE_TYPES = [
  'Casual Leave',
  'Sick Leave',
  'Personal Leave',
  'Other',
];

export const LEAVE_APPROVAL_STATUSES = ['Approved', 'Pending', 'Rejected'];

export const DOCTOR_DOCUMENT_CATEGORIES = [
  'Medical Degree Certificate',
  'Medical Registration Certificate',
  'Professional Certifications',
  'Experience Certificates',
  'Identity Documents',
  'Other Documents',
];

export const DOC_VERIFICATION_STATUSES = ['Pending', 'Verified', 'Rejected'];

export const EXPERIENCE_RANGES = [
  { value: '0-2', label: '0–2 years' },
  { value: '3-5', label: '3–5 years' },
  { value: '6-10', label: '6–10 years' },
  { value: '11-15', label: '11–15 years' },
  { value: '15+', label: '15+ years' },
];

export const getTodayIsoDate = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const parseTimeToMins = (timeStr = '') => {
  const clean = String(timeStr).trim().toUpperCase();
  if (!clean) return 0;

  const amPm = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (amPm) {
    let h = Number(amPm[1]);
    const m = Number(amPm[2]);
    if (amPm[3] === 'PM' && h !== 12) h += 12;
    if (amPm[3] === 'AM' && h === 12) h = 0;
    return h * 60 + m;
  }

  const hhMm = clean.match(/^(\d{1,2}):(\d{2})$/);
  if (hhMm) {
    return Number(hhMm[1]) * 60 + Number(hhMm[2]);
  }
  return 0;
};

export const formatMinsTo12H = (mins) => {
  const clamped = ((mins % 1440) + 1440) % 1440;
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const mer = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${mer}`;
};

export const createDefaultWeeklyAvailability = (
  startHour = '09:00',
  endHour = '17:00',
  slotMinutes = 30
) => {
  const totalSpan = Math.max(60, parseTimeToMins(endHour) - parseTimeToMins(startHour));
  const defaultMax = Math.max(4, Math.floor((totalSpan - 60) / (Number(slotMinutes) || 30)));
  return {
    Mon: { enabled: true, startTime: startHour, endTime: endHour, breakStart: '13:00', breakEnd: '14:00', maxSlots: defaultMax },
    Tue: { enabled: true, startTime: startHour, endTime: endHour, breakStart: '13:00', breakEnd: '14:00', maxSlots: defaultMax },
    Wed: { enabled: true, startTime: startHour, endTime: endHour, breakStart: '13:00', breakEnd: '14:00', maxSlots: defaultMax },
    Thu: { enabled: true, startTime: startHour, endTime: endHour, breakStart: '13:00', breakEnd: '14:00', maxSlots: defaultMax },
    Fri: { enabled: true, startTime: startHour, endTime: endHour, breakStart: '13:00', breakEnd: '14:00', maxSlots: defaultMax },
    Sat: { enabled: true, startTime: startHour, endTime: '13:00', breakStart: '', breakEnd: '', maxSlots: 8 },
    Sun: { enabled: false, startTime: '09:00', endTime: '13:00', breakStart: '', breakEnd: '', maxSlots: 0 },
  };
};

export const summarizeWeeklySchedule = (weeklyAvailability = {}) => {
  const activeDays = DISPLAY_WEEKDAYS.filter((d) => weeklyAvailability[d]?.enabled);
  if (activeDays.length === 0) return 'No active clinic days';
  const first = weeklyAvailability[activeDays[0]];
  const dayLabel =
    activeDays.length === 6 && !weeklyAvailability.Sun?.enabled
      ? 'Mon – Sat'
      : activeDays.length === 5 && !weeklyAvailability.Sat?.enabled && !weeklyAvailability.Sun?.enabled
      ? 'Mon – Fri'
      : activeDays.join(', ');
  return `${dayLabel} · ${formatMinsTo12H(parseTimeToMins(first.startTime))} – ${formatMinsTo12H(parseTimeToMins(first.endTime))}`;
};

export const normalizeDoctorStatus = (rawStatus, activeFlag) => {
  const val = String(rawStatus || '').trim().toLowerCase();
  if (val === 'inactive' || activeFlag === false) return 'Inactive';
  if (val === 'on leave' || val === 'on_leave') return 'On Leave';
  return 'Active';
};

export const normalizeDoctorRecord = (raw = {}) => {
  const nowIso = new Date().toISOString();
  const todayIso = getTodayIsoDate();

  const existingPersonal = raw.personalInfo || {};
  const cleanedName = String(raw.name || '').replace(/^Dr\.\s*/i, '').trim();
  const nameParts = cleanedName.split(/\s+/).filter(Boolean);
  const firstName = existingPersonal.firstName ?? nameParts[0] ?? 'Doctor';
  const lastName =
    existingPersonal.lastName ??
    (nameParts.length > 1 ? nameParts.slice(1).join(' ') : '');
  const middleName = existingPersonal.middleName ?? '';

  const title = raw.professionalInfo?.title || existingPersonal.title || 'Dr.';
  const assembledName = [firstName, middleName, lastName]
    .map((s) => String(s || '').trim())
    .filter(Boolean)
    .join(' ');
  const displayName =
    raw.name ||
    `${title ? `${title.replace(/\.$/, '')}. ` : 'Dr. '}${assembledName || 'Physician'}`;

  const department =
    raw.department ||
    raw.professionalInfo?.departmentId ||
    raw.specialization ||
    'General Medicine';
  const specialization =
    raw.professionalInfo?.specialization || raw.specialization || department;

  const parsedYearsMatch = String(raw.experience || '').match(/(\d+)/);
  const experienceYears =
    raw.professionalInfo?.experienceYears !== undefined
      ? Number(raw.professionalInfo.experienceYears) || 0
      : parsedYearsMatch
      ? Number(parsedYearsMatch[1])
      : 0;

  const employmentStatus = normalizeDoctorStatus(
    raw.employmentInfo?.status ||
      (raw.availability === 'On Leave' ? 'On Leave' : raw.status),
    raw.active
  );

  const isActive = employmentStatus !== 'Inactive' && !raw.isDraft;

  const baseStart = raw.schedule?.startHour || '09:00';
  const baseEnd = raw.schedule?.endHour || '17:00';
  const duration = Number(
    raw.consultationInfo?.consultationDuration || raw.schedule?.slotMinutes || 30
  );

  const weeklyAvailability = raw.schedule?.weeklyAvailability
    ? {
        ...createDefaultWeeklyAvailability(baseStart, baseEnd, duration),
        ...raw.schedule.weeklyAvailability,
      }
    : createDefaultWeeklyAvailability(baseStart, baseEnd, duration);

  const qualificationsList = Array.isArray(raw.professionalInfo?.qualifications)
    ? raw.professionalInfo.qualifications
    : raw.qualification
    ? String(raw.qualification)
        .split(',')
        .map((q) => q.trim())
        .filter(Boolean)
    : [];

  const consultationFee = Number(
    raw.employmentInfo?.consultationFee ?? raw.consultationFee ?? 800
  );

  const avatar = existingPersonal.profilePhoto || raw.avatar || '';

  return {
    ...raw,
    id: raw.id || `DOC-${Date.now()}`,
    doctorId: raw.doctorId || `MC-${raw.id || 'DOC-0001'}`,
    name: displayName,
    department,
    specialization,
    qualification:
      raw.qualification || qualificationsList.join(', ') || 'Medical Qualifications',
    experience:
      raw.experience || `${experienceYears} ${experienceYears === 1 ? 'Year' : 'Years'}`,
    experienceYears,
    phone: existingPersonal.phone ?? raw.phone ?? '',
    email: existingPersonal.email ?? raw.email ?? '',
    avatar,
    active: isActive,
    isDraft: Boolean(raw.isDraft),
    availability:
      employmentStatus === 'Inactive'
        ? 'Inactive'
        : employmentStatus === 'On Leave'
        ? 'On Leave'
        : raw.availability || 'Available',
    personalInfo: {
      firstName,
      middleName,
      lastName,
      profilePhoto: avatar || null,
      title,
      gender: existingPersonal.gender || 'Prefer not to say',
      dateOfBirth: existingPersonal.dateOfBirth || '',
      phone: existingPersonal.phone ?? raw.phone ?? '',
      email: existingPersonal.email ?? raw.email ?? '',
    },
    professionalInfo: {
      title,
      departmentId: department,
      specialization,
      additionalSpecializations: Array.isArray(
        raw.professionalInfo?.additionalSpecializations
      )
        ? raw.professionalInfo.additionalSpecializations
        : [],
      qualifications: qualificationsList,
      medicalDegree: raw.professionalInfo?.medicalDegree || qualificationsList[0] || '',
      university: raw.professionalInfo?.university || '',
      graduationYear: raw.professionalInfo?.graduationYear || '',
      registrationNumber: raw.professionalInfo?.registrationNumber || '',
      licensingAuthority: raw.professionalInfo?.licensingAuthority || '',
      experienceYears,
      previousExperience: Array.isArray(raw.professionalInfo?.previousExperience)
        ? raw.professionalInfo.previousExperience
        : raw.professionalInfo?.previousExperience
        ? [raw.professionalInfo.previousExperience]
        : [],
      biography: raw.professionalInfo?.biography || '',
      languages: Array.isArray(raw.professionalInfo?.languages)
        ? raw.professionalInfo.languages
        : ['English'],
      expertise: Array.isArray(raw.professionalInfo?.expertise)
        ? raw.professionalInfo.expertise
        : [],
    },
    employmentInfo: {
      employmentType: raw.employmentInfo?.employmentType || 'Full-Time',
      joiningDate: raw.employmentInfo?.joiningDate || todayIso,
      designation: raw.employmentInfo?.designation || `Consultant · ${department}`,
      departmentAssignment: raw.employmentInfo?.departmentAssignment || department,
      status: employmentStatus,
      consultationFee,
      reportingManager: raw.employmentInfo?.reportingManager || 'Medical Director',
    },
    consultationInfo: {
      consultationType: raw.consultationInfo?.consultationType || 'Both',
      consultationFee,
      followUpFee: Number(
        raw.consultationInfo?.followUpFee ?? Math.round(consultationFee * 0.6)
      ),
      consultationDuration: duration,
    },
    schedule: {
      weeklyAvailability,
      blockedDates: Array.isArray(raw.schedule?.blockedDates)
        ? raw.schedule.blockedDates
        : [],
      specialHours: Array.isArray(raw.schedule?.specialHours)
        ? raw.schedule.specialHours
        : [],
      leavePeriods: Array.isArray(raw.schedule?.leavePeriods)
        ? raw.schedule.leavePeriods
        : [],
      startHour: baseStart,
      endHour: baseEnd,
      slotMinutes: duration,
      workingDays:
        employmentStatus === 'On Leave'
          ? 'On Approved Leave'
          : summarizeWeeklySchedule(weeklyAvailability),
    },
    documents: Array.isArray(raw.documents) ? raw.documents : [],
    notes: raw.notes || '',
    createdAt: raw.createdAt || nowIso,
    updatedAt: raw.updatedAt || raw.createdAt || nowIso,
  };
};

export const loadPersistedDoctors = () => {
  try {
    const raw = localStorage.getItem(DOCTORS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeDoctorRecord);
      }
    }
  } catch {
    // Fallback to initialDoctors
  }
  const seeded = initialDoctors.map(normalizeDoctorRecord);
  savePersistedDoctors(seeded);
  return seeded;
};

export const savePersistedDoctors = (list) => {
  try {
    localStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota issues in dev
  }
};

export const loadDoctorViewPreference = () => {
  try {
    const saved = localStorage.getItem(VIEW_PREF_STORAGE_KEY);
    return saved === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
};

export const saveDoctorViewPreference = (mode) => {
  try {
    localStorage.setItem(VIEW_PREF_STORAGE_KEY, mode);
  } catch {
    // Ignore
  }
};

export const generateNextDoctorIds = (existingDoctors = []) => {
  const existingIds = new Set(
    existingDoctors.map((d) => String(d.id || '').toUpperCase())
  );
  const existingCodes = new Set(
    existingDoctors.map((d) => String(d.doctorId || '').toUpperCase())
  );

  let maxNum = existingDoctors.reduce((acc, doc) => {
    const m = String(doc.id || '').match(/(\d+)/);
    const n = m ? Number(m[1]) : 300;
    return n > acc ? n : acc;
  }, 300);

  let nextInternal = `DOC-${maxNum + 1}`;
  while (existingIds.has(nextInternal.toUpperCase())) {
    maxNum += 1;
    nextInternal = `DOC-${maxNum + 1}`;
  }

  let seqCodeNum = existingDoctors.reduce((acc, doc) => {
    const m = String(doc.doctorId || '').match(/(\d+)$/);
    const n = m ? Number(m[1]) : 0;
    return n > acc ? n : acc;
  }, existingDoctors.length);

  let nextDisplayId = `MC-DOC-${String(seqCodeNum + 1).padStart(4, '0')}`;
  while (existingCodes.has(nextDisplayId.toUpperCase())) {
    seqCodeNum += 1;
    nextDisplayId = `MC-DOC-${String(seqCodeNum + 1).padStart(4, '0')}`;
  }

  return { id: nextInternal, doctorId: nextDisplayId };
};

export const isDoctorOnApprovedLeave = (doctor, dateStr = getTodayIsoDate()) => {
  if (!doctor) return false;
  if (doctor.employmentInfo?.status === 'On Leave') return true;
  const leaves = doctor.schedule?.leavePeriods || [];
  return leaves.some(
    (lv) =>
      lv.status === 'Approved' &&
      dateStr >= lv.startDate &&
      dateStr <= lv.endDate
  );
};

export const getDoctorDaySchedule = (doctor, dateStr = getTodayIsoDate()) => {
  if (!doctor || !dateStr) return { bookable: false, reason: 'No schedule available' };
  if (doctor.isDraft || doctor.employmentInfo?.status === 'Inactive' || !doctor.active) {
    return { bookable: false, reason: 'Doctor profile is inactive' };
  }
  if (isDoctorOnApprovedLeave(doctor, dateStr)) {
    return { bookable: false, reason: 'Doctor is on approved leave' };
  }

  const blocked = (doctor.schedule?.blockedDates || []).find(
    (b) => b.date === dateStr
  );
  if (blocked) {
    return {
      bookable: false,
      reason: `Date blocked: ${blocked.reason || 'Unavailable'}`,
    };
  }

  const special = (doctor.schedule?.specialHours || []).find(
    (s) => s.date === dateStr
  );
  const duration = Number(
    doctor.consultationInfo?.consultationDuration ||
      doctor.schedule?.slotMinutes ||
      30
  );

  if (special) {
    return {
      bookable: true,
      startTime: special.startTime,
      endTime: special.endTime,
      breakStart: special.breakStart || '',
      breakEnd: special.breakEnd || '',
      maxSlots: Number(special.maxSlots) || 24,
      slotMinutes: duration,
      isSpecial: true,
    };
  }

  const parsed = new Date(`${dateStr}T12:00:00`);
  const dayKey = WEEKDAY_KEYS[parsed.getDay()];
  const dayCfg = doctor.schedule?.weeklyAvailability?.[dayKey];

  if (!dayCfg || !dayCfg.enabled) {
    return { bookable: false, reason: `Doctor does not hold OPD on ${dayKey}` };
  }

  return {
    bookable: true,
    startTime: dayCfg.startTime || doctor.schedule?.startHour || '09:00',
    endTime: dayCfg.endTime || doctor.schedule?.endHour || '17:00',
    breakStart: dayCfg.breakStart || '',
    breakEnd: dayCfg.breakEnd || '',
    maxSlots: Number(dayCfg.maxSlots) || 24,
    slotMinutes: duration,
    isSpecial: false,
  };
};

export const computeDoctorLiveAvailability = (
  doctor,
  appointments = [],
  dateStr = getTodayIsoDate()
) => {
  if (!doctor) return 'Inactive';
  if (doctor.isDraft || doctor.employmentInfo?.status === 'Inactive' || !doctor.active) {
    return 'Inactive';
  }
  if (isDoctorOnApprovedLeave(doctor, dateStr)) {
    return 'On Leave';
  }

  const daySchedule = getDoctorDaySchedule(doctor, dateStr);
  if (!daySchedule.bookable) {
    return doctor.availability === 'Busy' || doctor.availability === 'In Consultation'
      ? 'Busy'
      : 'On Leave';
  }

  const hasActiveConsultation = appointments.some(
    (a) =>
      (a.doctorId === doctor.id || a.doctorName === doctor.name) &&
      (a.appointmentDate || a.date) === dateStr &&
      a.status === 'In Consultation'
  );
  if (hasActiveConsultation || doctor.availability === 'In Consultation') {
    return 'Busy';
  }

  const activeBookingsToday = appointments.filter(
    (a) =>
      (a.doctorId === doctor.id || a.doctorName === doctor.name) &&
      (a.appointmentDate || a.date) === dateStr &&
      a.status !== 'Cancelled' &&
      a.status !== 'No Show'
  ).length;

  if (daySchedule.maxSlots > 0 && activeBookingsToday >= daySchedule.maxSlots) {
    return 'Busy';
  }

  return 'Available';
};

export const getDoctorAppointmentMetrics = (doctor, appointments = []) => {
  const todayIso = getTodayIsoDate();
  const list = appointments
    .filter(
      (a) =>
        a.doctorId === doctor.id ||
        String(a.doctorName || '').toLowerCase() ===
          String(doctor.name || '').toLowerCase()
    )
    .sort((a, b) =>
      String(b.appointmentDate || b.date).localeCompare(
        String(a.appointmentDate || a.date)
      )
    );

  const upcoming = list.filter(
    (a) =>
      (a.appointmentDate || a.date) >= todayIso &&
      a.status !== 'Cancelled' &&
      a.status !== 'No Show' &&
      a.status !== 'Completed'
  );
  const completed = list.filter((a) => a.status === 'Completed');
  const cancelled = list.filter(
    (a) => a.status === 'Cancelled' || a.status === 'No Show'
  );

  return {
    all: list,
    total: list.length,
    upcomingCount: upcoming.length,
    completedCount: completed.length,
    cancelledCount: cancelled.length,
  };
};

export const findConflictingAppointments = (
  doctor,
  startDate,
  endDate,
  appointments = []
) => {
  if (!doctor || !startDate || !endDate) return [];
  return appointments.filter((a) => {
    const sameDoc =
      a.doctorId === doctor.id ||
      String(a.doctorName || '').toLowerCase() ===
        String(doctor.name || '').toLowerCase();
    if (!sameDoc) return false;
    if (['Completed', 'Cancelled', 'No Show'].includes(a.status)) return false;
    const d = a.appointmentDate || a.date;
    return d >= startDate && d <= endDate;
  });
};

export const matchesExperienceRange = (years, rangeKey) => {
  if (!rangeKey) return true;
  const num = Number(years || 0);
  if (rangeKey === '0-2') return num >= 0 && num <= 2;
  if (rangeKey === '3-5') return num >= 3 && num <= 5;
  if (rangeKey === '6-10') return num >= 6 && num <= 10;
  if (rangeKey === '11-15') return num >= 11 && num <= 15;
  if (rangeKey === '15+') return num >= 15;
  return true;
};

export const validateWeeklyScheduleMap = (weeklyMap = {}) => {
  for (const day of DISPLAY_WEEKDAYS) {
    const cfg = weeklyMap[day];
    if (!cfg || !cfg.enabled) continue;
    const s = parseTimeToMins(cfg.startTime);
    const e = parseTimeToMins(cfg.endTime);
    if (e <= s) {
      return `${WEEKDAY_FULL_LABELS[day]}: End time must be after start time.`;
    }
    if (cfg.breakStart && cfg.breakEnd) {
      const bs = parseTimeToMins(cfg.breakStart);
      const be = parseTimeToMins(cfg.breakEnd);
      if (be <= bs) {
        return `${WEEKDAY_FULL_LABELS[day]}: Break end time must be after break start.`;
      }
      if (bs < s || be > e) {
        return `${WEEKDAY_FULL_LABELS[day]}: Break period must fall inside working hours.`;
      }
    }
    if (Number(cfg.maxSlots) <= 0) {
      return `${WEEKDAY_FULL_LABELS[day]}: Maximum appointment slots must be at least 1.`;
    }
  }
  return '';
};

export const computeDoctorStats = (doctors = [], appointments = []) => {
  const todayIso = getTodayIsoDate();
  const deptSet = new Set();
  let availableToday = 0;
  let onLeaveCount = 0;

  doctors.forEach((doc) => {
    if (doc.department && doc.active) deptSet.add(doc.department);
    const liveStatus = computeDoctorLiveAvailability(doc, appointments, todayIso);
    if (liveStatus === 'Available' || liveStatus === 'Busy') {
      availableToday += 1;
    } else if (liveStatus === 'On Leave') {
      onLeaveCount += 1;
    }
  });

  return {
    total: doctors.length,
    availableToday,
    onLeave: onLeaveCount,
    departments: deptSet.size,
  };
};

export const exportDoctorsToCsv = (doctors = [], hospitalName = 'MediConnect') => {
  const escapeCsv = (val) => `"${String(val ?? '').replaceAll('"', '""')}"`;
  const headers = [
    'Doctor ID',
    'Internal ID',
    'Name',
    'Specialization',
    'Department',
    'Qualifications',
    'Experience (Years)',
    'Employment Type',
    'Employment Status',
    'Consultation Type',
    'Consultation Fee (INR)',
    'Follow-up Fee (INR)',
    'Phone',
    'Email',
    'Weekly Schedule',
  ];

  const rows = doctors.map((d) =>
    [
      d.doctorId || d.id,
      d.id,
      d.name,
      d.specialization,
      d.department,
      d.qualification,
      d.experienceYears ?? '',
      d.employmentInfo?.employmentType || '',
      d.employmentInfo?.status || (d.active ? 'Active' : 'Inactive'),
      d.consultationInfo?.consultationType || 'Both',
      d.employmentInfo?.consultationFee ?? 0,
      d.consultationInfo?.followUpFee ?? 0,
      d.phone,
      d.email,
      d.schedule?.workingDays || '',
    ]
      .map(escapeCsv)
      .join(',')
  );

  const safeSlug = String(hospitalName || 'hospital')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  downloadTextFile(
    `${safeSlug}-doctors-${getTodayIsoDate()}.csv`,
    [headers.join(','), ...rows].join('\n')
  );
};
