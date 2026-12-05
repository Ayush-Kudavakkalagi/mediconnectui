import { parseTimeToMinutes } from '../../shared/services/hospitalAppointmentService';
import { getTodayIsoDate } from '../../shared/services/hospitalDoctorService';

/**
 * Computes deterministic Clinical Day Intelligence metrics strictly from
 * real physician appointments, clinical notes, lab results, and shift capacity.
 */
export const computeClinicalDayIntelligence = ({
  todayAppointments = [],
  pendingNotesCount = 0,
  unreviewedLabsCount = 0,
  scheduleMeta = {},
}) => {
  const activeToday = todayAppointments.filter(
    (a) => !['Cancelled', 'No Show'].includes(a.status)
  );
  const completedCount = activeToday.filter((a) => a.status === 'Completed').length;
  const waitingCount = activeToday.filter((a) =>
    ['Checked In', 'Confirmed'].includes(a.status)
  ).length;
  const inConsultCount = activeToday.filter((a) => a.status === 'In Consultation').length;
  const priorityCount = activeToday.filter((a) =>
    ['Urgent', 'Emergency'].includes(a.priority)
  ).length;

  const capacity = Math.max(1, Number(scheduleMeta.maxSlots) || 12);
  const utilizationPct = Math.min(100, Math.round((activeToday.length / capacity) * 100));

  let workloadLevel = 'Balanced Load';
  let workloadTone = 'green';
  if (utilizationPct >= 80 || priorityCount >= 2 || unreviewedLabsCount >= 3) {
    workloadLevel = 'High Clinical Focus';
    workloadTone = 'amber';
  } else if (activeToday.length === 0 && pendingNotesCount === 0 && unreviewedLabsCount === 0) {
    workloadLevel = 'Clear Queue';
    workloadTone = 'blue';
  }

  const nextUpcoming = [...activeToday]
    .filter((a) => a.status !== 'Completed')
    .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime))[0];

  const actionItems = [];
  if (inConsultCount > 0) {
    actionItems.push(`${inConsultCount} active consultation currently in session.`);
  }
  if (waitingCount > 0) {
    actionItems.push(`${waitingCount} patient${waitingCount > 1 ? 's' : ''} checked in or confirmed for today.`);
  }
  if (unreviewedLabsCount > 0) {
    actionItems.push(`${unreviewedLabsCount} diagnostic lab panel${unreviewedLabsCount > 1 ? 's' : ''} awaiting physician sign-off.`);
  }
  if (pendingNotesCount > 0) {
    actionItems.push(`${pendingNotesCount} SOAP clinical note${pendingNotesCount > 1 ? 's' : ''} require final signature.`);
  }
  if (actionItems.length === 0) {
    actionItems.push('All scheduled appointments, lab reviews, and clinical notes for this shift are up to date.');
  }

  return {
    todayIso: getTodayIsoDate(),
    totalScheduled: activeToday.length,
    completedCount,
    waitingCount,
    inConsultCount,
    priorityCount,
    utilizationPct,
    capacity,
    workloadLevel,
    workloadTone,
    nextUpcoming: nextUpcoming || null,
    actionItems,
  };
};

/**
 * Generates an assistive, source-grounded Pre-Visit Preparation Brief from real
 * patient chart fields, linked appointments, and diagnostic labs.
 * Never fabricates vitals, diagnoses, or prescriptions.
 */
export const buildPatientPreparationBrief = ({
  patient,
  appointment,
  patientAppointments = [],
  patientLabs = [],
}) => {
  if (!patient && !appointment) {
    return null;
  }

  const allergies = Array.isArray(patient?.medicalInfo?.allergies)
    ? patient.medicalInfo.allergies.filter(Boolean)
    : [];
  const conditions = Array.isArray(patient?.medicalInfo?.conditions)
    ? patient.medicalInfo.conditions.filter(Boolean)
    : [];
  const medications = Array.isArray(patient?.medicalInfo?.medications)
    ? patient.medicalInfo.medications.filter(Boolean)
    : [];

  const sourceRefs = [];
  if (patient?.patientId || patient?.id) {
    sourceRefs.push(`Patient Chart ${patient.patientId || patient.id}`);
  }
  if (appointment?.appointmentNumber || appointment?.id) {
    sourceRefs.push(`Appointment ${appointment.appointmentNumber || appointment.id}`);
  }
  patientLabs.forEach((lab) => {
    sourceRefs.push(`Diagnostic Report ${lab.id}`);
  });

  const checkpoints = [];
  if (allergies.length > 0) {
    checkpoints.push(`Verify allergy alert before any order: ${allergies.join(', ')}.`);
  } else {
    checkpoints.push('No drug allergies currently recorded in chart — confirm orally during intake.');
  }

  if (conditions.length > 0 || medications.length > 0) {
    const condStr = conditions.length > 0 ? `documented conditions (${conditions.join(', ')})` : 'recorded baseline history';
    const medStr = medications.length > 0 ? `and active regimen (${medications.join(', ')})` : '';
    checkpoints.push(`Review ${condStr} ${medStr}.`.trim());
  }

  if (appointment?.reasonForVisit) {
    checkpoints.push(`Primary visit agenda: ${appointment.reasonForVisit}.`);
  }

  const unreviewedLabs = patientLabs.filter((l) => !l.reviewed);
  if (unreviewedLabs.length > 0) {
    checkpoints.push(
      `${unreviewedLabs.length} unreviewed lab result (${unreviewedLabs.map((l) => l.panelName).join(', ')}) available for discussion.`
    );
  }

  if (patient?.followUpRequired && patient?.followUpNote) {
    checkpoints.push(`Existing follow-up plan: ${patient.followUpNote}.`);
  }

  return {
    patientId: patient?.id || appointment?.patientId || '',
    patientName: patient?.name || appointment?.patientName || 'Patient',
    ageGender: patient
      ? `${patient.age || '—'} yrs · ${patient.gender || '—'} · Blood ${patient.bloodGroup || 'Unknown'}`
      : 'Demographic chart link pending',
    allergies,
    conditions,
    medications,
    recentVisitsCount: patientAppointments.length,
    unreviewedLabs,
    checkpoints,
    sourceRefs,
    aiLabel: 'AI-Assisted Pre-Visit Brief · Grounded in Chart Data · Physician Review Required',
    safetyNotice:
      'Assistive clinical summary compiled from local patient chart and scheduled visit metadata. Not an automated diagnosis or prescription.',
  };
};

/**
 * Builds a unified longitudinal Health Timeline for a patient from recorded chart,
 * appointment, and lab events.
 */
export const buildPatientCareTimeline = ({
  patient,
  appointments = [],
  labs = [],
}) => {
  if (!patient) return [];
  const pid = patient.id || patient.patientId;
  const events = [];

  appointments
    .filter((a) => a.patientId === pid || a.patientName === patient.name)
    .forEach((a) => {
      events.push({
        id: `EVT-APT-${a.id}`,
        date: a.appointmentDate || a.date || '',
        icon: 'calendar_month',
        tone: a.status === 'Completed' ? 'green' : 'blue',
        title: `${a.appointmentType || 'Consultation'} · ${a.status}`,
        detail: `${a.doctorName} (${a.department}) — ${a.reasonForVisit}`,
      });
    });

  labs
    .filter((l) => l.patientId === pid || l.patientName === patient.name)
    .forEach((l) => {
      events.push({
        id: `EVT-LAB-${l.id}`,
        date: l.orderedDate || '',
        icon: 'biotech',
        tone: l.reviewed ? 'green' : 'amber',
        title: `${l.panelName} (${l.flag})`,
        detail: `${l.summaryValue} · ${l.reviewed ? 'Reviewed' : 'Pending Review'}`,
      });
    });

  const medTrail = patient.medicalInfo?.auditTrail || [];
  medTrail.forEach((m) => {
    events.push({
      id: `EVT-MED-${m.id}`,
      date: String(m.timestamp || '').slice(0, 10),
      icon: 'clinical_notes',
      tone: 'purple',
      title: m.section || 'Medical Record Update',
      detail: `${m.summary} (${m.actor || 'Clinician'})`,
    });
  });

  return events.sort((a, b) => String(b.date).localeCompare(String(a.date)));
};
