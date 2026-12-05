/* eslint-disable react/prop-types */
import { useCallback, useEffect, useState } from 'react';
import { HospitalContext } from './hospitalContextInstance';
import {
  clearHospitalSession,
} from '../../shared/utils/auth';
import {
  createHospitalVacancy,
  deleteHospitalVacancy,
  fetchHospitalVacancies,
} from '../../shared/services/hospitalApi';
import { isHospitalDemoMode } from '../../shared/services/hospitalAuthService';
import {
  loadPersistedHospitalProfile,
  saveHospitalProfileData,
} from '../../shared/services/hospitalProfileService';
import {
  initialActivities,
  initialReports,
} from '../../shared/services/mockHospitalData';
import {
  generateNextVacancyId,
  isVacancyOpenForApplications,
  loadPersistedVacancies,
  normalizeVacancyRecord,
  savePersistedVacancies,
} from '../../shared/services/hospitalVacancyService';
import {
  generateNextApplicationId,
  hasDuplicateApplication,
  loadPersistedApplications,
  normalizeApplicationRecord,
  savePersistedApplications,
  transitionApplicationStatus,
} from '../../shared/services/hospitalApplicationService';
import {
  cancelInterviewRecord,
  createInterviewRecord,
  loadPersistedInterviews,
  rescheduleInterviewRecord,
  savePersistedInterviews,
} from '../../shared/services/hospitalInterviewService';
import {
  generateNextDoctorIds,
  loadPersistedDoctors,
  normalizeDoctorRecord,
  savePersistedDoctors,
  summarizeWeeklySchedule,
} from '../../shared/services/hospitalDoctorService';
import {
  createAppointmentRecord,
  hasDoctorSlotConflict,
  loadPersistedAppointments,
  rescheduleAppointmentRecord,
  savePersistedAppointments,
  transitionAppointmentStatus,
  updateAppointmentRecord,
} from '../../shared/services/hospitalAppointmentService';
import {
  generateNextPatientId,
  loadPersistedPatients,
  normalizePatientRecord,
  savePersistedPatients,
} from '../../shared/services/hospitalPatientService';
import {
  applyAppearancePreferences,
  loadPersistedSettings,
  normalizeSettingsState,
  savePersistedSettings,
} from '../../shared/services/hospitalSettingsService';
import {
  createPortalUserRecord,
  loadPersistedPortalUsers,
  loadPersistedRoles,
  savePersistedPortalUsers,
  savePersistedRoles,
} from '../../shared/services/hospitalPermissionService';
import {
  loadPersistedIntegrations,
  savePersistedIntegrations,
} from '../../shared/services/hospitalIntegrationService';
import {
  createSupportTicketRecord,
  loadPersistedTickets,
  loadSupportContactConfig,
  savePersistedTickets,
  saveSupportContactConfig,
  saveSupportFeedbackRecord,
} from '../../shared/services/hospitalSupportTicketService';
import { useToast } from '../../shared/hooks/useToast';

export const HospitalProvider = ({ children }) => {
  const { toasts, showToast, removeToast } = useToast();

  const [hospitalProfile, setHospitalProfile] = useState(() =>
    loadPersistedHospitalProfile()
  );

  const [appointments, setAppointments] = useState(() =>
    loadPersistedAppointments()
  );
  const [patients, setPatients] = useState(() => loadPersistedPatients());
  const [doctors, setDoctors] = useState(() => loadPersistedDoctors());
  const [vacancies, setVacancies] = useState(() =>
    loadPersistedVacancies(loadPersistedHospitalProfile())
  );
  const [applications, setApplications] = useState(() => loadPersistedApplications());
  const [interviews, setInterviews] = useState(() => loadPersistedInterviews());
  const [vacanciesLoading, setVacanciesLoading] = useState(false);
  const [vacanciesError, setVacanciesError] = useState('');
  const [transactions] = useState([]); // Connected to real billing ledger once backend API is integrated
  const [reports, setReports] = useState(initialReports);
  const [activities, setActivities] = useState(initialActivities);
  const [tickets, setTickets] = useState(() => loadPersistedTickets());
  const [supportContactConfig, setSupportContactConfig] = useState(() =>
    loadSupportContactConfig()
  );

  const [bedStats, setBedStats] = useState({
    totalBeds: 220,
    availableBeds: 152,
    wards: [
      { name: 'Ward A (General)', total: 80, available: 52 },
      { name: 'Ward B (Surgical)', total: 60, available: 44 },
      { name: 'ICU & Critical Care', total: 40, available: 24 },
      { name: 'Pediatrics & Maternity', total: 40, available: 32 },
    ],
  });

  const [settings, setSettings] = useState(() =>
    loadPersistedSettings(loadPersistedHospitalProfile())
  );
  const [portalUsers, setPortalUsers] = useState(() => loadPersistedPortalUsers());
  const [roles, setRoles] = useState(() => loadPersistedRoles());
  const [integrations, setIntegrations] = useState(() => loadPersistedIntegrations());
  const [securityEvents, setSecurityEvents] = useState(() => [
    {
      id: `SEC-${Date.now()}`,
      type: 'Successful Login',
      detail: 'Authenticated portal session active',
      timestamp: new Date().toISOString(),
      actor: loadPersistedHospitalProfile().adminName || 'Hospital Admin',
    },
  ]);

  const [notifications, setNotifications] = useState([
    { id: 'N-1', text: 'New appointment booked by Rahul Sharma', time: '2m ago', unread: true },
    { id: 'N-2', text: 'Dr. Sneha Menon applied for Cardiology shift', time: '14m ago', unread: true },
    { id: 'N-3', text: 'Ward A bed availability updated', time: '1h ago', unread: false },
  ]);

  const [messages] = useState([
    { id: 'M-1', sender: 'Dr. Ananya Rao', text: 'Updated tomorrow morning OPD schedule.', time: '10m ago' },
    { id: 'M-2', sender: 'MediConnect Support', text: 'Your monthly hospital audit report is ready.', time: '1h ago' },
  ]);

  const logActivity = useCallback((icon, tone, title, subtitle) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        icon,
        tone,
        title,
        subtitle,
        time: 'Just now',
      },
      ...prev.slice(0, 11),
    ]);
  }, []);

  const loadVacancies = useCallback(async () => {
    const email = hospitalProfile.email;
    if (!email || isHospitalDemoMode() || hospitalProfile.isDemoSession) return;
    setVacanciesLoading(true);
    setVacanciesError('');
    try {
      const apiRows = await fetchHospitalVacancies(email);
      if (Array.isArray(apiRows) && apiRows.length > 0) {
        const mapped = apiRows.map((row) =>
          normalizeVacancyRecord(
            {
              ...row,
              id: row._id,
              vacancyId: row.vacancyId || `MC-VAC-${String(row._id).slice(-4).toUpperCase()}`,
              syncMode: 'backend',
            },
            hospitalProfile
          )
        );
        setVacancies((prev) => {
          const existingIds = new Set(prev.map((v) => v.id));
          const merged = [
            ...mapped.filter((m) => !existingIds.has(m.id)),
            ...prev,
          ];
          return merged;
        });
      }
    } catch {
      // Backend unavailable: keep persisted portal vacancies cleanly without faking backend sync
      setVacanciesError('');
    } finally {
      setVacanciesLoading(false);
    }
  }, [hospitalProfile]);

  useEffect(() => {
    loadVacancies();
  }, [loadVacancies]);

  const updateProfile = async (updates) => {
    const nextProfile = { ...hospitalProfile, ...updates };
    await saveHospitalProfileData(nextProfile);
    setHospitalProfile(nextProfile);
    logActivity(
      'apartment',
      'blue',
      'Hospital profile updated',
      updates.name || nextProfile.name
    );
    showToast('Hospital profile saved successfully!');
    return nextProfile;
  };

  useEffect(() => {
    savePersistedAppointments(appointments);
  }, [appointments]);

  useEffect(() => {
    savePersistedPatients(patients);
  }, [patients]);

  useEffect(() => {
    savePersistedDoctors(doctors);
  }, [doctors]);

  useEffect(() => {
    savePersistedVacancies(vacancies);
  }, [vacancies]);

  useEffect(() => {
    savePersistedApplications(applications);
  }, [applications]);

  useEffect(() => {
    savePersistedInterviews(interviews);
  }, [interviews]);

  useEffect(() => {
    savePersistedPortalUsers(portalUsers);
  }, [portalUsers]);

  useEffect(() => {
    savePersistedRoles(roles);
  }, [roles]);

  useEffect(() => {
    savePersistedIntegrations(integrations);
  }, [integrations]);

  useEffect(() => {
    savePersistedTickets(tickets);
  }, [tickets]);

  useEffect(() => {
    applyAppearancePreferences(settings.appearance);
  }, [settings.appearance]);

  const addAppointment = (appt) => {
    const conflict = hasDoctorSlotConflict({
      doctorId: appt.doctorId,
      doctorName: appt.doctorName,
      appointmentDate: appt.appointmentDate || appt.date,
      startTime: appt.startTime || appt.time,
      endTime: appt.endTime,
      appointments,
    });
    if (conflict) {
      showToast(
        `${appt.doctorName} already has ${conflict.appointmentNumber || conflict.id} in that slot.`,
        'error'
      );
      return null;
    }

    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const newAppt = createAppointmentRecord(appt, appointments, actor);
    setAppointments((prev) => [newAppt, ...prev]);

    if (newAppt.status === 'Confirmed') {
      logActivity(
        'event_available',
        'green',
        'Appointment booked & confirmed',
        `${newAppt.patientName} · ${newAppt.doctorName}`
      );
      showToast(`Appointment ${newAppt.appointmentNumber} booked and confirmed!`);
    } else {
      logActivity(
        'calendar_month',
        'blue',
        'New appointment booked',
        `${newAppt.patientName} · ${newAppt.doctorName}`
      );
      showToast(`Appointment ${newAppt.appointmentNumber} saved as Scheduled!`);
    }
    return newAppt;
  };

  const updateAppointment = (id, updates) => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const target = appointments.find((item) => item.id === id);
    if (!target) return null;

    const nextDate = updates.appointmentDate || updates.date || target.appointmentDate;
    const nextStart = updates.startTime || updates.time || target.startTime;
    const nextDocId = updates.doctorId ?? target.doctorId;
    const nextDocName = updates.doctorName ?? target.doctorName;
    const conflict = hasDoctorSlotConflict({
      doctorId: nextDocId,
      doctorName: nextDocName,
      appointmentDate: nextDate,
      startTime: nextStart,
      endTime: updates.endTime || target.endTime,
      appointments,
      excludeAppointmentId: id,
    });
    if (conflict) {
      showToast(
        `${nextDocName} already has ${conflict.appointmentNumber || conflict.id} in that slot.`,
        'error'
      );
      return null;
    }

    const updated = updateAppointmentRecord(target, updates, actor);
    setAppointments((prev) =>
      prev.map((item) => (item.id === id ? updated : item))
    );
    logActivity(
      'edit_calendar',
      'blue',
      'Appointment updated',
      `${updated.appointmentNumber} · ${updated.patientName}`
    );
    showToast(`Appointment ${updated.appointmentNumber} updated.`);
    return updated;
  };

  const changeAppointmentStatus = (id, nextStatus, note = '') => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const target = appointments.find((item) => item.id === id);
    if (!target) return null;

    try {
      const updated = transitionAppointmentStatus(target, nextStatus, actor, note);
      setAppointments((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );

      const activityMap = {
        Confirmed: { icon: 'event_available', tone: 'green', title: 'Appointment confirmed' },
        'Checked In': { icon: 'how_to_reg', tone: 'teal', title: 'Patient checked in' },
        'In Consultation': { icon: 'stethoscope', tone: 'purple', title: 'Consultation started' },
        Completed: { icon: 'check_circle', tone: 'green', title: 'Appointment completed' },
        Cancelled: { icon: 'event_busy', tone: 'amber', title: 'Appointment cancelled' },
        'No Show': { icon: 'person_off', tone: 'amber', title: 'Appointment marked No Show' },
      };
      const meta = activityMap[nextStatus] || {
        icon: 'calendar_month',
        tone: 'blue',
        title: `Status: ${nextStatus}`,
      };
      logActivity(
        meta.icon,
        meta.tone,
        meta.title,
        `${updated.appointmentNumber} · ${updated.patientName}`
      );
      showToast(
        `Appointment ${updated.appointmentNumber} marked as ${nextStatus}.`,
        nextStatus === 'Cancelled' || nextStatus === 'No Show' ? 'info' : 'success'
      );
      return updated;
    } catch (err) {
      showToast(err.message || 'Invalid status transition.', 'error');
      return null;
    }
  };

  const rescheduleAppointment = (id, reschedulePayload) => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const target = appointments.find((item) => item.id === id);
    if (!target) return null;

    const conflict = hasDoctorSlotConflict({
      doctorId: target.doctorId,
      doctorName: target.doctorName,
      appointmentDate: reschedulePayload.appointmentDate,
      startTime: reschedulePayload.startTime,
      endTime: reschedulePayload.endTime,
      appointments,
      excludeAppointmentId: id,
    });
    if (conflict) {
      showToast(
        `${target.doctorName} is already booked in that time slot.`,
        'error'
      );
      return null;
    }

    const updated = rescheduleAppointmentRecord(target, reschedulePayload, actor);
    setAppointments((prev) =>
      prev.map((item) => (item.id === id ? updated : item))
    );
    logActivity(
      'event_repeat',
      'blue',
      'Appointment rescheduled',
      `${updated.appointmentNumber} · ${updated.patientName}`
    );
    showToast(`Appointment ${updated.appointmentNumber} rescheduled!`);
    return updated;
  };

  const cancelAppointment = (id, reason = '') =>
    changeAppointmentStatus(id, 'Cancelled', reason || 'Cancelled by administrator');

  const addPatient = (patient) => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nextId = generateNextPatientId(patients);
    const nowIso = new Date().toISOString();
    const newPatient = normalizePatientRecord({
      ...patient,
      id: nextId,
      patientId: nextId,
      auditHistory: [
        {
          id: `PAT-AUD-${Date.now()}`,
          timestamp: nowIso,
          actor,
          action: patient.isDraft ? 'Patient Draft Saved' : 'Patient Registered',
          details: `Registered ${patient.name || 'patient'} (${nextId}).`,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    setPatients((prev) => [newPatient, ...prev]);
    logActivity('person_add', 'teal', 'New patient registered', `${newPatient.name} (${newPatient.id})`);
    showToast(
      newPatient.isDraft
        ? `Patient draft ${newPatient.id} saved.`
        : `Patient ${newPatient.name} (${newPatient.id}) registered successfully!`
    );
    return newPatient;
  };

  const updatePatient = (id, updates, auditAction = 'Patient Updated', auditDetails = 'Updated patient profile details') => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nowIso = new Date().toISOString();
    let updatedPatient = null;

    setPatients((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        updatedPatient = normalizePatientRecord({
          ...item,
          ...updates,
          id: item.id,
          patientId: item.patientId || item.id,
          updatedAt: nowIso,
          auditHistory: [
            {
              id: `PAT-AUD-${Date.now()}`,
              timestamp: nowIso,
              actor,
              action: auditAction,
              details: auditDetails,
            },
            ...(item.auditHistory || []),
          ],
        });
        return updatedPatient;
      })
    );
    logActivity('edit', 'blue', auditAction, updates.name || id);
    showToast('Patient record updated.');
    return updatedPatient;
  };

  const togglePatientStatus = (id, reason = '') => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nowIso = new Date().toISOString();
    let targetName = '';
    let nextStatus = 'Inactive';

    setPatients((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        nextStatus = item.status === 'Inactive' ? 'Active' : 'Inactive';
        targetName = item.name;
        const action =
          nextStatus === 'Inactive' ? 'Patient Deactivated' : 'Patient Reactivated';
        return normalizePatientRecord({
          ...item,
          status: nextStatus,
          updatedAt: nowIso,
          auditHistory: [
            {
              id: `PAT-AUD-${Date.now()}`,
              timestamp: nowIso,
              actor,
              action,
              details:
                reason ||
                (nextStatus === 'Inactive'
                  ? 'Marked inactive; historical records retained.'
                  : 'Reactivated for active hospital care.'),
            },
            ...(item.auditHistory || []),
          ],
        });
      })
    );
    logActivity(
      nextStatus === 'Inactive' ? 'person_off' : 'how_to_reg',
      nextStatus === 'Inactive' ? 'amber' : 'teal',
      nextStatus === 'Inactive' ? 'Patient deactivated' : 'Patient reactivated',
      `${targetName || id}`
    );
    showToast(
      `Patient ${targetName || id} marked ${nextStatus}.`,
      nextStatus === 'Inactive' ? 'info' : 'success'
    );
  };

  const updatePatientMedicalHistory = (id, medicalUpdates, summary = 'Medical history updated') => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nowIso = new Date().toISOString();

    setPatients((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextMedical = {
          ...(item.medicalInfo || {}),
          ...medicalUpdates,
          auditTrail: [
            {
              id: `MED-AUD-${Date.now()}`,
              timestamp: nowIso,
              actor,
              section: 'Medical History',
              summary,
            },
            ...(item.medicalInfo?.auditTrail || []),
          ],
        };
        return normalizePatientRecord({
          ...item,
          medicalInfo: nextMedical,
          followUpRequired:
            medicalUpdates.followUpRequired !== undefined
              ? medicalUpdates.followUpRequired
              : item.followUpRequired,
          followUpDate:
            medicalUpdates.followUpDate !== undefined
              ? medicalUpdates.followUpDate
              : item.followUpDate,
          followUpNote:
            medicalUpdates.followUpNote !== undefined
              ? medicalUpdates.followUpNote
              : item.followUpNote,
          updatedAt: nowIso,
          auditHistory: [
            {
              id: `PAT-AUD-${Date.now()}`,
              timestamp: nowIso,
              actor,
              action: 'Medical History Updated',
              details: summary,
            },
            ...(item.auditHistory || []),
          ],
        });
      })
    );
    logActivity('clinical_notes', 'blue', 'Medical record updated', `${id} · ${summary}`);
    showToast('Medical history updated.');
  };

  const addPatientDocument = (patientId, docEntry) => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nowIso = new Date().toISOString();
    const record = {
      id: `DOC-${Date.now()}`,
      uploadDate: nowIso.slice(0, 10),
      uploadedBy: actor,
      ...docEntry,
    };

    setPatients((prev) =>
      prev.map((item) => {
        if (item.id !== patientId) return item;
        return normalizePatientRecord({
          ...item,
          documents: [record, ...(item.documents || [])],
          updatedAt: nowIso,
          auditHistory: [
            {
              id: `PAT-AUD-${Date.now()}`,
              timestamp: nowIso,
              actor,
              action: 'Document Uploaded',
              details: `${record.category}: ${record.name}`,
            },
            ...(item.auditHistory || []),
          ],
        });
      })
    );
    logActivity('upload_file', 'purple', 'Patient document uploaded', `${docEntry.name}`);
    showToast(`Document "${docEntry.name}" uploaded securely.`);
    return record;
  };

  const replacePatientDocument = (patientId, docId, docEntry) => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nowIso = new Date().toISOString();

    setPatients((prev) =>
      prev.map((item) => {
        if (item.id !== patientId) return item;
        const nextDocs = (item.documents || []).map((d) =>
          d.id === docId
            ? {
                ...d,
                ...docEntry,
                uploadDate: nowIso.slice(0, 10),
                uploadedBy: actor,
              }
            : d
        );
        return normalizePatientRecord({
          ...item,
          documents: nextDocs,
          updatedAt: nowIso,
          auditHistory: [
            {
              id: `PAT-AUD-${Date.now()}`,
              timestamp: nowIso,
              actor,
              action: 'Document Replaced',
              details: `${docEntry.category}: ${docEntry.name}`,
            },
            ...(item.auditHistory || []),
          ],
        });
      })
    );
    showToast('Patient document replaced.');
  };

  const removePatientDocument = (patientId, docId, docName = 'Document') => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nowIso = new Date().toISOString();

    setPatients((prev) =>
      prev.map((item) => {
        if (item.id !== patientId) return item;
        return normalizePatientRecord({
          ...item,
          documents: (item.documents || []).filter((d) => d.id !== docId),
          updatedAt: nowIso,
          auditHistory: [
            {
              id: `PAT-AUD-${Date.now()}`,
              timestamp: nowIso,
              actor,
              action: 'Document Removed',
              details: docName,
            },
            ...(item.auditHistory || []),
          ],
        });
      })
    );
    showToast('Document removed.', 'info');
  };

  const deletePatient = (id) => togglePatientStatus(id, 'Deactivated via directory');

  const addDoctor = (doctor) => {
    const ids = generateNextDoctorIds(doctors);
    const nowIso = new Date().toISOString();
    const newDoc = normalizeDoctorRecord({
      ...doctor,
      id: ids.id,
      doctorId: ids.doctorId,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    setDoctors((prev) => [newDoc, ...prev]);
    logActivity(
      'stethoscope',
      'teal',
      newDoc.isDraft ? 'Doctor draft saved' : 'Doctor added to roster',
      `${newDoc.name} (${newDoc.doctorId})`
    );
    showToast(
      newDoc.isDraft
        ? `Doctor draft ${newDoc.doctorId} saved.`
        : `${newDoc.name} (${newDoc.doctorId}) registered successfully!`
    );
    return newDoc;
  };

  const updateDoctor = (id, updates, message = 'Doctor profile updated.') => {
    const nowIso = new Date().toISOString();
    let updatedDoc = null;
    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        updatedDoc = normalizeDoctorRecord({
          ...item,
          ...updates,
          id: item.id,
          doctorId: item.doctorId,
          updatedAt: nowIso,
        });
        return updatedDoc;
      })
    );
    logActivity('stethoscope', 'blue', 'Doctor profile updated', updates.name || id);
    showToast(message);
    return updatedDoc;
  };

  const toggleDoctorStatus = (id, nextStatusOverride = null) => {
    let targetName = '';
    let resolvedStatus = '';
    const nowIso = new Date().toISOString();

    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        targetName = item.name;
        const currentEmp = item.employmentInfo?.status || (item.active ? 'Active' : 'Inactive');
        resolvedStatus =
          nextStatusOverride || (currentEmp === 'Inactive' ? 'Active' : 'Inactive');
        return normalizeDoctorRecord({
          ...item,
          active: resolvedStatus !== 'Inactive',
          availability:
            resolvedStatus === 'Inactive'
              ? 'Inactive'
              : resolvedStatus === 'On Leave'
              ? 'On Leave'
              : 'Available',
          employmentInfo: {
            ...(item.employmentInfo || {}),
            status: resolvedStatus,
          },
          updatedAt: nowIso,
        });
      })
    );
    logActivity(
      resolvedStatus === 'Inactive' ? 'person_off' : 'check_circle',
      resolvedStatus === 'Inactive' ? 'amber' : 'teal',
      `Doctor marked ${resolvedStatus}`,
      targetName || id
    );
    showToast(
      `${targetName || id} is now ${resolvedStatus}.`,
      resolvedStatus === 'Inactive' ? 'info' : 'success'
    );
  };

  const toggleDoctorActive = (id) => toggleDoctorStatus(id);

  const updateDoctorSchedule = (id, scheduleUpdates, slotMinutes) => {
    const nowIso = new Date().toISOString();
    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const mergedSched = {
          ...(item.schedule || {}),
          ...scheduleUpdates,
        };
        if (mergedSched.weeklyAvailability) {
          mergedSched.workingDays = summarizeWeeklySchedule(
            mergedSched.weeklyAvailability
          );
        }
        return normalizeDoctorRecord({
          ...item,
          consultationInfo: slotMinutes
            ? { ...(item.consultationInfo || {}), consultationDuration: Number(slotMinutes) }
            : item.consultationInfo,
          schedule: mergedSched,
          updatedAt: nowIso,
        });
      })
    );
    logActivity('calendar_month', 'blue', 'Doctor schedule updated', id);
    showToast('Doctor consultation schedule updated.');
  };

  const addDoctorLeave = (doctorId, leaveInput) => {
    const nowIso = new Date().toISOString();
    const leaveRecord = {
      id: `LV-${Date.now()}`,
      createdAt: nowIso,
      ...leaveInput,
    };

    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== doctorId) return item;
        const nextLeaves = [leaveRecord, ...(item.schedule?.leavePeriods || [])];
        return normalizeDoctorRecord({
          ...item,
          schedule: {
            ...(item.schedule || {}),
            leavePeriods: nextLeaves,
          },
          updatedAt: nowIso,
        });
      })
    );
    logActivity('event_busy', 'amber', 'Doctor leave recorded', `${leaveInput.type} (${leaveInput.startDate})`);
    showToast('Leave record added.');
    return leaveRecord;
  };

  const updateDoctorLeaveStatus = (doctorId, leaveId, nextStatus) => {
    const nowIso = new Date().toISOString();
    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== doctorId) return item;
        const nextLeaves = (item.schedule?.leavePeriods || []).map((lv) =>
          lv.id === leaveId ? { ...lv, status: nextStatus } : lv
        );
        return normalizeDoctorRecord({
          ...item,
          schedule: {
            ...(item.schedule || {}),
            leavePeriods: nextLeaves,
          },
          updatedAt: nowIso,
        });
      })
    );
    showToast(`Leave marked as ${nextStatus}.`, nextStatus === 'Approved' ? 'info' : 'success');
  };

  const removeDoctorLeave = (doctorId, leaveId) => {
    const nowIso = new Date().toISOString();
    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== doctorId) return item;
        return normalizeDoctorRecord({
          ...item,
          schedule: {
            ...(item.schedule || {}),
            leavePeriods: (item.schedule?.leavePeriods || []).filter(
              (lv) => lv.id !== leaveId
            ),
          },
          updatedAt: nowIso,
        });
      })
    );
    showToast('Leave entry removed.', 'info');
  };

  const addDoctorDocument = (doctorId, docEntry) => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nowIso = new Date().toISOString();
    const record = {
      id: `DOC-FILE-${Date.now()}`,
      uploadDate: nowIso.slice(0, 10),
      uploadedBy: actor,
      verificationStatus: 'Pending',
      ...docEntry,
    };

    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== doctorId) return item;
        return normalizeDoctorRecord({
          ...item,
          documents: [record, ...(item.documents || [])],
          updatedAt: nowIso,
        });
      })
    );
    logActivity('upload_file', 'purple', 'Doctor credential uploaded', docEntry.name);
    showToast(`Document "${docEntry.name}" uploaded.`);
    return record;
  };

  const replaceDoctorDocument = (doctorId, docId, docEntry) => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nowIso = new Date().toISOString();
    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== doctorId) return item;
        const nextDocs = (item.documents || []).map((d) =>
          d.id === docId
            ? {
                ...d,
                ...docEntry,
                uploadDate: nowIso.slice(0, 10),
                uploadedBy: actor,
                verificationStatus: 'Pending',
              }
            : d
        );
        return normalizeDoctorRecord({
          ...item,
          documents: nextDocs,
          updatedAt: nowIso,
        });
      })
    );
    showToast('Doctor document replaced.');
  };

  const updateDoctorDocumentVerification = (doctorId, docId, verificationStatus) => {
    const nowIso = new Date().toISOString();
    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== doctorId) return item;
        const nextDocs = (item.documents || []).map((d) =>
          d.id === docId ? { ...d, verificationStatus } : d
        );
        return normalizeDoctorRecord({
          ...item,
          documents: nextDocs,
          updatedAt: nowIso,
        });
      })
    );
    showToast(`Document marked ${verificationStatus}.`);
  };

  const removeDoctorDocument = (doctorId, docId) => {
    const nowIso = new Date().toISOString();
    setDoctors((prev) =>
      prev.map((item) => {
        if (item.id !== doctorId) return item;
        return normalizeDoctorRecord({
          ...item,
          documents: (item.documents || []).filter((d) => d.id !== docId),
          updatedAt: nowIso,
        });
      })
    );
    showToast('Document deleted.', 'info');
  };

  const createVacancy = async (formValues, publishNow = true) => {
    const nextVacancyId = formValues.vacancyId || generateNextVacancyId(vacancies);
    const todayIso = new Date().toISOString().slice(0, 10);
    const desiredStatus = publishNow ? 'Published' : 'Draft';

    const baseRecord = normalizeVacancyRecord(
      {
        ...formValues,
        id: nextVacancyId,
        vacancyId: nextVacancyId,
        status: desiredStatus,
        published: publishNow,
        publishedDate: publishNow ? todayIso : '',
      },
      hospitalProfile
    );

    if (publishNow && !isHospitalDemoMode() && !hospitalProfile.isDemoSession && hospitalProfile.email) {
      const backendPayload = {
        name: hospitalProfile.name,
        email: hospitalProfile.email,
        address: baseRecord.location || hospitalProfile.address,
        number: Number(hospitalProfile.number) || 9876543210,
        position: baseRecord.title,
        startDate: baseRecord.startDate,
        endDate: baseRecord.closingDate || baseRecord.startDate,
        startTime: baseRecord.startTime,
        endTime: baseRecord.endTime,
        payment: Number(baseRecord.minSalary || baseRecord.payment) || 0,
      };
      try {
        const saved = await createHospitalVacancy(backendPayload);
        const synced = normalizeVacancyRecord(
          {
            ...baseRecord,
            ...saved,
            id: saved._id || nextVacancyId,
            vacancyId: nextVacancyId,
            syncMode: 'backend',
          },
          hospitalProfile
        );
        setVacancies((prev) => [synced, ...prev]);
        logActivity('work', 'blue', 'Vacancy published', `${synced.vacancyId} · ${synced.title}`);
        showToast(`Vacancy ${synced.vacancyId} published & synced.`);
        return synced;
      } catch {
        // Fall through cleanly to honest local persistence without faking backend sync
      }
    }

    setVacancies((prev) => [baseRecord, ...prev]);
    logActivity(
      'work',
      publishNow ? 'blue' : 'amber',
      publishNow ? 'Vacancy published locally' : 'Vacancy saved as draft',
      `${baseRecord.vacancyId} · ${baseRecord.title}`
    );
    showToast(
      publishNow
        ? `Vacancy ${baseRecord.vacancyId} published to portal.`
        : `Draft ${baseRecord.vacancyId} saved.`,
      publishNow ? 'success' : 'info'
    );
    return baseRecord;
  };

  const editVacancy = (id, updates) => {
    const nowIso = new Date().toISOString();
    const todayIso = nowIso.slice(0, 10);
    setVacancies((prev) =>
      prev.map((item) => {
        if (item._id !== id && item.id !== id && item.vacancyId !== id) return item;
        const nextStatus = updates.status || item.status;
        const wasDraft = item.status === 'Draft';
        const publishedDate =
          nextStatus === 'Published' && !item.publishedDate
            ? todayIso
            : updates.publishedDate ?? item.publishedDate;

        return normalizeVacancyRecord(
          {
            ...item,
            ...updates,
            // Preserve immutable vacancy identifiers and sync metadata
            id: item.id,
            _id: item._id,
            vacancyId: item.vacancyId,
            publishedDate: wasDraft && nextStatus === 'Published' ? todayIso : publishedDate,
            updatedAt: nowIso,
          },
          hospitalProfile
        );
      })
    );
    logActivity('edit_note', 'blue', 'Vacancy updated', updates.title || String(id));
    showToast('Vacancy details saved.');
  };

  const duplicateVacancy = (sourceVacancy) => {
    if (!sourceVacancy) return null;
    const nextVacancyId = generateNextVacancyId(vacancies);
    const nowIso = new Date().toISOString();
    const cloned = normalizeVacancyRecord(
      {
        ...sourceVacancy,
        _id: undefined,
        id: nextVacancyId,
        vacancyId: nextVacancyId,
        title: `${sourceVacancy.title} (Copy)`,
        position: `${sourceVacancy.title} (Copy)`,
        status: 'Draft',
        published: false,
        archived: false,
        publishedDate: '',
        syncMode: 'local',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      hospitalProfile
    );
    setVacancies((prev) => [cloned, ...prev]);
    logActivity('content_copy', 'blue', 'Vacancy duplicated as Draft', `${cloned.vacancyId} · ${cloned.title}`);
    showToast(`Duplicated as Draft (${cloned.vacancyId}).`, 'info');
    return cloned;
  };

  const setVacancyStatus = (id, nextStatus, remarks = '') => {
    const nowIso = new Date().toISOString();
    const todayIso = nowIso.slice(0, 10);
    setVacancies((prev) =>
      prev.map((item) => {
        if (item._id !== id && item.id !== id && item.vacancyId !== id) return item;
        return normalizeVacancyRecord(
          {
            ...item,
            status: nextStatus,
            published: nextStatus === 'Published',
            archived: nextStatus === 'Archived',
            publishedDate:
              nextStatus === 'Published' && !item.publishedDate
                ? todayIso
                : item.publishedDate,
            statusRemarks: remarks || item.statusRemarks || '',
            updatedAt: nowIso,
          },
          hospitalProfile
        );
      })
    );
    logActivity('work', nextStatus === 'Published' ? 'green' : 'amber', `Vacancy marked ${nextStatus}`, String(id));
    showToast(`Vacancy marked as ${nextStatus}.`, nextStatus === 'Published' ? 'success' : 'info');
  };

  const toggleVacancyPublish = (id) => {
    const target = vacancies.find(
      (item) => item._id === id || item.id === id || item.vacancyId === id
    );
    if (!target) return;
    const nextStatus = target.status === 'Published' ? 'Draft' : 'Published';
    setVacancyStatus(id, nextStatus);
  };

  const deleteVacancy = async (id) => {
    const target = vacancies.find(
      (item) => item._id === id || item.id === id || item.vacancyId === id
    );
    if (target?.syncMode === 'backend' && target?._id) {
      try {
        await deleteHospitalVacancy(target._id);
      } catch (err) {
        console.error(err);
      }
    }
    // Never delete associated application/interview history when deleting a vacancy
    if (target) {
      setApplications((prev) =>
        prev.map((app) =>
          app.vacancyId === target.vacancyId || app.vacancyId === target.id
            ? { ...app, vacancyRemoved: true }
            : app
        )
      );
    }
    setVacancies((prev) =>
      prev.filter((item) => item._id !== id && item.id !== id && item.vacancyId !== id)
    );
    logActivity('delete', 'amber', 'Vacancy deleted (application history preserved)', target?.vacancyId || String(id));
    showToast('Vacancy removed. Candidate application history preserved.', 'info');
  };

  const submitApplicantForVacancy = (vacancy, candidateInput) => {
    const eligibility = isVacancyOpenForApplications(vacancy);
    if (!eligibility.open) {
      showToast(eligibility.reason, 'error');
      return { ok: false, error: eligibility.reason };
    }

    const duplicate = hasDuplicateApplication(
      {
        vacancyId: vacancy.vacancyId || vacancy.id,
        email: candidateInput.email,
        phone: candidateInput.phone,
      },
      applications
    );
    if (duplicate) {
      const msg = `Duplicate blocked: ${duplicate.applicantName} (${duplicate.applicationId}) has already applied to ${vacancy.vacancyId}.`;
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const nextId = generateNextApplicationId(applications);
    const nowIso = new Date().toISOString();
    const record = normalizeApplicationRecord({
      ...candidateInput,
      id: nextId,
      applicationId: nextId,
      vacancyId: vacancy.vacancyId || vacancy.id,
      vacancyTitle: vacancy.title,
      department: vacancy.department,
      appliedDate: nowIso.slice(0, 10),
      status: 'New',
      history: [
        {
          id: `HIST-${Date.now()}`,
          previousStatus: null,
          newStatus: 'New',
          timestamp: nowIso,
          actor,
          remarks: candidateInput.remarks || 'Application logged via Recruitment Desk.',
        },
      ],
    });

    setApplications((prev) => [record, ...prev]);
    logActivity('person_add', 'blue', 'New candidate application', `${record.applicantName} · ${vacancy.vacancyId}`);
    showToast(`Application ${record.applicationId} added for ${record.applicantName}.`);
    return { ok: true, application: record };
  };

  const transitionApplicant = (applicationId, nextStatus, remarks = '') => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    let updatedApp = null;
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== applicationId && app.applicationId !== applicationId) return app;
        updatedApp = transitionApplicationStatus(app, nextStatus, actor, remarks);
        return updatedApp;
      })
    );
    if (updatedApp) {
      logActivity(
        'how_to_reg',
        nextStatus === 'Selected' ? 'green' : nextStatus === 'Rejected' ? 'amber' : 'blue',
        `Applicant ${nextStatus}`,
        `${updatedApp.applicantName} · ${updatedApp.vacancyId}`
      );
      showToast(
        `${updatedApp.applicantName} moved to ${nextStatus}.`,
        nextStatus === 'Rejected' ? 'info' : 'success'
      );
    }
    return updatedApp;
  };

  // Backward-compatible wrapper
  const updateApplicantStatus = (vacancyId, applicantId, status) => {
    transitionApplicant(applicantId, status);
  };

  const scheduleInterview = (applicant, vacancy, interviewInput) => {
    if (!applicant) return null;
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    const record = createInterviewRecord(
      {
        ...interviewInput,
        applicationId: applicant.applicationId || applicant.id,
        applicantName: applicant.applicantName,
        vacancyId: vacancy?.vacancyId || applicant.vacancyId,
        vacancyTitle: vacancy?.title || applicant.vacancyTitle,
      },
      interviews
    );
    setInterviews((prev) => [record, ...prev]);

    const remarks = `Scheduled ${record.interviewType} interview (${record.interviewId}) on ${record.date} (${record.startTime}–${record.endTime}) with ${record.interviewerName}. Notification confirmation recorded for future backend email/SMS dispatch.`;
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicant.id || app.applicationId === applicant.applicationId
          ? transitionApplicationStatus(app, 'Interview Scheduled', actor, remarks)
          : app
      )
    );

    logActivity(
      'event_available',
      'purple',
      'Interview scheduled',
      `${record.applicantName} · ${record.interviewType} (${record.date})`
    );
    showToast(`Interview ${record.interviewId} scheduled! Frontend confirmation logged for notification service.`);
    return record;
  };

  const rescheduleInterview = (interviewId, updates) => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    let updated = null;
    setInterviews((prev) =>
      prev.map((item) => {
        if (item.id !== interviewId && item.interviewId !== interviewId) return item;
        updated = rescheduleInterviewRecord(item, updates);
        return updated;
      })
    );
    if (updated) {
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== updated.applicationId && app.applicationId !== updated.applicationId) {
            return app;
          }
          const remarks = `Interview ${updated.interviewId} rescheduled to ${updated.date} (${updated.startTime}–${updated.endTime}). Frontend update confirmation recorded.`;
          return transitionApplicationStatus(app, 'Interview Scheduled', actor, remarks);
        })
      );
      logActivity('edit_calendar', 'blue', 'Interview rescheduled', `${updated.applicantName} · ${updated.date}`);
      showToast(`Interview ${updated.interviewId} rescheduled.`);
    }
    return updated;
  };

  const cancelInterview = (interviewId, reason = '') => {
    const actor = hospitalProfile.adminName || 'Hospital Admin';
    let cancelled = null;
    setInterviews((prev) =>
      prev.map((item) => {
        if (item.id !== interviewId && item.interviewId !== interviewId) return item;
        cancelled = cancelInterviewRecord(item, reason);
        return cancelled;
      })
    );
    if (cancelled) {
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== cancelled.applicationId && app.applicationId !== cancelled.applicationId) {
            return app;
          }
          const entry = {
            id: `HIST-${Date.now()}`,
            previousStatus: app.status,
            newStatus: 'Shortlisted',
            timestamp: new Date().toISOString(),
            actor,
            remarks: `Interview ${cancelled.interviewId} cancelled (${reason || 'Admin action'}). Candidate returned to Shortlisted.`,
          };
          return normalizeApplicationRecord({
            ...app,
            status: 'Shortlisted',
            history: [...(app.history || []), entry],
          });
        })
      );
      logActivity('event_busy', 'amber', 'Interview cancelled', `${cancelled.applicantName} · ${cancelled.interviewId}`);
      showToast(`Interview ${cancelled.interviewId} cancelled.`, 'info');
    }
    return cancelled;
  };

  const generateReport = (reportInput) => {
    const newReport = {
      id: `RPT-${Math.floor(400 + Math.random() * 500)}`,
      date: new Date().toISOString().slice(0, 10),
      generatedBy: hospitalProfile.adminName || 'Hospital Admin',
      status: 'Ready',
      ...reportInput,
    };
    setReports((prev) => [newReport, ...prev]);
    logActivity('description', 'purple', 'Report generated', reportInput.title);
    showToast('Hospital report generated!');
  };

  const logSecurityEvent = useCallback(
    (type, detail) => {
      setSecurityEvents((prev) => [
        {
          id: `SEC-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          type,
          detail,
          timestamp: new Date().toISOString(),
          actor: hospitalProfile.adminName || 'Hospital Admin',
        },
        ...prev.slice(0, 29),
      ]);
    },
    [hospitalProfile.adminName]
  );

  const updateSettings = async (updates) => {
    const merged = normalizeSettingsState(
      { ...settings, ...updates },
      hospitalProfile
    );
    await savePersistedSettings(merged);
    setSettings(merged);
    showToast('Preferences saved successfully!');
    return merged;
  };

  const saveSettingsBundle = async (nextSettings, nextHospitalProfile = null) => {
    const normalizedSettings = normalizeSettingsState(
      {
        ...nextSettings,
        emailAlerts: Boolean(nextSettings.notifications?.channels?.email),
        smsAlerts: Boolean(nextSettings.notifications?.channels?.sms),
        twoFactorAuth: Boolean(nextSettings.security?.twoFactorEnabled),
        sessionTimeout: nextSettings.security?.sessionTimeout || '30',
        workingDays: nextSettings.appointments?.workingDays || 'Mon – Sat',
      },
      nextHospitalProfile || hospitalProfile
    );

    await savePersistedSettings(normalizedSettings);
    setSettings(normalizedSettings);

    if (nextHospitalProfile) {
      const nextProf = {
        ...hospitalProfile,
        ...nextHospitalProfile,
        adminName: normalizedSettings.account?.fullName || nextHospitalProfile.adminName || hospitalProfile.adminName,
        adminEmail: normalizedSettings.account?.email || nextHospitalProfile.adminEmail || hospitalProfile.adminEmail,
        adminNumber: normalizedSettings.account?.phone || nextHospitalProfile.adminNumber || hospitalProfile.adminNumber,
      };
      await saveHospitalProfileData(nextProf);
      setHospitalProfile(nextProf);
    }

    logSecurityEvent('Profile Update', 'Hospital portal configuration updated and persisted.');
    logActivity('settings', 'blue', 'Settings saved', 'Portal configuration updated');
    showToast('Settings saved successfully!');
    return normalizedSettings;
  };

  const createPortalUser = (userInput) => {
    const dup = portalUsers.find(
      (u) => u.email.toLowerCase() === userInput.email.trim().toLowerCase()
    );
    if (dup) {
      showToast(`A user with email ${userInput.email} already exists.`, 'error');
      return null;
    }
    const record = createPortalUserRecord(userInput, portalUsers);
    setPortalUsers((prev) => [record, ...prev]);
    logSecurityEvent('Permission Changes', `Added dev user record ${record.fullName} (${record.role})`);
    showToast(`${record.fullName} added to dev directory (email invite requires backend relay).`, 'info');
    return record;
  };

  const updatePortalUser = (userId, updates) => {
    setPortalUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...updates } : u))
    );
    logSecurityEvent('Permission Changes', `Updated portal user ${userId}`);
    showToast('User details updated.');
  };

  const togglePortalUserStatus = (userId) => {
    setPortalUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const nextStatus = u.status === 'Active' ? 'Inactive' : 'Active';
        return { ...u, status: nextStatus };
      })
    );
    logSecurityEvent('Permission Changes', `Toggled activation state for user ${userId}`);
    showToast('User status updated.', 'info');
  };

  const removePortalUser = (userId) => {
    setPortalUsers((prev) => prev.filter((u) => u.id !== userId));
    logSecurityEvent('Permission Changes', `Removed portal user ${userId}`);
    showToast('User removed from portal directory.', 'info');
  };

  const saveRole = (roleInput) => {
    setRoles((prev) => {
      const exists = prev.some((r) => r.id === roleInput.id);
      if (exists) {
        return prev.map((r) => (r.id === roleInput.id ? roleInput : r));
      }
      return [...prev, roleInput];
    });
    logSecurityEvent('Permission Changes', `Saved role matrix: ${roleInput.name}`);
    showToast(`Role "${roleInput.name}" permissions updated.`);
  };

  const duplicateRole = (sourceRole) => {
    const cloned = {
      ...sourceRole,
      id: `role-${Date.now()}`,
      name: `${sourceRole.name} (Copy)`,
      isSystemProtected: false,
      permissions: JSON.parse(JSON.stringify(sourceRole.permissions)),
    };
    setRoles((prev) => [...prev, cloned]);
    showToast(`Duplicated role as "${cloned.name}".`, 'info');
    return cloned;
  };

  const deleteRole = (roleId) => {
    const target = roles.find((r) => r.id === roleId);
    if (target?.isSystemProtected) {
      showToast('System protected roles cannot be deleted.', 'error');
      return;
    }
    setRoles((prev) => prev.filter((r) => r.id !== roleId));
    logSecurityEvent('Permission Changes', `Deleted custom role ${target?.name || roleId}`);
    showToast('Custom role removed.', 'info');
  };

  const configureIntegration = (id, config) => {
    setIntegrations((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: config.connectNow ? 'Configured (Dev Mode)' : item.status,
              endpointHint: config.endpointHint || item.endpointHint,
              hasStoredSecret: Boolean(config.secretInput || item.hasStoredSecret),
            }
          : item
      )
    );
    logSecurityEvent('Profile Update', `Updated integration settings for ${id}`);
    showToast('Integration metadata saved safely (credentials masked).', 'info');
  };

  const disconnectIntegration = (id) => {
    setIntegrations((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: 'Not Configured', endpointHint: '', hasStoredSecret: false }
          : item
      )
    );
    logSecurityEvent('Permission Changes', `Disconnected integration ${id}`);
    showToast('Integration disconnected.', 'info');
  };

  const addSupportTicket = async (ticketInput) => {
    await new Promise((resolve) => setTimeout(resolve, 240));
    const newTicket = createSupportTicketRecord(ticketInput, tickets, hospitalProfile);
    setTickets((prev) => [newTicket, ...prev]);
    logActivity('support_agent', 'blue', 'Support ticket logged', `${newTicket.ticketId} · ${newTicket.subject}`);
    showToast(`Ticket ${newTicket.ticketId} submitted to local support queue.`);
    return newTicket;
  };

  const replyToSupportTicket = async (ticketId, body, attachments = []) => {
    await new Promise((resolve) => setTimeout(resolve, 180));
    const nowIso = new Date().toISOString();
    const todayIso = nowIso.slice(0, 10);
    const senderName = hospitalProfile.adminName || 'Hospital Administrator';
    const senderEmail = hospitalProfile.adminEmail || hospitalProfile.email || '';

    const message = {
      id: `MSG-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      senderName,
      senderEmail,
      senderRole: 'Administrator',
      timestamp: nowIso,
      body: body.trim(),
      attachments,
    };

    setTickets((prev) =>
      prev.map((t) => {
        if (t.ticketId !== ticketId && t.id !== ticketId) return t;
        return {
          ...t,
          lastUpdated: todayIso,
          conversations: [...(t.conversations || []), message],
        };
      })
    );
    showToast(`Reply logged on ${ticketId}.`);
    return message;
  };

  const addTicketAttachment = (ticketId, attachment) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    setTickets((prev) =>
      prev.map((t) => {
        if (t.ticketId !== ticketId && t.id !== ticketId) return t;
        return {
          ...t,
          lastUpdated: todayIso,
          attachments: [...(t.attachments || []), attachment],
        };
      })
    );
    showToast(`Attachment "${attachment.name}" added to ${ticketId}.`);
  };

  const closeSupportTicket = (ticketId) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    setTickets((prev) =>
      prev.map((t) =>
        t.ticketId === ticketId || t.id === ticketId
          ? { ...t, status: 'Closed', lastUpdated: todayIso }
          : t
      )
    );
    logActivity('task_alt', 'green', 'Support ticket closed', ticketId);
    showToast(`Ticket ${ticketId} marked Closed.`, 'info');
  };

  const updateSupportContactConfig = (nextConfig) => {
    const saved = saveSupportContactConfig(nextConfig);
    setSupportContactConfig(saved);
    showToast('Support contact configuration updated.');
    return saved;
  };

  const submitSupportFeedback = (feedbackInput) => {
    const entry = saveSupportFeedbackRecord(feedbackInput);
    logActivity('rate_review', 'purple', 'Portal feedback submitted', `Rating ${entry.rating}/5`);
    showToast('Thank you! Feedback recorded cleanly.');
    return entry;
  };

  const updateWardsBeds = (updatedWards) => {
    const availableTotal = updatedWards.reduce(
      (sum, w) => sum + Number(w.available || 0),
      0
    );
    const totalCount = updatedWards.reduce(
      (sum, w) => sum + Number(w.total || 0),
      0
    );
    setBedStats({
      totalBeds: totalCount,
      availableBeds: availableTotal,
      wards: updatedWards,
    });
    logActivity(
      'bed',
      'amber',
      'Bed status updated',
      `${availableTotal} Beds Available`
    );
    showToast('Bed availability updated!');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const logout = () => {
    clearHospitalSession();
  };

  return (
    <HospitalContext.Provider
      value={{
        hospitalProfile,
        updateProfile,
        appointments,
        addAppointment,
        updateAppointment,
        changeAppointmentStatus,
        rescheduleAppointment,
        cancelAppointment,
        patients,
        addPatient,
        updatePatient,
        togglePatientStatus,
        updatePatientMedicalHistory,
        addPatientDocument,
        replacePatientDocument,
        removePatientDocument,
        deletePatient,
        doctors,
        addDoctor,
        updateDoctor,
        toggleDoctorStatus,
        toggleDoctorActive,
        updateDoctorSchedule,
        addDoctorLeave,
        updateDoctorLeaveStatus,
        removeDoctorLeave,
        addDoctorDocument,
        replaceDoctorDocument,
        updateDoctorDocumentVerification,
        removeDoctorDocument,
        vacancies,
        vacanciesLoading,
        vacanciesError,
        applications,
        interviews,
        loadVacancies,
        createVacancy,
        editVacancy,
        duplicateVacancy,
        setVacancyStatus,
        deleteVacancy,
        toggleVacancyPublish,
        submitApplicantForVacancy,
        transitionApplicant,
        updateApplicantStatus,
        scheduleInterview,
        rescheduleInterview,
        cancelInterview,
        reports,
        generateReport,
        transactions,
        activities,
        bedStats,
        updateWardsBeds,
        settings,
        updateSettings,
        saveSettingsBundle,
        portalUsers,
        roles,
        integrations,
        securityEvents,
        logSecurityEvent,
        createPortalUser,
        updatePortalUser,
        togglePortalUserStatus,
        removePortalUser,
        saveRole,
        duplicateRole,
        deleteRole,
        configureIntegration,
        disconnectIntegration,
        tickets,
        addSupportTicket,
        replyToSupportTicket,
        addTicketAttachment,
        closeSupportTicket,
        supportContactConfig,
        updateSupportContactConfig,
        submitSupportFeedback,
        notifications,
        markAllNotificationsRead,
        messages,
        toasts,
        showToast,
        removeToast,
        logout,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
};
