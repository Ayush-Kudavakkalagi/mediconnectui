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
  initialApplicantsByVacancy,
  initialReports,
  initialSupportTickets,
} from '../../shared/services/mockHospitalData';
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
  const [vacancies, setVacancies] = useState([]);
  const [vacanciesLoading, setVacanciesLoading] = useState(false);
  const [vacanciesError, setVacanciesError] = useState('');
  const [reports, setReports] = useState(initialReports);
  const [activities, setActivities] = useState(initialActivities);
  const [tickets, setTickets] = useState(initialSupportTickets);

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

  const [settings, setSettings] = useState({
    emailAlerts: true,
    smsAlerts: true,
    vacancyAlerts: true,
    twoFactorAuth: false,
    autoApproveVerified: false,
    sessionTimeout: '30',
    defaultShiftHours: '8 Hours',
    workingDays: 'Mon – Sat',
  });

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
    if (!email) return;
    setVacanciesLoading(true);
    setVacanciesError('');
    try {
      const apiRows = await fetchHospitalVacancies(email);
      const enriched = (Array.isArray(apiRows) ? apiRows : []).map((row) => ({
        ...row,
        id: row._id,
        specialization: row.specialization || row.position,
        qualifications: row.qualifications || 'MBBS / MD Verified',
        experience: row.experience || '2+ Years',
        openings: row.openings || 1,
        location: row.location || row.address || hospitalProfile.city,
        deadline: row.deadline || row.endDate,
        description:
          row.description ||
          `Immediate opening for ${row.position} at ${row.name}.`,
        published: row.published !== undefined ? row.published : true,
        applicants: row.accepted
          ? [
              {
                id: `ACC-${row._id}`,
                name: row.acceptedByName || 'Accepted Doctor',
                email: row.acceptedByEmail || '',
                phone: row.acceptedByNumber || '',
                specialization: row.position,
                experience: 'Verified Physician',
                qualification: 'Registered on MediConnect',
                status: 'Accepted',
              },
            ]
          : initialApplicantsByVacancy,
      }));
      setVacancies(enriched);
    } catch (err) {
      if (isHospitalDemoMode() || hospitalProfile.isDemoSession) {
        setVacancies([
          {
            id: 'demo-vac-1',
            position: 'Cardiologist',
            specialization: 'Interventional Cardiology',
            qualifications: 'MBBS, MD, DM (Cardiology)',
            experience: '4+ Years',
            startDate: '2026-12-08',
            endDate: '2026-12-10',
            startTime: '09:00',
            endTime: '17:00',
            payment: 15000,
            openings: 2,
            location: hospitalProfile.address || hospitalProfile.city,
            deadline: '2026-12-07',
            description: 'Cardiac ICU & outpatient consultation coverage.',
            published: true,
            accepted: false,
            applicants: initialApplicantsByVacancy,
          },
          {
            id: 'demo-vac-2',
            position: 'General Practitioner',
            specialization: 'Emergency & OPD Care',
            qualifications: 'MBBS, DNB Family Medicine',
            experience: '2+ Years',
            startDate: '2026-12-09',
            endDate: '2026-12-11',
            startTime: '14:00',
            endTime: '22:00',
            payment: 9500,
            openings: 1,
            location: hospitalProfile.address || hospitalProfile.city,
            deadline: '2026-12-08',
            description: 'Evening OPD triage and inpatient ward support.',
            published: true,
            accepted: false,
            applicants: initialApplicantsByVacancy,
          },
        ]);
      } else {
        setVacanciesError(err.message || 'Unable to load vacancies from server');
      }
    } finally {
      setVacanciesLoading(false);
    }
  }, [hospitalProfile.email, hospitalProfile.city, hospitalProfile.address, hospitalProfile.isDemoSession]);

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

  const createVacancy = async (formValues) => {
    const backendPayload = {
      name: hospitalProfile.name,
      email: hospitalProfile.email,
      address: formValues.location || hospitalProfile.address,
      number: Number(hospitalProfile.number) || 9876543210,
      position: formValues.position,
      startDate: formValues.startDate,
      endDate: formValues.endDate,
      startTime: formValues.startTime,
      endTime: formValues.endTime,
      payment: Number(formValues.payment) || 0,
    };

    try {
      const saved = await createHospitalVacancy(backendPayload);
      const enriched = {
        ...saved,
        ...formValues,
        id: saved._id,
        published: true,
        accepted: false,
        applicants: initialApplicantsByVacancy,
      };
      setVacancies((prev) => [enriched, ...prev]);
      logActivity('work', 'blue', 'New vacancy published', formValues.position);
      showToast('Vacancy posted successfully!');
    } catch {
      const localVacancy = {
        ...backendPayload,
        ...formValues,
        _id: `local-${Date.now()}`,
        id: `local-${Date.now()}`,
        published: true,
        accepted: false,
        applicants: initialApplicantsByVacancy,
      };
      setVacancies((prev) => [localVacancy, ...prev]);
      logActivity('work', 'blue', 'Vacancy saved locally', formValues.position);
      showToast('Saved vacancy locally (backend offline).', 'info');
    }
  };

  const editVacancy = (id, updates) => {
    setVacancies((prev) =>
      prev.map((item) =>
        item._id === id || item.id === id ? { ...item, ...updates } : item
      )
    );
    showToast('Vacancy updated.');
  };

  const deleteVacancy = async (id) => {
    if (!String(id).startsWith('local-')) {
      try {
        await deleteHospitalVacancy(id);
      } catch (err) {
        console.error(err);
      }
    }
    setVacancies((prev) =>
      prev.filter((item) => item._id !== id && item.id !== id)
    );
    logActivity('delete', 'amber', 'Vacancy removed', `ID ${id}`);
    showToast('Vacancy deleted.', 'info');
  };

  const toggleVacancyPublish = (id) => {
    setVacancies((prev) =>
      prev.map((item) =>
        item._id === id || item.id === id
          ? { ...item, published: !item.published }
          : item
      )
    );
    showToast('Vacancy visibility updated.', 'info');
  };

  const updateApplicantStatus = (vacancyId, applicantId, status) => {
    setVacancies((prev) =>
      prev.map((vac) => {
        if (vac._id !== vacancyId && vac.id !== vacancyId) return vac;
        return {
          ...vac,
          applicants: (vac.applicants || []).map((app) =>
            app.id === applicantId ? { ...app, status } : app
          ),
        };
      })
    );
    showToast(`Applicant marked as ${status}.`);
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

  const updateSettings = (updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    showToast('Preferences saved successfully!');
  };

  const addSupportTicket = (ticketInput) => {
    const newTicket = {
      id: `SUP-${Math.floor(900 + Math.random() * 100)}`,
      date: new Date().toISOString().slice(0, 10),
      status: 'Open',
      ...ticketInput,
    };
    setTickets((prev) => [newTicket, ...prev]);
    showToast('Support request submitted!');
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
        loadVacancies,
        createVacancy,
        editVacancy,
        deleteVacancy,
        toggleVacancyPublish,
        updateApplicantStatus,
        reports,
        generateReport,
        activities,
        bedStats,
        updateWardsBeds,
        settings,
        updateSettings,
        tickets,
        addSupportTicket,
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
