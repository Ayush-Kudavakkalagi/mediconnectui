import { useMemo, useState } from 'react';
import { useDoctor } from '../../hooks/useDoctor';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { Button, GlassCard, Loader } from '../../../shared/components/ui-elements';
import { AlertMessage } from '../../../shared/components/feedback';
import { ConfirmDialog } from '../../../shared/components/modals';
import {
  formatLocalIsoDate,
  getDatePresetBounds,
  parseTimeToMinutes,
} from '../../../shared/services/hospitalAppointmentService';
import AppointmentsPageHeader from './components/AppointmentsPageHeader';
import AppointmentKpiGrid from './components/AppointmentKpiGrid';
import AppointmentToolbar from './components/AppointmentToolbar';
import AppointmentListView from './components/AppointmentListView';
import AppointmentCalendarView from './components/AppointmentCalendarView';
import AppointmentTimelineView from './components/AppointmentTimelineView';
import AppointmentDetailDrawer from './components/AppointmentDetailDrawer';
import CreateAppointmentModal from './components/CreateAppointmentModal';
import RescheduleAppointmentModal from './components/RescheduleAppointmentModal';
import './my-appointments.css';

const INITIAL_FILTERS = {
  search: '',
  status: '',
  appointmentType: '',
  department: '',
  datePreset: '',
  specificDate: '',
  sortBy: 'time',
  sortOrder: 'asc',
};

const STATUS_SORT_ORDER = {
  'In Consultation': 1,
  'Checked In': 2,
  Waiting: 3,
  Confirmed: 4,
  Scheduled: 5,
  Completed: 6,
  Cancelled: 7,
  'No Show': 8,
};

const MyAppointmentsPage = () => {
  const {
    activeDoctor,
    doctorAppointments,
    allAppointments,
    allPatients,
    doctorPatients,
    doctorNotes,
    isLoading,
    loadError,
    refreshWorkspace,
    setSelectedPatientId,
    updateAppointmentStatus,
    createDoctorAppointment,
    rescheduleDoctorAppointment,
    cancelDoctorAppointment,
  } = useDoctor();

  const todayIso = formatLocalIsoDate();
  const [viewMode, setViewMode] = useState('list');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 160);

  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createInitialDate, setCreateInitialDate] = useState('');
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  const patientsById = useMemo(
    () =>
      allPatients.reduce((acc, p) => {
        acc[p.id] = p;
        return acc;
      }, {}),
    [allPatients]
  );

  const authorizedPatientIds = useMemo(
    () => new Set(doctorPatients.map((p) => p.id)),
    [doctorPatients]
  );

  const departments = useMemo(() => {
    const set = new Set();
    if (activeDoctor?.department) set.add(activeDoctor.department);
    if (activeDoctor?.specialization) set.add(activeDoctor.specialization);
    doctorAppointments.forEach((appt) => {
      if (appt.department) set.add(appt.department);
    });
    return Array.from(set);
  }, [activeDoctor, doctorAppointments]);

  const filteredAppointments = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    let dateStart = '';
    let dateEnd = '';

    if (filters.datePreset === 'specific') {
      dateStart = filters.specificDate || '';
      dateEnd = filters.specificDate || '';
    } else if (filters.datePreset) {
      const bounds = getDatePresetBounds(filters.datePreset);
      dateStart = bounds.start;
      dateEnd = bounds.end;
    }

    const matched = doctorAppointments.filter((appt) => {
      const patient = patientsById[appt.patientId];
      const phone = String(patient?.phone || appt.patientPhone || '').toLowerCase();

      const matchesSearch =
        !q ||
        String(appt.patientName || '').toLowerCase().includes(q) ||
        String(appt.appointmentNumber || appt.id || '').toLowerCase().includes(q) ||
        phone.includes(q);

      const matchesStatus = !filters.status || appt.status === filters.status;
      const matchesType =
        !filters.appointmentType ||
        (appt.appointmentType || appt.type) === filters.appointmentType;
      const matchesDept =
        !filters.department || appt.department === filters.department;

      const apptDate = appt.appointmentDate || appt.date;
      const matchesDate =
        (!dateStart || apptDate >= dateStart) && (!dateEnd || apptDate <= dateEnd);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesDept &&
        matchesDate
      );
    });

    const dir = filters.sortOrder === 'desc' ? -1 : 1;
    return [...matched].sort((a, b) => {
      if (filters.sortBy === 'patient') {
        return (
          String(a.patientName || '').localeCompare(String(b.patientName || '')) * dir
        );
      }
      if (filters.sortBy === 'status') {
        const rankA = STATUS_SORT_ORDER[a.status] || 99;
        const rankB = STATUS_SORT_ORDER[b.status] || 99;
        if (rankA !== rankB) return (rankA - rankB) * dir;
      }
      const dateA = String(a.appointmentDate || a.date || '');
      const dateB = String(b.appointmentDate || b.date || '');
      if (dateA !== dateB) return dateA.localeCompare(dateB) * dir;
      return (
        (parseTimeToMinutes(a.startTime || a.time) -
          parseTimeToMinutes(b.startTime || b.time)) *
        dir
      );
    });
  }, [doctorAppointments, debouncedSearch, filters, patientsById]);

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.status ||
      filters.appointmentType ||
      filters.department ||
      filters.datePreset ||
      filters.specificDate
  );

  const handleChangeFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === 'datePreset' && value !== 'specific' ? { specificDate: '' } : {}),
    }));
  };

  const handleHeaderDateSelect = (isoDate) => {
    if (!isoDate) {
      setFilters((prev) => ({ ...prev, datePreset: '', specificDate: '' }));
      return;
    }
    setFilters((prev) => ({
      ...prev,
      datePreset: 'specific',
      specificDate: isoDate,
    }));
  };

  const handleClearFilters = () => setFilters(INITIAL_FILTERS);

  const openCreateModal = (prefillDate = '') => {
    setCreateInitialDate(prefillDate);
    setCreateOpen(true);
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
            : 'Mark Appointment as No Show',
        message:
          nextStatus === 'Completed'
            ? `Mark ${appt.appointmentNumber || appt.id} for ${appt.patientName} as Completed? Once completed, the visit cannot be reopened.`
            : `Mark ${appt.appointmentNumber || appt.id} for ${appt.patientName} as No Show? This releases the time slot.`,
        confirmLabel:
          nextStatus === 'Completed' ? 'Complete Visit' : 'Mark No Show',
        confirmVariant: nextStatus === 'Completed' ? 'primary' : 'danger',
      });
      return;
    }

    const noteMap = {
      Confirmed: 'Confirmed by attending physician',
      'Checked In': 'Checked in via Doctor Appointments workspace',
      'In Consultation': 'Physician started consultation',
    };
    updateAppointmentStatus(appt.id, nextStatus, noteMap[nextStatus] || '');
  };

  const handleCancelRequest = (appt) => {
    setConfirmState({
      type: 'cancel',
      appointment: appt,
      title: 'Cancel Appointment',
      message: `Are you sure you want to cancel ${
        appt.appointmentNumber || appt.id
      } for ${appt.patientName} on ${appt.appointmentDate || appt.date} at ${
        appt.startTime || appt.time
      }?`,
      confirmLabel: 'Yes, Cancel Appointment',
      confirmVariant: 'danger',
    });
  };

  const handleConfirmDialog = () => {
    if (!confirmState) return;
    if (confirmState.type === 'cancel') {
      cancelDoctorAppointment(
        confirmState.appointment.id,
        'Cancelled by attending physician'
      );
    } else if (confirmState.type === 'status') {
      updateAppointmentStatus(
        confirmState.appointment.id,
        confirmState.nextStatus,
        confirmState.nextStatus === 'Completed'
          ? 'Consultation completed by physician'
          : 'Marked no-show by physician'
      );
    }
    setConfirmState(null);
  };

  const detailAppointment = useMemo(
    () =>
      doctorAppointments.find((a) => a.id === selectedAppointmentId) || null,
    [doctorAppointments, selectedAppointmentId]
  );

  const detailPatient = detailAppointment
    ? patientsById[detailAppointment.patientId] || null
    : null;

  const isDetailClinicalAuthorized = Boolean(
    detailAppointment?.patientId &&
      authorizedPatientIds.has(detailAppointment.patientId)
  );

  return (
    <div className="dp-appointments-page">
      <AppointmentsPageHeader
        activeDoctor={activeDoctor}
        todayIso={todayIso}
        selectedDate={filters.datePreset === 'specific' ? filters.specificDate : ''}
        onSelectDate={handleHeaderDateSelect}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onNewAppointment={() => openCreateModal('')}
      />

      {loadError && (
        <GlassCard className="dp-appt-error-banner">
          <AlertMessage type="error">{loadError}</AlertMessage>
          <Button size="sm" variant="glass" icon="refresh" onClick={refreshWorkspace}>
            Retry Loading
          </Button>
        </GlassCard>
      )}

      {isLoading ? (
        <GlassCard>
          <Loader label="Loading clinical appointments workspace..." />
        </GlassCard>
      ) : (
        <>
          <AppointmentKpiGrid appointments={doctorAppointments} />

          <AppointmentToolbar
            filters={filters}
            onChangeFilter={handleChangeFilter}
            onClearFilters={handleClearFilters}
            departments={departments}
            hasActiveFilters={hasActiveFilters}
            resultCount={filteredAppointments.length}
            totalCount={doctorAppointments.length}
          />

          {viewMode === 'list' && (
            <AppointmentListView
              appointments={filteredAppointments}
              patientsById={patientsById}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
              onNewAppointment={() => openCreateModal('')}
              onSelectAppointment={(appt) => setSelectedAppointmentId(appt.id)}
              onStatusAction={handleStatusAction}
              onReschedule={(appt) => setRescheduleTarget(appt)}
              onCancel={handleCancelRequest}
            />
          )}

          {viewMode === 'calendar' && (
            <AppointmentCalendarView
              appointments={filteredAppointments}
              onSelectAppointment={(appt) => setSelectedAppointmentId(appt.id)}
              onBookForDate={(isoDate) => openCreateModal(isoDate)}
            />
          )}

          {viewMode === 'timeline' && (
            <AppointmentTimelineView
              appointments={filteredAppointments}
              patientsById={patientsById}
              initialDate={
                filters.datePreset === 'specific' && filters.specificDate
                  ? filters.specificDate
                  : todayIso
              }
              onSelectAppointment={(appt) => setSelectedAppointmentId(appt.id)}
              onStatusAction={handleStatusAction}
              onReschedule={(appt) => setRescheduleTarget(appt)}
              onNewAppointment={(isoDate) => openCreateModal(isoDate)}
            />
          )}
        </>
      )}

      {/* Slide-Over Detail Panel */}
      <AppointmentDetailDrawer
        isOpen={Boolean(detailAppointment)}
        onClose={() => setSelectedAppointmentId(null)}
        appointment={detailAppointment}
        patientRecord={detailPatient}
        isAuthorizedClinicalAccess={isDetailClinicalAuthorized}
        doctorNotes={doctorNotes}
        previousVisits={doctorAppointments}
        onSelectPatient={setSelectedPatientId}
        onStatusAction={handleStatusAction}
        onReschedule={(appt) => setRescheduleTarget(appt)}
        onCancel={handleCancelRequest}
      />

      {/* Create Appointment Modal */}
      <CreateAppointmentModal
        isOpen={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setCreateInitialDate('');
        }}
        initialDate={createInitialDate}
        activeDoctor={activeDoctor}
        patients={allPatients}
        appointments={allAppointments}
        departments={departments}
        onCreateAppointment={createDoctorAppointment}
      />

      {/* Reschedule Appointment Modal */}
      <RescheduleAppointmentModal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        appointment={rescheduleTarget}
        activeDoctor={activeDoctor}
        appointments={allAppointments}
        onConfirmReschedule={rescheduleDoctorAppointment}
      />

      {/* Action Confirmations */}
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

export default MyAppointmentsPage;
