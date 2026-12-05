/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DoctorContext } from './doctorContextInstance';
import { clearDoctorSession } from '../../shared/utils/auth';
import { useToast } from '../../shared/hooks/useToast';
import { getTodayIsoDate } from '../../shared/services/hospitalDoctorService';
import {
  getDoctorTodayScheduleMeta,
  loadDoctorWorkspaceBundle,
  persistAcknowledgeHandoff,
  persistBriefReviewed,
  persistCreateDoctorAppointment,
  persistDoctorAppointmentTransition,
  persistDoctorAvailabilityStatus,
  persistFollowUpContacted,
  persistLabReview,
  persistRescheduleDoctorAppointment,
  persistSignClinicalNote,
  persistUpdateDoctorAppointment,
} from '../services/doctorDataService';

export const DoctorProvider = ({ children }) => {
  const { toasts, showToast, removeToast } = useToast();
  const [bundle, setBundle] = useState(() => loadDoctorWorkspaceBundle());
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [notificationsRead, setNotificationsRead] = useState(false);

  const refreshWorkspace = useCallback(() => {
    setIsLoading(true);
    setLoadError('');
    try {
      setBundle(loadDoctorWorkspaceBundle());
    } catch (err) {
      const msg = err?.message || 'Unable to load doctor clinical workspace.';
      setLoadError(msg);
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const handleStorageSync = (e) => {
      if (
        e.key === 'mediconnect_hospital_appointments_v2' ||
        e.key === 'mediconnect_hospital_patients_v2' ||
        e.key === 'mediconnect_hospital_doctors_v2'
      ) {
        setBundle(loadDoctorWorkspaceBundle());
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const {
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
  } = bundle;

  const matchesDoctor = useCallback(
    (recordDoctorId, recordDoctorName) => {
      if (!activeDoctor) return false;
      if (recordDoctorId && activeDoctor.id && recordDoctorId === activeDoctor.id) {
        return true;
      }
      if (
        recordDoctorName &&
        activeDoctor.name &&
        String(recordDoctorName).trim().toLowerCase() ===
          String(activeDoctor.name).trim().toLowerCase()
      ) {
        return true;
      }
      return false;
    },
    [activeDoctor]
  );

  const doctorAppointments = useMemo(
    () =>
      appointments.filter((appt) =>
        matchesDoctor(appt.doctorId, appt.doctorName)
      ),
    [appointments, matchesDoctor]
  );

  const doctorPatients = useMemo(() => {
    const linkedIds = new Set(doctorAppointments.map((a) => a.patientId).filter(Boolean));
    return patients.filter(
      (pat) =>
        (activeDoctor?.id && pat.medicalInfo?.primaryDoctorId === activeDoctor.id) ||
        linkedIds.has(pat.id) ||
        linkedIds.has(pat.patientId)
    );
  }, [patients, doctorAppointments, activeDoctor]);

  const doctorPatientIds = useMemo(
    () => new Set(doctorPatients.map((p) => p.id)),
    [doctorPatients]
  );

  const doctorLabs = useMemo(
    () =>
      labs.filter(
        (lab) =>
          matchesDoctor(lab.doctorId, '') || doctorPatientIds.has(lab.patientId)
      ),
    [labs, matchesDoctor, doctorPatientIds]
  );

  const doctorNotes = useMemo(
    () =>
      notes.filter(
        (note) =>
          matchesDoctor(note.doctorId, '') || doctorPatientIds.has(note.patientId)
      ),
    [notes, matchesDoctor, doctorPatientIds]
  );

  const doctorHandoffs = useMemo(
    () =>
      handoffs.filter(
        (h) => matchesDoctor(h.doctorId, '') || doctorPatientIds.has(h.patientId)
      ),
    [handoffs, matchesDoctor, doctorPatientIds]
  );

  const todayIso = getTodayIsoDate();

  const todayAppointments = useMemo(
    () =>
      doctorAppointments.filter(
        (a) => (a.appointmentDate || a.date) === todayIso
      ),
    [doctorAppointments, todayIso]
  );

  const effectiveSelectedPatientId = useMemo(() => {
    if (selectedPatientId && doctorPatients.some((p) => p.id === selectedPatientId)) {
      return selectedPatientId;
    }
    const waitingOrActive = todayAppointments.find((a) =>
      ['In Consultation', 'Checked In', 'Confirmed', 'Scheduled'].includes(a.status)
    );
    if (waitingOrActive?.patientId) return waitingOrActive.patientId;
    return doctorPatients[0]?.id || '';
  }, [selectedPatientId, doctorPatients, todayAppointments]);

  const scheduleMeta = useMemo(
    () => getDoctorTodayScheduleMeta(activeDoctor),
    [activeDoctor]
  );

  const notifications = useMemo(() => {
    const items = [];
    const unreviewedCount = doctorLabs.filter((l) => !l.reviewed).length;
    if (unreviewedCount > 0) {
      items.push({
        id: 'DN-LAB',
        text: `${unreviewedCount} lab report${unreviewedCount > 1 ? 's' : ''} awaiting physician sign-off.`,
        time: 'Today',
        unread: !notificationsRead,
      });
    }
    const waiting = todayAppointments.filter((a) => a.status === 'Checked In').length;
    if (waiting > 0) {
      items.push({
        id: 'DN-WAIT',
        text: `${waiting} patient${waiting > 1 ? 's' : ''} checked in and waiting in OPD queue.`,
        time: 'Live Queue',
        unread: !notificationsRead,
      });
    }
    const pendingHandoffs = doctorHandoffs.filter((h) => h.status !== 'Coordinated').length;
    if (pendingHandoffs > 0) {
      items.push({
        id: 'DN-HND',
        text: `${pendingHandoffs} care coordination handoff${pendingHandoffs > 1 ? 's' : ''} pending acknowledgement.`,
        time: 'Care Team',
        unread: !notificationsRead,
      });
    }
    return items;
  }, [doctorLabs, todayAppointments, doctorHandoffs, notificationsRead]);

  const markAllNotificationsRead = useCallback(() => {
    setNotificationsRead(true);
    showToast('Clinical notifications marked as read.', 'info');
  }, [showToast]);

  const updateAppointmentStatus = useCallback(
    (appointmentId, nextStatus, note = '') => {
      try {
        const updated = persistDoctorAppointmentTransition(
          bundle.appointments,
          appointmentId,
          nextStatus,
          note,
          activeDoctor?.name
        );
        setBundle((prev) => ({ ...prev, appointments: updated }));
        showToast(`Appointment updated to "${nextStatus}".`);
        return { ok: true };
      } catch (err) {
        const msg = err?.message || 'Unable to update appointment status.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
    },
    [bundle.appointments, activeDoctor, showToast]
  );

  const createDoctorAppointment = useCallback(
    (payload) => {
      try {
        const { appointments: updated, created } = persistCreateDoctorAppointment(
          bundle.appointments,
          payload,
          activeDoctor
        );
        setBundle((prev) => ({ ...prev, appointments: updated }));
        showToast(
          `Appointment ${created.appointmentNumber} created for ${created.patientName}.`
        );
        return { ok: true, appointment: created };
      } catch (err) {
        const msg = err?.message || 'Failed to create appointment.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
    },
    [bundle.appointments, activeDoctor, showToast]
  );

  const rescheduleDoctorAppointment = useCallback(
    (appointmentId, schedulePayload) => {
      try {
        const { appointments: updated, updatedRecord } =
          persistRescheduleDoctorAppointment(
            bundle.appointments,
            appointmentId,
            schedulePayload,
            activeDoctor
          );
        setBundle((prev) => ({ ...prev, appointments: updated }));
        showToast(
          `Appointment ${updatedRecord.appointmentNumber || updatedRecord.id} rescheduled.`
        );
        return { ok: true, appointment: updatedRecord };
      } catch (err) {
        const msg = err?.message || 'Unable to reschedule appointment.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
    },
    [bundle.appointments, activeDoctor, showToast]
  );

  const updateDoctorAppointment = useCallback(
    (appointmentId, updates) => {
      try {
        const { appointments: updated, updatedRecord } = persistUpdateDoctorAppointment(
          bundle.appointments,
          appointmentId,
          updates,
          activeDoctor?.name
        );
        setBundle((prev) => ({ ...prev, appointments: updated }));
        showToast('Appointment details updated.');
        return { ok: true, appointment: updatedRecord };
      } catch (err) {
        const msg = err?.message || 'Unable to update appointment.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
    },
    [bundle.appointments, activeDoctor, showToast]
  );

  const cancelDoctorAppointment = useCallback(
    (appointmentId, reason = 'Cancelled by attending physician') =>
      updateAppointmentStatus(appointmentId, 'Cancelled', reason),
    [updateAppointmentStatus]
  );

  const reviewLabResult = useCallback(
    (labId) => {
      const updated = persistLabReview(bundle.labs, labId, activeDoctor?.name);
      setBundle((prev) => ({ ...prev, labs: updated }));
      showToast('Diagnostic lab report marked as reviewed.');
    },
    [bundle.labs, activeDoctor, showToast]
  );

  const signClinicalNote = useCallback(
    (noteId) => {
      const updated = persistSignClinicalNote(bundle.notes, noteId, activeDoctor?.name);
      setBundle((prev) => ({ ...prev, notes: updated }));
      showToast('Clinical consultation note signed & locked.');
    },
    [bundle.notes, activeDoctor, showToast]
  );

  const acknowledgeHandoff = useCallback(
    (handoffId) => {
      const updated = persistAcknowledgeHandoff(
        bundle.handoffs,
        handoffId,
        activeDoctor?.name
      );
      setBundle((prev) => ({ ...prev, handoffs: updated }));
      showToast('Care handoff acknowledged.');
    },
    [bundle.handoffs, activeDoctor, showToast]
  );

  const updateAvailability = useCallback(
    (nextAvailability) => {
      const updatedDoctors = persistDoctorAvailabilityStatus(
        bundle.doctors,
        activeDoctor,
        nextAvailability
      );
      setBundle((prev) => ({
        ...prev,
        doctors: updatedDoctors,
        activeDoctor:
          updatedDoctors.find((d) => d.id === activeDoctor?.id) || prev.activeDoctor,
      }));
      showToast(`Shift availability updated to "${nextAvailability}".`);
    },
    [bundle.doctors, activeDoctor, showToast]
  );

  const markBriefReviewed = useCallback(
    (patientId, reviewed = true) => {
      const updated = persistBriefReviewed(bundle.reviewedBriefs, patientId, reviewed);
      setBundle((prev) => ({ ...prev, reviewedBriefs: updated }));
      showToast(
        reviewed ? 'Pre-visit preparation brief marked reviewed.' : 'Brief review cleared.',
        'info'
      );
    },
    [bundle.reviewedBriefs, showToast]
  );

  const markFollowUpContacted = useCallback(
    (patientId) => {
      const updated = persistFollowUpContacted(bundle.contactedFollowUps, patientId);
      setBundle((prev) => ({ ...prev, contactedFollowUps: updated }));
      showToast('Follow-up outreach logged in tracker.');
    },
    [bundle.contactedFollowUps, showToast]
  );

  const logout = useCallback(() => {
    clearDoctorSession();
  }, []);

  return (
    <DoctorContext.Provider
      value={{
        hospitalProfile,
        activeDoctor,
        doctors,
        doctorAppointments,
        todayAppointments,
        allAppointments: appointments,
        doctorPatients,
        allPatients: patients,
        doctorLabs,
        doctorNotes,
        doctorHandoffs,
        reviewedBriefs,
        contactedFollowUps,
        selectedPatientId: effectiveSelectedPatientId,
        setSelectedPatientId,
        scheduleMeta,
        notifications,
        markAllNotificationsRead,
        updateAppointmentStatus,
        createDoctorAppointment,
        rescheduleDoctorAppointment,
        updateDoctorAppointment,
        cancelDoctorAppointment,
        isLoading,
        loadError,
        reviewLabResult,
        signClinicalNote,
        acknowledgeHandoff,
        updateAvailability,
        markBriefReviewed,
        markFollowUpContacted,
        refreshWorkspace,
        logout,
        toasts,
        showToast,
        removeToast,
      }}
    >
      {children}
    </DoctorContext.Provider>
  );
};
