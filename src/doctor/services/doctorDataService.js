import {
  getTodayIsoDate,
  loadPersistedDoctors,
  normalizeDoctorRecord,
  savePersistedDoctors,
  summarizeWeeklySchedule,
} from '../../shared/services/hospitalDoctorService';
import {
  loadPersistedAppointments,
  savePersistedAppointments,
  transitionAppointmentStatus,
} from '../../shared/services/hospitalAppointmentService';
import { loadPersistedPatients } from '../../shared/services/hospitalPatientService';
import { loadPersistedHospitalProfile } from '../../shared/services/hospitalProfileService';
import { getStoredDoctor, saveDoctorSession } from '../../shared/utils/auth';

const LAB_RESULTS_STORAGE_KEY = 'mediconnect_doctor_labs_v1';
const CLINICAL_NOTES_STORAGE_KEY = 'mediconnect_doctor_notes_v1';
const COORDINATION_STORAGE_KEY = 'mediconnect_doctor_handoffs_v1';
const FOLLOWUP_TRACKING_KEY = 'mediconnect_doctor_followups_reviewed_v1';
const BRIEF_REVIEW_KEY = 'mediconnect_doctor_brief_reviewed_v1';

const createSeedLabs = (patients = [], doctors = []) => {
  const today = getTodayIsoDate();
  const patMap = new Map(patients.map((p) => [p.id, p]));
  const docId = doctors[0]?.id || 'DOC-301';

  return [
    {
      id: 'LAB-401',
      patientId: patMap.has('PAT-2001') ? 'PAT-2001' : patients[0]?.id || '',
      patientName: patMap.get('PAT-2001')?.name || patients[0]?.name || 'Rahul Sharma',
      doctorId: 'DOC-301',
      panelName: '12-Lead Holter & Lipid Panel',
      category: 'Cardiology Diagnostics',
      orderedDate: today,
      flag: 'Borderline High',
      summaryValue: 'LDL 138 mg/dL · Sinus rhythm with occasional PACs',
      sourceLab: 'MediConnect Central Diagnostics',
      reviewed: false,
      reviewedAt: '',
    },
    {
      id: 'LAB-402',
      patientId: patMap.has('PAT-2006') ? 'PAT-2006' : patients[1]?.id || '',
      patientName: patMap.get('PAT-2006')?.name || patients[1]?.name || 'Rohan Malhotra',
      doctorId: 'DOC-301',
      panelName: 'High-Sensitivity Troponin I & TSH',
      category: 'Cardiac Biomarkers',
      orderedDate: today,
      flag: 'Priority Review',
      summaryValue: 'hs-TnI 11 ng/L · TSH 2.8 mIU/L',
      sourceLab: 'Emergency Stat Lab',
      reviewed: false,
      reviewedAt: '',
    },
    {
      id: 'LAB-403',
      patientId: patMap.has('PAT-2002') ? 'PAT-2002' : patients[0]?.id || '',
      patientName: patMap.get('PAT-2002')?.name || patients[0]?.name || 'Priya Singh',
      doctorId: 'DOC-302',
      panelName: 'CBC, CRP & Fasting Metabolic Panel',
      category: 'General Pathology',
      orderedDate: today,
      flag: 'Mild Elevation',
      summaryValue: 'CRP 18 mg/L · WBC 11.4 x10^9/L',
      sourceLab: 'MediConnect Central Diagnostics',
      reviewed: false,
      reviewedAt: '',
    },
    {
      id: 'LAB-404',
      patientId: patMap.has('PAT-2003') ? 'PAT-2003' : patients[0]?.id || '',
      patientName: patMap.get('PAT-2003')?.name || patients[0]?.name || 'Arjun Deshmukh',
      doctorId: 'DOC-303',
      panelName: 'Post-Op D-Dimer & Vitamin D3',
      category: 'Orthopedic Workup',
      orderedDate: today,
      flag: 'Normal',
      summaryValue: 'D-Dimer 0.28 ug/mL · 25(OH)D 29 ng/mL',
      sourceLab: 'MediConnect Central Diagnostics',
      reviewed: false,
      reviewedAt: '',
    },
  ].map((item) => ({ ...item, doctorId: item.doctorId || docId }));
};

const createSeedNotes = (appointments = []) =>
  appointments
    .filter((a) => ['Checked In', 'In Consultation', 'Completed'].includes(a.status))
    .slice(0, 6)
    .map((appt, index) => ({
      id: `NOTE-${501 + index}`,
      appointmentId: appt.id,
      patientId: appt.patientId,
      patientName: appt.patientName,
      doctorId: appt.doctorId,
      visitDate: appt.appointmentDate,
      noteType: appt.appointmentType || 'SOAP Progress Note',
      chiefComplaint: appt.reasonForVisit,
      draftSummary:
        appt.additionalNotes || 'Initial intake recorded; physician assessment & sign-off pending.',
      status: appt.status === 'Completed' && index > 1 ? 'Signed' : 'Pending Sign-off',
      updatedAt: appt.updatedAt || new Date().toISOString(),
    }));

const createSeedHandoffs = () => [
  {
    id: 'HND-701',
    patientId: 'PAT-2001',
    patientName: 'Rahul Sharma',
    doctorId: 'DOC-301',
    fromUnit: 'OPD Triage Nursing Desk',
    category: 'Vitals & Pre-Visit Alert',
    message: 'BP recorded 142/88 mmHg at triage; prior Holter strip attached for review.',
    priority: 'Normal',
    status: 'Awaiting Ack',
    timestamp: '18m ago',
  },
  {
    id: 'HND-702',
    patientId: 'PAT-2006',
    patientName: 'Rohan Malhotra',
    doctorId: 'DOC-301',
    fromUnit: 'Cardiac Echo Diagnostic Lab',
    category: 'Diagnostic Slot Hold',
    message: 'Stress echo slot reserved pending physician order confirmation.',
    priority: 'Urgent',
    status: 'Awaiting Ack',
    timestamp: '35m ago',
  },
  {
    id: 'HND-703',
    patientId: 'PAT-2002',
    patientName: 'Priya Singh',
    doctorId: 'DOC-302',
    fromUnit: 'Outpatient Pharmacy Desk',
    category: 'Medication Clarification',
    message: 'Antipyretic dosage confirmation requested post metabolic panel review.',
    priority: 'Normal',
    status: 'Awaiting Ack',
    timestamp: '22m ago',
  },
  {
    id: 'HND-704',
    patientId: 'PAT-2003',
    patientName: 'Arjun Deshmukh',
    doctorId: 'DOC-303',
    fromUnit: 'Physiotherapy & Rehab Unit',
    category: 'Post-Op Mobility Handoff',
    message: 'Right knee flexion reached 95 deg; cleared for outpatient ROM progression check.',
    priority: 'Urgent',
    status: 'Coordinated',
    timestamp: '1h ago',
  },
];

const readJsonStorage = (key, fallbackFactory) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed !== null && parsed !== undefined) return parsed;
    }
  } catch {
    // Fall back safely if storage is unreadable
  }
  const seeded = fallbackFactory();
  try {
    localStorage.setItem(key, JSON.stringify(seeded));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return seeded;
};

const writeJsonStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
};

export const resolveActiveDoctorProfile = (roster = []) => {
  const sessionDoc = getStoredDoctor();
  if (!sessionDoc) return roster[0] ? normalizeDoctorRecord(roster[0]) : null;

  const matched = roster.find(
    (doc) =>
      (sessionDoc.id && doc.id === sessionDoc.id) ||
      (sessionDoc.email &&
        String(doc.email || '').toLowerCase() === String(sessionDoc.email).toLowerCase())
  );

  if (matched) {
    return {
      ...normalizeDoctorRecord(matched),
      isDemoSession: Boolean(sessionDoc.isDemoSession),
    };
  }

  return normalizeDoctorRecord({
    id: sessionDoc.id,
    doctorId: sessionDoc.doctorId,
    name: sessionDoc.name,
    email: sessionDoc.email,
    phone: sessionDoc.number || sessionDoc.phone,
    department: sessionDoc.department || 'General Medicine',
    specialization: sessionDoc.specialization || 'General Medicine',
    isDemoSession: Boolean(sessionDoc.isDemoSession),
  });
};

export const loadDoctorWorkspaceBundle = () => {
  const hospitalProfile = loadPersistedHospitalProfile();
  const doctors = loadPersistedDoctors();
  const patients = loadPersistedPatients();
  const appointments = loadPersistedAppointments();
  const activeDoctor = resolveActiveDoctorProfile(doctors);

  const labs = readJsonStorage(LAB_RESULTS_STORAGE_KEY, () =>
    createSeedLabs(patients, doctors)
  );
  const notes = readJsonStorage(CLINICAL_NOTES_STORAGE_KEY, () =>
    createSeedNotes(appointments)
  );
  const handoffs = readJsonStorage(COORDINATION_STORAGE_KEY, () =>
    createSeedHandoffs()
  );
  const reviewedBriefs = readJsonStorage(BRIEF_REVIEW_KEY, () => ({}));
  const contactedFollowUps = readJsonStorage(FOLLOWUP_TRACKING_KEY, () => ({}));

  return {
    hospitalProfile,
    activeDoctor,
    doctors,
    patients,
    appointments,
    labs,
    notes,
    handoffs,
    reviewedBriefs,
    contactedFollowUps,
  };
};

export const persistDoctorAppointmentTransition = (
  appointments,
  appointmentId,
  nextStatus,
  note,
  actorName
) => {
  const updated = appointments.map((item) =>
    item.id === appointmentId
      ? transitionAppointmentStatus(item, nextStatus, note, actorName || 'Attending Physician')
      : item
  );
  savePersistedAppointments(updated);
  return updated;
};

export const persistLabReview = (labs, labId, actorName) => {
  const nowIso = new Date().toISOString();
  const updated = labs.map((item) =>
    item.id === labId
      ? { ...item, reviewed: true, reviewedAt: nowIso, reviewedBy: actorName || 'Physician' }
      : item
  );
  writeJsonStorage(LAB_RESULTS_STORAGE_KEY, updated);
  return updated;
};

export const persistSignClinicalNote = (notes, noteId, actorName) => {
  const nowIso = new Date().toISOString();
  const updated = notes.map((item) =>
    item.id === noteId
      ? { ...item, status: 'Signed', signedBy: actorName || 'Physician', updatedAt: nowIso }
      : item
  );
  writeJsonStorage(CLINICAL_NOTES_STORAGE_KEY, updated);
  return updated;
};

export const persistAcknowledgeHandoff = (handoffs, handoffId, actorName) => {
  const updated = handoffs.map((item) =>
    item.id === handoffId
      ? {
          ...item,
          status: 'Coordinated',
          acknowledgedBy: actorName || 'Physician',
          acknowledgedAt: new Date().toISOString(),
        }
      : item
  );
  writeJsonStorage(COORDINATION_STORAGE_KEY, updated);
  return updated;
};

export const persistDoctorAvailabilityStatus = (doctors, activeDoctor, nextAvailability) => {
  const targetId = activeDoctor?.id;
  const updated = doctors.map((doc) =>
    doc.id === targetId
      ? normalizeDoctorRecord({
          ...doc,
          availability: nextAvailability,
          employmentInfo: {
            ...(doc.employmentInfo || {}),
            status: nextAvailability === 'On Leave' ? 'On Leave' : 'Active',
          },
        })
      : doc
  );
  savePersistedDoctors(updated);

  const sessionDoc = getStoredDoctor();
  if (sessionDoc) {
    saveDoctorSession({ ...sessionDoc, availability: nextAvailability });
  }
  return updated;
};

export const persistBriefReviewed = (reviewedBriefs, patientId, state = true) => {
  const updated = {
    ...reviewedBriefs,
    [patientId]: state ? new Date().toISOString() : '',
  };
  writeJsonStorage(BRIEF_REVIEW_KEY, updated);
  return updated;
};

export const persistFollowUpContacted = (contactedFollowUps, patientId) => {
  const updated = {
    ...contactedFollowUps,
    [patientId]: new Date().toISOString(),
  };
  writeJsonStorage(FOLLOWUP_TRACKING_KEY, updated);
  return updated;
};

export const getDoctorTodayScheduleMeta = (doctor = {}) => {
  const weekly = doctor?.weeklyAvailability || {};
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayKey = days[new Date().getDay()];
  const todaySlot = weekly[todayKey];
  return {
    todayKey,
    isWorkingToday: todaySlot ? Boolean(todaySlot.enabled) : true,
    startTime: todaySlot?.startTime || doctor?.schedule?.startHour || '09:00',
    endTime: todaySlot?.endTime || doctor?.schedule?.endHour || '17:00',
    breakWindow:
      todaySlot?.breakStart && todaySlot?.breakEnd
        ? `${todaySlot.breakStart} – ${todaySlot.breakEnd}`
        : '13:00 – 14:00',
    slotMinutes: doctor?.consultationInfo?.consultationDuration || doctor?.schedule?.slotMinutes || 30,
    maxSlots: todaySlot?.maxSlots || 12,
    weeklySummary: summarizeWeeklySchedule(weekly),
  };
};
