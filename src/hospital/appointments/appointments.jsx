import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useHospital } from '../../shared/hooks/useHospital';
import { useDebounce } from '../../shared/hooks/useDebounce';
import { ConfirmDialog } from '../../shared/components/modals';
import {
  exportAppointmentsToCsv,
  formatLocalIsoDate,
  getDatePresetBounds,
  INACTIVE_SLOT_STATUSES,
} from '../../shared/services/hospitalAppointmentService';
import AppointmentHeader from './components/AppointmentHeader';
import AppointmentStats from './components/AppointmentStats';
import AppointmentTabs from './components/AppointmentTabs';
import AppointmentFilters from './components/AppointmentFilters';
import AppointmentTable from './components/AppointmentTable';
import TodaySchedule from './components/TodaySchedule';
import AppointmentCalendar from './components/AppointmentCalendar';
import NewAppointmentModal from './components/NewAppointmentModal';
import AppointmentDetails from './components/AppointmentDetails';
import RescheduleModal from './components/RescheduleModal';
import './appointments.css';

const INITIAL_FILTERS = {
  search: '',
  datePreset: '',
  customStart: '',
  customEnd: '',
  department: '',
  doctorId: '',
  appointmentType: '',
  status: '',
};

const PRIORITY_DEPARTMENTS = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology',
  'General Medicine',
  'Gynecology',
];

const Appointments = () => {
  const {
    hospitalProfile,
    appointments,
    patients,
    doctors,
    addPatient,
    addAppointment,
    updateAppointment,
    changeAppointmentStatus,
    rescheduleAppointment,
    cancelAppointment,
  } = useHospital();

  const location = useLocation();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState('list');
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 160);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingDatePrefill, setBookingDatePrefill] = useState('');
  const [bookingPatientPrefill, setBookingPatientPrefill] = useState('');
  const [editingTarget, setEditingTarget] = useState(null);
  const [detailsTargetId, setDetailsTargetId] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    const state = location.state;
    if (!state) return;

    if (state.bookForPatientId) {
      setEditingTarget(null);
      setBookingDatePrefill('');
      setBookingPatientPrefill(state.bookForPatientId);
      setBookingOpen(true);
      navigate(location.pathname, { replace: true, state: null });
    } else if (state.viewAppointmentId) {
      setDetailsTargetId(state.viewAppointmentId);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const patientsById = useMemo(
    () =>
      patients.reduce((acc, p) => {
        acc[p.id] = p;
        return acc;
      }, {}),
    [patients]
  );

  const doctorsById = useMemo(
    () =>
      doctors.reduce((acc, d) => {
        acc[d.id] = d;
        return acc;
      }, {}),
    [doctors]
  );

  const departments = useMemo(() => {
    const set = new Set(PRIORITY_DEPARTMENTS);
    (hospitalProfile?.departments || []).forEach((d) => {
      if (d?.name) set.add(d.name);
    });
    doctors.forEach((d) => {
      if (d?.department || d?.specialization) {
        set.add(d.department || d.specialization);
      }
    });
    return Array.from(set);
  }, [hospitalProfile?.departments, doctors]);

  const todayIso = formatLocalIsoDate();

  const tabCounts = useMemo(() => {
    let today = 0;
    let upcoming = 0;
    let completed = 0;
    let cancelled = 0;

    appointments.forEach((appt) => {
      const d = appt.appointmentDate || appt.date;
      if (d === todayIso) today += 1;
      if (d > todayIso && !INACTIVE_SLOT_STATUSES.has(appt.status) && appt.status !== 'Completed') {
        upcoming += 1;
      }
      if (appt.status === 'Completed') completed += 1;
      if (appt.status === 'Cancelled' || appt.status === 'No Show') cancelled += 1;
    });

    return {
      all: appointments.length,
      today,
      upcoming,
      completed,
      cancelled,
    };
  }, [appointments, todayIso]);

  const tabScopedAppointments = useMemo(() => {
    if (activeTab === 'today') {
      return appointments.filter((a) => (a.appointmentDate || a.date) === todayIso);
    }
    if (activeTab === 'upcoming') {
      return appointments.filter((a) => {
        const d = a.appointmentDate || a.date;
        return d > todayIso && !INACTIVE_SLOT_STATUSES.has(a.status) && a.status !== 'Completed';
      });
    }
    if (activeTab === 'completed') {
      return appointments.filter((a) => a.status === 'Completed');
    }
    if (activeTab === 'cancelled') {
      return appointments.filter(
        (a) => a.status === 'Cancelled' || a.status === 'No Show'
      );
    }
    return appointments;
  }, [appointments, activeTab, todayIso]);

  const filteredAppointments = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const { start, end } = getDatePresetBounds(
      filters.datePreset,
      filters.customStart,
      filters.customEnd
    );

    return tabScopedAppointments.filter((appt) => {
      const patient = patientsById[appt.patientId];
      const phone = String(patient?.phone || appt.patientPhone || '').toLowerCase();

      const matchesSearch =
        !q ||
        String(appt.patientName || '').toLowerCase().includes(q) ||
        String(appt.appointmentNumber || appt.id || '').toLowerCase().includes(q) ||
        String(appt.doctorName || '').toLowerCase().includes(q) ||
        phone.includes(q);

      const apptDate = appt.appointmentDate || appt.date;
      const matchesDate =
        (!start || apptDate >= start) && (!end || apptDate <= end);

      const matchesDept =
        !filters.department || appt.department === filters.department;

      const matchesDoctor =
        !filters.doctorId || appt.doctorId === filters.doctorId;

      const matchesType =
        !filters.appointmentType ||
        (appt.appointmentType || appt.type) === filters.appointmentType;

      const matchesStatus =
        !filters.status || appt.status === filters.status;

      return (
        matchesSearch &&
        matchesDate &&
        matchesDept &&
        matchesDoctor &&
        matchesType &&
        matchesStatus
      );
    });
  }, [tabScopedAppointments, debouncedSearch, filters, patientsById]);

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.datePreset ||
      filters.customStart ||
      filters.customEnd ||
      filters.department ||
      filters.doctorId ||
      filters.appointmentType ||
      filters.status
  );

  const handleChangeFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === 'datePreset' && value !== 'custom'
        ? { customStart: '', customEnd: '' }
        : {}),
    }));
  };

  const handleClearFilters = () => setFilters(INITIAL_FILTERS);

  const openNewModal = (prefillDate = '') => {
    setEditingTarget(null);
    setBookingDatePrefill(prefillDate);
    setBookingOpen(true);
  };

  const openEditModal = (appt) => {
    setEditingTarget(appt);
    setBookingDatePrefill('');
    setBookingOpen(true);
  };

  const handleSaveBooking = (payload, editingId) => {
    if (editingId) {
      return Boolean(updateAppointment(editingId, payload));
    }
    return Boolean(addAppointment(payload));
  };

  const handleStatusAction = (appt, nextStatus) => {
    if (nextStatus === 'Completed' || nextStatus === 'No Show') {
      setConfirmState({
        type: 'status',
        appointment: appt,
        nextStatus,
        title:
          nextStatus === 'Completed'
            ? 'Complete Consultation'
            : 'Mark Patient as No Show',
        message:
          nextStatus === 'Completed'
            ? `Mark ${appt.appointmentNumber || appt.id} for ${appt.patientName} with ${appt.doctorName} as Completed? Completed appointments cannot be reopened from normal controls.`
            : `Mark ${appt.appointmentNumber || appt.id} for ${appt.patientName} as No Show? This frees the doctor's booked slot.`,
        confirmLabel:
          nextStatus === 'Completed' ? 'Mark Completed' : 'Mark No Show',
        confirmVariant: nextStatus === 'Completed' ? 'primary' : 'danger',
      });
      return;
    }

    changeAppointmentStatus(appt.id, nextStatus);
  };

  const handleCancelRequest = (appt) => {
    setConfirmState({
      type: 'cancel',
      appointment: appt,
      title: 'Cancel Appointment',
      message: `Are you sure you want to cancel appointment ${
        appt.appointmentNumber || appt.id
      } for ${appt.patientName} (${appt.doctorName} · ${appt.startTime})?`,
      confirmLabel: 'Yes, Cancel Appointment',
      confirmVariant: 'danger',
    });
  };

  const handleConfirmDialog = () => {
    if (!confirmState) return;
    if (confirmState.type === 'cancel') {
      cancelAppointment(confirmState.appointment.id);
    } else if (confirmState.type === 'status') {
      changeAppointmentStatus(
        confirmState.appointment.id,
        confirmState.nextStatus
      );
    }
    setConfirmState(null);
  };

  const detailsAppointment = useMemo(
    () => appointments.find((a) => a.id === detailsTargetId) || null,
    [appointments, detailsTargetId]
  );

  return (
    <div className="hp-appointments-page">
      <AppointmentHeader
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onNewAppointment={() => openNewModal('')}
        onExportCsv={() =>
          exportAppointmentsToCsv(filteredAppointments, hospitalProfile?.name)
        }
      />

      <AppointmentStats appointments={appointments} />

      <AppointmentTabs
        activeTab={activeTab}
        counts={tabCounts}
        onChangeTab={setActiveTab}
      />

      <AppointmentFilters
        filters={filters}
        onChangeFilter={handleChangeFilter}
        onClearFilters={handleClearFilters}
        departments={departments}
        doctors={doctors}
        hasActiveFilters={hasActiveFilters}
      />

      {viewMode === 'calendar' ? (
        <AppointmentCalendar
          appointments={filteredAppointments}
          onSelectAppointment={(appt) => setDetailsTargetId(appt.id)}
          onBookForDate={(isoDate) => openNewModal(isoDate)}
        />
      ) : (
        <>
          {activeTab === 'today' && (
            <TodaySchedule
              appointments={appointments}
              doctors={doctors}
              onViewDetails={(appt) => setDetailsTargetId(appt.id)}
              onStatusAction={handleStatusAction}
              onBookNew={() => openNewModal(todayIso)}
            />
          )}

          <AppointmentTable
            appointments={filteredAppointments}
            patientsById={patientsById}
            doctorsById={doctorsById}
            onClearFilters={hasActiveFilters ? handleClearFilters : undefined}
            onBookNew={() => openNewModal('')}
            onViewDetails={(appt) => setDetailsTargetId(appt.id)}
            onEdit={openEditModal}
            onReschedule={(appt) => setRescheduleTarget(appt)}
            onStatusAction={handleStatusAction}
            onCancel={handleCancelRequest}
          />
        </>
      )}

      {/* Book / Edit Appointment Modal */}
      <NewAppointmentModal
        isOpen={bookingOpen}
        onClose={() => {
          setBookingOpen(false);
          setEditingTarget(null);
          setBookingPatientPrefill('');
        }}
        editingAppointment={editingTarget}
        initialDate={bookingDatePrefill}
        initialPatientId={bookingPatientPrefill}
        patients={patients}
        doctors={doctors}
        departments={departments}
        appointments={appointments}
        onCreatePatient={addPatient}
        onSaveAppointment={handleSaveBooking}
      />

      {/* View Details Modal */}
      <AppointmentDetails
        isOpen={Boolean(detailsAppointment)}
        onClose={() => setDetailsTargetId(null)}
        appointment={detailsAppointment}
        patientRecord={
          detailsAppointment ? patientsById[detailsAppointment.patientId] : null
        }
        doctorRecord={
          detailsAppointment ? doctorsById[detailsAppointment.doctorId] : null
        }
        hospitalName={hospitalProfile?.name}
        onEdit={openEditModal}
        onReschedule={(appt) => setRescheduleTarget(appt)}
        onCancel={handleCancelRequest}
      />

      {/* Reschedule Appointment Modal */}
      <RescheduleModal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        appointment={rescheduleTarget}
        doctors={doctors}
        appointments={appointments}
        onConfirmReschedule={rescheduleAppointment}
      />

      {/* Lifecycle & Cancellation Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={handleConfirmDialog}
        title={confirmState?.title || 'Confirm Action'}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        confirmVariant={confirmState?.confirmVariant || 'danger'}
      />
    </div>
  );
};

export default Appointments;
