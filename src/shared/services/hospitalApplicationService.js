import { downloadTextFile } from '../utils/formatters.js';
import { initialApplications } from './mockHospitalData.js';

const APPLICATIONS_STORAGE_KEY = 'mediconnect_hospital_applications_v2';

export const APPLICATION_STATUSES = [
  'New',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export const RECRUITMENT_PIPELINE_STAGES = [
  { key: 'New', label: 'New', icon: 'mark_email_unread', tone: 'blue' },
  { key: 'Under Review', label: 'Under Review', icon: 'fact_check', tone: 'indigo' },
  { key: 'Shortlisted', label: 'Shortlisted', icon: 'verified', tone: 'teal' },
  { key: 'Interview Scheduled', label: 'Interview', icon: 'event_available', tone: 'purple' },
  { key: 'Selected', label: 'Selected', icon: 'workspace_premium', tone: 'green' },
  { key: 'Rejected', label: 'Rejected', icon: 'cancel', tone: 'amber' },
];

export const APPLICANT_EXPERIENCE_FILTERS = [
  { value: '0-2', label: '0–2 Years' },
  { value: '3-5', label: '3–5 Years' },
  { value: '6-10', label: '6–10 Years' },
  { value: '10+', label: '10+ Years' },
];

export const APPLICANT_DOCUMENT_CATEGORIES = [
  'Resume / CV',
  'Educational Certificates',
  'Experience Certificates',
  'Professional Certifications',
  'Other Supporting Documents',
];

export const generateNextApplicationId = (existingApplications = []) => {
  let maxNum = 1000;
  existingApplications.forEach((item) => {
    const rawId = String(item?.applicationId || item?.id || '');
    const match = rawId.match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum && n < 900000) maxNum = n;
    }
  });
  return `MC-APP-${maxNum + 1}`;
};

export const normalizeApplicationRecord = (raw = {}) => {
  const nowIso = new Date().toISOString();
  const appId = raw.applicationId || raw.id || 'MC-APP-1001';
  const status = APPLICATION_STATUSES.includes(raw.status) ? raw.status : 'New';
  const years =
    raw.totalExperienceYears !== undefined
      ? Number(raw.totalExperienceYears)
      : Number(String(raw.experienceLabel || '').match(/\d+/)?.[0] || 0);

  return {
    ...raw,
    id: appId,
    applicationId: appId,
    vacancyId: raw.vacancyId || '',
    vacancyTitle: raw.vacancyTitle || '',
    department: raw.department || 'General Medicine',
    applicantName: raw.applicantName || raw.name || 'Candidate',
    profilePhoto: raw.profilePhoto || '',
    email: raw.email || '',
    phone: raw.phone || '',
    location: raw.location || 'Mumbai, India',
    currentJobTitle: raw.currentJobTitle || 'Clinician',
    totalExperienceYears: years,
    experienceLabel: raw.experienceLabel || `${years} Years`,
    previousOrganization: raw.previousOrganization || 'Not specified',
    highestQualification: raw.highestQualification || raw.qualification || 'MBBS',
    specialization: raw.specialization || 'General Medicine',
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    appliedDate: raw.appliedDate || nowIso.slice(0, 10),
    status,
    documents: Array.isArray(raw.documents) ? raw.documents : [],
    history:
      Array.isArray(raw.history) && raw.history.length > 0
        ? raw.history
        : [
            {
              id: `HIST-${Date.now()}`,
              previousStatus: null,
              newStatus: status,
              timestamp: nowIso,
              actor: 'Portal Intake',
              remarks: 'Application record initialized.',
            },
          ],
  };
};

export const loadPersistedApplications = () => {
  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeApplicationRecord);
      }
    }
  } catch (err) {
    console.warn('Unable to load persisted applications:', err);
  }
  return initialApplications.map(normalizeApplicationRecord);
};

export const savePersistedApplications = (applications = []) => {
  try {
    localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(applications));
  } catch (err) {
    console.warn('Unable to save persisted applications:', err);
  }
};

export const hasDuplicateApplication = (
  { vacancyId, email, phone },
  existingApplications = []
) => {
  const normEmail = String(email || '').trim().toLowerCase();
  const normPhone = String(phone || '').replace(/\D/g, '');
  return existingApplications.find((app) => {
    if (app.vacancyId !== vacancyId) return false;
    const sameEmail =
      normEmail && String(app.email || '').trim().toLowerCase() === normEmail;
    const samePhone =
      normPhone.length >= 8 &&
      String(app.phone || '').replace(/\D/g, '') === normPhone;
    return sameEmail || samePhone;
  });
};

export const transitionApplicationStatus = (
  application,
  nextStatus,
  actor = 'Hospital Admin',
  remarks = ''
) => {
  if (!APPLICATION_STATUSES.includes(nextStatus)) {
    throw new Error(`Invalid application status: ${nextStatus}`);
  }
  const nowIso = new Date().toISOString();
  const prevStatus = application.status;
  const entry = {
    id: `HIST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    previousStatus: prevStatus,
    newStatus: nextStatus,
    timestamp: nowIso,
    actor,
    remarks: remarks.trim() || `Moved from ${prevStatus} to ${nextStatus}`,
  };

  return normalizeApplicationRecord({
    ...application,
    status: nextStatus,
    history: [...(application.history || []), entry],
  });
};

export const matchesApplicantExperience = (applicant, rangeValue) => {
  if (!rangeValue) return true;
  const yrs = Number(applicant?.totalExperienceYears) || 0;
  if (rangeValue === '0-2') return yrs >= 0 && yrs <= 2;
  if (rangeValue === '3-5') return yrs >= 3 && yrs <= 5;
  if (rangeValue === '6-10') return yrs >= 6 && yrs <= 10;
  if (rangeValue === '10+') return yrs > 10;
  return true;
};

export const computeApplicationStats = (applications = [], vacancyId = null) => {
  const scoped = vacancyId
    ? applications.filter((a) => a.vacancyId === vacancyId)
    : applications;

  return {
    total: scoped.length,
    new: scoped.filter((a) => a.status === 'New').length,
    underReview: scoped.filter((a) => a.status === 'Under Review').length,
    shortlisted: scoped.filter((a) => a.status === 'Shortlisted').length,
    interviewScheduled: scoped.filter((a) => a.status === 'Interview Scheduled').length,
    selected: scoped.filter((a) => a.status === 'Selected').length,
    rejected: scoped.filter((a) => a.status === 'Rejected').length,
  };
};

export const buildDocumentPreviewSummary = (doc = {}, applicant = {}) => {
  return [
    `MEDICONNECT HOSPITAL PORTAL — PROTECTED DOCUMENT PREVIEW`,
    `================================================================`,
    `Document File : ${doc.name || 'Candidate_File.pdf'}`,
    `Category      : ${doc.category || 'Supporting Document'}`,
    `File Size     : ${doc.sizeLabel || '850 KB'}`,
    `Uploaded On   : ${doc.uploadedAt || '—'}`,
    `Access Level  : Authorized Hospital HR & Hiring Committee Only`,
    `Verification  : ${doc.verified ? 'Verified Credential' : 'Pending HR Verification'}`,
    `----------------------------------------------------------------`,
    `CANDIDATE DOSSIER`,
    `Name          : ${applicant.applicantName || 'Candidate'} (${applicant.applicationId || applicant.id})`,
    `Applied Role  : ${applicant.vacancyTitle || 'Medical Vacancy'} [${applicant.vacancyId || 'MC-VAC'}]`,
    `Qualification : ${applicant.highestQualification || '—'}`,
    `Specialty     : ${applicant.specialization || '—'}`,
    `Experience    : ${applicant.experienceLabel || '—'} (Prev: ${applicant.previousOrganization || '—'})`,
    `Skills        : ${(applicant.skills || []).join(', ') || '—'}`,
    `Contact       : ${applicant.email || '—'} · ${applicant.phone || '—'}`,
    `----------------------------------------------------------------`,
    `Confidentiality Notice: Candidate credentials and CVs are strictly`,
    `restricted to authenticated MediConnect Hospital Administrators.`,
  ].join('\n');
};

export const downloadProtectedApplicantDocument = (doc = {}, applicant = {}) => {
  if (doc.dataUrl) {
    const link = document.createElement('a');
    link.href = doc.dataUrl;
    link.setAttribute('download', doc.name || 'candidate-document');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }
  const summaryContent = buildDocumentPreviewSummary(doc, applicant);
  const safeName = String(doc.name || 'document').replace(/\.pdf$/i, '') + '-summary.txt';
  downloadTextFile(safeName, summaryContent, 'text/plain;charset=utf-8;');
};
