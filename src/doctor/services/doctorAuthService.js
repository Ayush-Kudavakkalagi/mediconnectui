import { saveDoctorSession } from '../../shared/utils/auth';
import {
  loadPersistedDoctors,
  normalizeDoctorRecord,
} from '../../shared/services/hospitalDoctorService';

const API_BASE_URL = 'http://localhost:5555';

export const isDoctorDemoMode = () =>
  Boolean(import.meta.env.DEV && import.meta.env.VITE_DOCTOR_DEMO_MODE === 'true');

const resolveMatchingRosterDoctor = (identifier, fallbackName = '') => {
  const roster = loadPersistedDoctors();
  const cleanIdentifier = String(identifier || '').trim().toLowerCase();
  if (cleanIdentifier) {
    const byMatch = roster.find(
      (doc) =>
        String(doc.email || '').trim().toLowerCase() === cleanIdentifier ||
        String(doc.id || '').trim().toLowerCase() === cleanIdentifier ||
        String(doc.doctorId || '').trim().toLowerCase() === cleanIdentifier
    );
    if (byMatch) return byMatch;
  }

  const cleanName = String(fallbackName || '').replace(/^Dr\.?\s*/i, '').trim().toLowerCase();
  if (cleanName) {
    const byName = roster.find((doc) =>
      String(doc.name || '').replace(/^Dr\.?\s*/i, '').trim().toLowerCase() === cleanName
    );
    if (byName) return byName;
  }
  return null;
};

const toSessionDoctorPayload = (rawDoctor, extras = {}) => {
  const matched = resolveMatchingRosterDoctor(rawDoctor.email, rawDoctor.name);
  if (matched) {
    return {
      id: matched.id,
      doctorId: matched.doctorId,
      name: matched.name,
      email: rawDoctor.email || matched.email,
      number: rawDoctor.number || matched.phone,
      department: matched.department,
      specialization: matched.specialization,
      designation: matched.employmentInfo?.designation || 'Consultant Physician',
      portalRole: 'doctor',
      ...extras,
    };
  }

  const normalized = normalizeDoctorRecord({
    name: rawDoctor.name,
    email: rawDoctor.email,
    phone: rawDoctor.number || rawDoctor.phone || '',
    department: rawDoctor.department || 'General Medicine',
    specialization: rawDoctor.specialization || rawDoctor.department || 'General Medicine',
  });

  return {
    id: rawDoctor._id || rawDoctor.id || normalized.id,
    doctorId: rawDoctor.doctorId || normalized.doctorId,
    name: normalized.name,
    email: normalized.email,
    number: normalized.phone,
    department: normalized.department,
    specialization: normalized.specialization,
    designation: rawDoctor.designation || 'Attending Physician',
    portalRole: 'doctor',
    ...extras,
  };
};

const deriveDoctorNameFromIdentifier = (identifier = '') => {
  const trimmed = String(identifier || '').trim();
  const localPart = trimmed.includes('@') ? trimmed.split('@')[0] : trimmed;
  const readable = localPart
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
  return readable ? `Dr. ${readable}` : 'Dr. Attending Physician';
};

/**
 * Temporary frontend-only authentication for development while the Doctor backend API
 * is unavailable. Replace or disable via VITE_DOCTOR_DEMO_MODE=false when integrating
 * live backend credentials.
 */
export const authenticateDoctorDemo = async (emailOrId, password) => {
  const cleanIdentifier = String(emailOrId || '').trim();
  const cleanPassword = String(password || '').trim();

  if (!cleanIdentifier || !cleanPassword) {
    return null;
  }

  await new Promise((resolve) => setTimeout(resolve, 350));

  const matched = resolveMatchingRosterDoctor(cleanIdentifier);
  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanIdentifier);
  const looksLikeDoctorId = /^(MC-)?DOC-[A-Z0-9-]+$/i.test(cleanIdentifier);

  if (!matched && !looksLikeEmail && !looksLikeDoctorId) {
    return null;
  }

  const candidate =
    matched ||
    {
      id: looksLikeDoctorId ? cleanIdentifier.toUpperCase() : `DOC-${Date.now().toString().slice(-4)}`,
      doctorId: looksLikeDoctorId ? cleanIdentifier.toUpperCase() : undefined,
      name: deriveDoctorNameFromIdentifier(cleanIdentifier),
      email: looksLikeEmail
        ? cleanIdentifier
        : `${cleanIdentifier.toLowerCase()}@mediconnect.com`,
      department: 'General Medicine',
      specialization: 'General Medicine',
    };

  const doctorSession = toSessionDoctorPayload(candidate, { isDemoSession: true });
  saveDoctorSession(doctorSession, `dev-doc-demo-${Date.now()}`);
  return { doctor: doctorSession, isDemo: true };
};

export const authenticateDoctorBackend = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/DocReg`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error('Unable to reach Doctor authentication service.');
  }

  const result = await response.json();
  const rows = Array.isArray(result?.data) ? result.data : [];
  const matched = rows.find(
    (item) =>
      String(item.email || '').trim().toLowerCase() ===
        String(email || '').trim().toLowerCase() &&
      item.password === password
  );

  if (!matched) {
    return null;
  }

  const doctorSession = toSessionDoctorPayload(matched, { isDemoSession: false });
  saveDoctorSession(doctorSession, result.token);
  return { doctor: doctorSession, isDemo: false };
};

export const authenticateDoctor = async (emailOrId, password) => {
  if (isDoctorDemoMode()) {
    return authenticateDoctorDemo(emailOrId, password);
  }
  return authenticateDoctorBackend(emailOrId, password);
};
