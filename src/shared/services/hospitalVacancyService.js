import { downloadTextFile } from '../utils/formatters.js';
import { initialVacancies } from './mockHospitalData.js';

const VACANCIES_STORAGE_KEY = 'mediconnect_hospital_vacancies_v2';
const VACANCY_VIEW_PREF_KEY = 'mediconnect_vacancies_view_pref';

export const VACANCY_STATUSES = ['Published', 'Draft', 'Closed', 'Archived'];

export const VACANCY_DEPARTMENTS = [
  'Cardiology',
  'Emergency & ICU',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'Radiology',
  'General Medicine',
  'Gynecology',
  'Surgery',
  'Pharmacy & Operations',
  'Nursing Administration',
  'Pathology & Lab',
];

export const JOB_CATEGORIES = [
  'Medical Specialist',
  'Nursing & Critical Care',
  'Resident & Fellowship',
  'Surgical & Trauma',
  'Diagnostics & Allied',
  'Hospital Administration',
];

export const VACANCY_EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Temporary',
  'Internship',
];

export const WORK_MODES = ['On-site', 'Remote', 'Hybrid'];

export const SALARY_TYPES = [
  'Annual Package',
  'Monthly Salary',
  'Hourly Rate',
  'Monthly Stipend',
  'Per Shift',
];

export const EXPERIENCE_LEVELS = [
  'Entry Level (0–2 yrs)',
  'Mid-Level (2–5 yrs)',
  'Senior (5–10 yrs)',
  'Director / HOD (10+ yrs)',
];

export const PUBLICATION_DATE_FILTERS = [
  { value: 'today', label: 'Published Today' },
  { value: 'week', label: 'Last 7 Days' },
  { value: 'month', label: 'This Month' },
];

export const getTodayIso = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const generateNextVacancyId = (existingVacancies = []) => {
  let maxNum = 0;
  existingVacancies.forEach((item) => {
    const rawId = String(item?.vacancyId || item?.id || '');
    const match = rawId.match(/(\d+)$/);
    if (match) {
      const parsed = Number(match[1]);
      if (parsed > maxNum && parsed < 900000) {
        maxNum = parsed;
      }
    }
  });
  return `MC-VAC-${String(maxNum + 1).padStart(4, '0')}`;
};

export const getDepartmentIcon = (department = '', category = '') => {
  const d = String(department).toLowerCase();
  const c = String(category).toLowerCase();
  if (d.includes('cardio')) return 'cardiology';
  if (d.includes('neuro')) return 'neurology';
  if (d.includes('pediat') || d.includes('child')) return 'child_care';
  if (d.includes('ortho') || c.includes('surg')) return 'orthopedics';
  if (d.includes('radio') || c.includes('diag')) return 'radiology';
  if (d.includes('emerg') || d.includes('icu') || c.includes('nurs')) return 'emergency';
  if (d.includes('pharm')) return 'medication';
  if (d.includes('gynec')) return 'pregnant_woman';
  if (c.includes('admin')) return 'admin_meds';
  return 'clinical_notes';
};

export const normalizeVacancyStatus = (raw = {}) => {
  const explicit = String(raw.status || '').trim();
  if (VACANCY_STATUSES.includes(explicit)) {
    return explicit;
  }
  if (raw.archived) return 'Archived';
  if (raw.accepted) return 'Closed';
  if (raw.published === false) return 'Draft';
  return 'Published';
};

const toStringList = (val) => {
  if (Array.isArray(val)) {
    return val.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

export const deriveExperienceLevel = (minExp = 0) => {
  const n = Number(minExp) || 0;
  if (n >= 10) return 'Director / HOD (10+ yrs)';
  if (n >= 5) return 'Senior (5–10 yrs)';
  if (n >= 2) return 'Mid-Level (2–5 yrs)';
  return 'Entry Level (0–2 yrs)';
};

export const normalizeVacancyRecord = (raw = {}, hospitalProfile = {}) => {
  const status = normalizeVacancyStatus(raw);
  const minExp =
    raw.minExperience !== undefined && raw.minExperience !== ''
      ? Number(raw.minExperience)
      : 2;
  const maxExp =
    raw.maxExperience !== undefined && raw.maxExperience !== ''
      ? Number(raw.maxExperience)
      : Math.max(minExp + 3, minExp);

  const vacancyCode = raw.vacancyId || raw.id || 'MC-VAC-0001';
  const title = raw.title || raw.position || 'Medical Specialist';
  const startDate = raw.startDate || getTodayIso();
  const closingDate = raw.closingDate || raw.deadline || raw.endDate || '';
  const publishedDate =
    raw.publishedDate ||
    (status === 'Published' || status === 'Closed' || status === 'Archived'
      ? raw.createdAt?.slice(0, 10) || startDate
      : '');

  return {
    ...raw,
    id: raw._id || raw.id || vacancyCode,
    vacancyId: vacancyCode,
    title,
    position: title,
    department: raw.department || 'General Medicine',
    jobCategory: raw.jobCategory || 'Medical Specialist',
    openings: Math.max(1, Number(raw.openings) || 1),
    description:
      raw.description ||
      `Hospital recruitment opening for ${title} in ${raw.department || 'General Medicine'}.`,
    responsibilities: toStringList(raw.responsibilities),
    requiredSkills: toStringList(raw.requiredSkills),
    minExperience: minExp,
    maxExperience: maxExp,
    experienceLevel: raw.experienceLevel || deriveExperienceLevel(minExp),
    experienceLabel:
      raw.experienceLabel ||
      raw.experience ||
      `${minExp} – ${maxExp} Years`,
    qualifications: raw.qualifications || 'MBBS / MD / Recognized Clinical Degree',
    specialization: raw.specialization || raw.department || title,
    certifications: toStringList(raw.certifications),
    preferredSkills: toStringList(raw.preferredSkills),
    languages: toStringList(raw.languages),
    employmentType: raw.employmentType || 'Full-time',
    workMode: raw.workMode || 'On-site',
    location:
      raw.location ||
      raw.address ||
      hospitalProfile.address ||
      hospitalProfile.city ||
      'Main Hospital Campus',
    salaryType: raw.salaryType || 'Monthly Salary',
    minSalary:
      raw.minSalary !== undefined && raw.minSalary !== ''
        ? Number(raw.minSalary)
        : raw.payment
        ? Number(raw.payment)
        : null,
    maxSalary:
      raw.maxSalary !== undefined && raw.maxSalary !== ''
        ? Number(raw.maxSalary)
        : null,
    payment:
      raw.payment !== undefined
        ? Number(raw.payment)
        : Number(raw.minSalary) || 0,
    startDate,
    closingDate,
    deadline: closingDate,
    startTime: raw.startTime || '09:00',
    endTime: raw.endTime || '17:00',
    publishedDate,
    instructions: raw.instructions || '',
    contactPerson:
      raw.contactPerson || hospitalProfile.adminName || 'Hospital HR Desk',
    contactEmail:
      raw.contactEmail || hospitalProfile.email || 'hr@mediconnect.health',
    contactPhone:
      raw.contactPhone || hospitalProfile.number || '+91 22 4890 1120',
    status,
    published: status === 'Published',
    archived: status === 'Archived',
    syncMode: raw.syncMode || (raw._id ? 'backend' : 'local'),
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
};

export const loadPersistedVacancies = (hospitalProfile = {}) => {
  try {
    const raw = localStorage.getItem(VACANCIES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((v) => normalizeVacancyRecord(v, hospitalProfile));
      }
    }
  } catch (err) {
    console.warn('Unable to read persisted vacancies:', err);
  }
  return initialVacancies.map((v) => normalizeVacancyRecord(v, hospitalProfile));
};

export const savePersistedVacancies = (vacancies = []) => {
  try {
    localStorage.setItem(VACANCIES_STORAGE_KEY, JSON.stringify(vacancies));
  } catch (err) {
    console.warn('Unable to save persisted vacancies:', err);
  }
};

export const loadVacancyViewPreference = () => {
  try {
    const val = localStorage.getItem(VACANCY_VIEW_PREF_KEY);
    return val === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
};

export const saveVacancyViewPreference = (mode) => {
  try {
    localStorage.setItem(VACANCY_VIEW_PREF_KEY, mode === 'list' ? 'list' : 'grid');
  } catch {
    // ignore storage failures
  }
};

export const formatSalaryRange = (vacancy = {}) => {
  const min = Number(vacancy.minSalary);
  const max = Number(vacancy.maxSalary);
  if (!min && !max) return 'Not disclosed';
  const fmt = (n) => `₹${n.toLocaleString('en-IN')}`;
  const suffix =
    vacancy.salaryType === 'Annual Package'
      ? '/yr'
      : vacancy.salaryType === 'Hourly Rate'
      ? '/hr'
      : vacancy.salaryType === 'Per Shift'
      ? '/shift'
      : '/mo';
  if (min && max && max !== min) return `${fmt(min)} – ${fmt(max)} ${suffix}`;
  return `${fmt(min || max)} ${suffix}`;
};

export const isVacancyOpenForApplications = (vacancy, todayIso = getTodayIso()) => {
  if (!vacancy) return { open: false, reason: 'Vacancy record not found.' };
  const status = normalizeVacancyStatus(vacancy);
  if (status === 'Draft') {
    return { open: false, reason: 'Draft vacancies must be published before accepting applications.' };
  }
  if (status === 'Closed') {
    return { open: false, reason: 'This vacancy is closed and no longer accepting new applications.' };
  }
  if (status === 'Archived') {
    return { open: false, reason: 'Archived vacancies are historical records and cannot accept applications.' };
  }
  if (vacancy.closingDate && vacancy.closingDate < todayIso) {
    return { open: false, reason: `Application closing date (${vacancy.closingDate}) has passed.` };
  }
  return { open: true, reason: '' };
};

export const computeVacancyApplicationMetrics = (vacancy, applications = []) => {
  const matching = applications.filter(
    (app) => app.vacancyId === vacancy.vacancyId || app.vacancyId === vacancy.id
  );
  const total = matching.length;
  const shortlisted = matching.filter((a) => a.status === 'Shortlisted').length;
  const interviewed = matching.filter((a) => a.status === 'Interview Scheduled').length;
  const selected = matching.filter((a) => a.status === 'Selected').length;
  const rejected = matching.filter((a) => a.status === 'Rejected').length;
  const openings = Math.max(1, Number(vacancy.openings) || 1);
  const remainingOpenings = Math.max(0, openings - selected);

  return {
    total,
    shortlisted,
    interviewed,
    selected,
    rejected,
    remainingOpenings,
    openings,
    progressPercent: Math.min(100, Math.round((selected / openings) * 100)),
  };
};

export const computeVacancyStats = (vacancies = [], applications = []) => {
  const totalVacancies = vacancies.length;
  const activeVacancies = vacancies.filter(
    (v) => normalizeVacancyStatus(v) === 'Published'
  ).length;
  const draftVacancies = vacancies.filter(
    (v) => normalizeVacancyStatus(v) === 'Draft'
  ).length;
  const closedVacancies = vacancies.filter(
    (v) => normalizeVacancyStatus(v) === 'Closed'
  ).length;
  const totalApplications = applications.length;
  const shortlistedCandidates = applications.filter(
    (a) => a.status === 'Shortlisted' || a.status === 'Interview Scheduled'
  ).length;

  return {
    totalVacancies,
    activeVacancies,
    draftVacancies,
    closedVacancies,
    totalApplications,
    shortlistedCandidates,
  };
};

export const matchesPublicationDateFilter = (vacancy, filterValue) => {
  if (!filterValue) return true;
  const pubDate = vacancy.publishedDate || vacancy.createdAt?.slice(0, 10);
  if (!pubDate) return false;
  const todayIso = getTodayIso();
  if (filterValue === 'today') return pubDate === todayIso;

  const target = new Date(`${pubDate}T12:00:00`);
  const now = new Date(`${todayIso}T12:00:00`);
  if (filterValue === 'week') {
    const diffDays = (now - target) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
  }
  if (filterValue === 'month') {
    return (
      target.getFullYear() === now.getFullYear() &&
      target.getMonth() === now.getMonth()
    );
  }
  return true;
};

const escapeCsv = (val) => {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const exportVacanciesToCsv = (vacancies = [], applications = []) => {
  const headers = [
    'Vacancy ID',
    'Title',
    'Department',
    'Category',
    'Employment Type',
    'Work Mode',
    'Location',
    'Openings',
    'Experience Required',
    'Salary Range',
    'Published Date',
    'Closing Date',
    'Status',
    'Total Applications',
    'Shortlisted',
  ];

  const rows = vacancies.map((vac) => {
    const metrics = computeVacancyApplicationMetrics(vac, applications);
    return [
      vac.vacancyId,
      vac.title,
      vac.department,
      vac.jobCategory,
      vac.employmentType,
      vac.workMode,
      vac.location,
      vac.openings,
      vac.experienceLabel,
      formatSalaryRange(vac),
      vac.publishedDate || 'Draft',
      vac.closingDate || '—',
      vac.status,
      metrics.total,
      metrics.shortlisted,
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  downloadTextFile(`mediconnect-vacancies-${getTodayIso()}.csv`, csv);
};

export const exportApplicationsToCsv = (applications = [], filenamePrefix = 'mediconnect-applications') => {
  const headers = [
    'Application ID',
    'Applicant Name',
    'Vacancy ID',
    'Vacancy Title',
    'Department',
    'Email',
    'Phone',
    'Location',
    'Highest Qualification',
    'Experience (Years)',
    'Current Organization',
    'Applied Date',
    'Status',
  ];

  const rows = applications.map((app) =>
    [
      app.applicationId || app.id,
      app.applicantName,
      app.vacancyId,
      app.vacancyTitle,
      app.department,
      app.email,
      app.phone,
      app.location,
      app.highestQualification,
      app.totalExperienceYears,
      app.previousOrganization,
      app.appliedDate,
      app.status,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  downloadTextFile(`${filenamePrefix}-${getTodayIso()}.csv`, csv);
};
