import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHospital } from '../../shared/hooks/useHospital';
import { useDebounce } from '../../shared/hooks/useDebounce';
import { ConfirmDialog } from '../../shared/components/modals';
import {
  computeDoctorLiveAvailability,
  exportDoctorsToCsv,
  EXTRA_DEPARTMENTS,
  findConflictingAppointments,
  getTodayIsoDate,
  loadDoctorViewPreference,
  matchesExperienceRange,
  saveDoctorViewPreference,
} from '../../shared/services/hospitalDoctorService';
import DoctorsHeader from './components/DoctorsHeader';
import DoctorStats from './components/DoctorStats';
import DoctorTabs from './components/DoctorTabs';
import DoctorFilters from './components/DoctorFilters';
import DoctorGrid from './components/DoctorGrid';
import DoctorList from './components/DoctorList';
import DoctorRegistrationModal from './components/DoctorRegistrationModal';
import DoctorProfile from './components/DoctorProfile';
import '../../shared/components/cards/cards.css';
import './doctors.css';

const INITIAL_FILTERS = {
  search: '',
  department: '',
  specialization: '',
  experienceRange: '',
  availability: '',
  consultationType: '',
};

const CORE_DEPARTMENTS = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology',
  'General Medicine',
  'Gynecology',
  ...EXTRA_DEPARTMENTS,
];

const Doctors = () => {
  const navigate = useNavigate();
  const {
    hospitalProfile,
    doctors,
    appointments,
    addDoctor,
    updateDoctor,
    toggleDoctorStatus,
    updateDoctorSchedule,
    addDoctorLeave,
    updateDoctorLeaveStatus,
    removeDoctorLeave,
    addDoctorDocument,
    replaceDoctorDocument,
    updateDoctorDocumentVerification,
    removeDoctorDocument,
  } = useHospital();

  const [viewMode, setViewMode] = useState(() => loadDoctorViewPreference());
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 160);

  const [regModalOpen, setRegModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [viewDoctorId, setViewDoctorId] = useState(null);
  const [profileTab, setProfileTab] = useState('overview');
  const [statusConfirmTarget, setStatusConfirmTarget] = useState(null);

  const todayIso = getTodayIsoDate();

  const handleChangeViewMode = (mode) => {
    setViewMode(mode);
    saveDoctorViewPreference(mode);
  };

  const departments = useMemo(() => {
    const set = new Set(CORE_DEPARTMENTS);
    (hospitalProfile?.departments || []).forEach((d) => {
      if (d?.name) set.add(d.name);
    });
    doctors.forEach((d) => {
      if (d?.department) set.add(d.department);
    });
    return Array.from(set);
  }, [hospitalProfile?.departments, doctors]);

  const specializations = useMemo(() => {
    const set = new Set();
    doctors.forEach((d) => {
      if (
        !filters.department ||
        d.department === filters.department
      ) {
        if (d.specialization) set.add(d.specialization);
        (d.professionalInfo?.additionalSpecializations || []).forEach((s) =>
          set.add(s)
        );
      }
    });
    if (set.size === 0) {
      departments.forEach((dept) => set.add(dept));
    }
    return Array.from(set);
  }, [doctors, filters.department, departments]);

  const tabCounts = useMemo(() => {
    let available = 0;
    let onLeave = 0;
    let inactive = 0;

    doctors.forEach((doc) => {
      const live = computeDoctorLiveAvailability(doc, appointments, todayIso);
      if (live === 'Inactive') {
        inactive += 1;
      } else if (live === 'On Leave') {
        onLeave += 1;
      } else {
        available += 1;
      }
    });

    return {
      all: doctors.length,
      available,
      on_leave: onLeave,
      inactive,
    };
  }, [doctors, appointments, todayIso]);

  const tabScopedDoctors = useMemo(() => {
    if (activeTab === 'available') {
      return doctors.filter((doc) => {
        const live = computeDoctorLiveAvailability(doc, appointments, todayIso);
        return live === 'Available' || live === 'Busy';
      });
    }
    if (activeTab === 'on_leave') {
      return doctors.filter(
        (doc) => computeDoctorLiveAvailability(doc, appointments, todayIso) === 'On Leave'
      );
    }
    if (activeTab === 'inactive') {
      return doctors.filter(
        (doc) => computeDoctorLiveAvailability(doc, appointments, todayIso) === 'Inactive'
      );
    }
    return doctors;
  }, [doctors, appointments, activeTab, todayIso]);

  const filteredDoctors = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();

    return tabScopedDoctors.filter((doc) => {
      const live = computeDoctorLiveAvailability(doc, appointments, todayIso);

      const matchesSearch =
        !q ||
        String(doc.name || '').toLowerCase().includes(q) ||
        String(doc.doctorId || doc.id || '').toLowerCase().includes(q) ||
        String(doc.specialization || '').toLowerCase().includes(q) ||
        String(doc.qualification || '').toLowerCase().includes(q);

      const matchesDept =
        !filters.department || doc.department === filters.department;

      const matchesSpec =
        !filters.specialization ||
        doc.specialization === filters.specialization ||
        (doc.professionalInfo?.additionalSpecializations || []).includes(
          filters.specialization
        );

      const matchesExp = matchesExperienceRange(
        doc.experienceYears,
        filters.experienceRange
      );

      const matchesAvail = !filters.availability || live === filters.availability;

      const consultMode = doc.consultationInfo?.consultationType || 'Both';
      const matchesConsult =
        !filters.consultationType ||
        consultMode === filters.consultationType ||
        (filters.consultationType !== 'Both' && consultMode === 'Both');

      return (
        matchesSearch &&
        matchesDept &&
        matchesSpec &&
        matchesExp &&
        matchesAvail &&
        matchesConsult
      );
    });
  }, [tabScopedDoctors, debouncedSearch, filters, appointments, todayIso]);

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.department ||
      filters.specialization ||
      filters.experienceRange ||
      filters.availability ||
      filters.consultationType
  );

  const handleChangeFilter = (key, val) => {
    setFilters((prev) => ({
      ...prev,
      [key]: val,
      ...(key === 'department' ? { specialization: '' } : {}),
    }));
  };

  const handleClearFilters = () => setFilters(INITIAL_FILTERS);

  const openAddModal = () => {
    setEditingDoctor(null);
    setRegModalOpen(true);
  };

  const openEditModal = (doctor) => {
    setEditingDoctor(doctor);
    setRegModalOpen(true);
  };

  const handleSaveDoctor = (payload, editId) => {
    if (editId) {
      updateDoctor(editId, payload, `${payload.name} profile updated.`);
    } else {
      addDoctor(payload);
    }
  };

  const handleOpenProfile = (doctor, initialTab = 'overview') => {
    setViewDoctorId(doctor.id);
    setProfileTab(initialTab);
  };

  const handleOpenAppointmentInModule = (appt) => {
    navigate('/HospDashboard/appointments', {
      state: { viewAppointmentId: appt.id },
    });
  };

  const handleOpenPatientInModule = (patientId) => {
    navigate('/HospDashboard/patients', {
      state: { viewPatientId: patientId },
    });
  };

  const activeProfileDoctor = useMemo(
    () => doctors.find((d) => d.id === viewDoctorId) || null,
    [doctors, viewDoctorId]
  );

  const deactivationConflictCount = useMemo(() => {
    if (!statusConfirmTarget) return 0;
    const isInactive =
      statusConfirmTarget.employmentInfo?.status === 'Inactive' ||
      !statusConfirmTarget.active;
    if (isInactive) return 0;
    return findConflictingAppointments(
      statusConfirmTarget,
      todayIso,
      '2099-12-31',
      appointments
    ).length;
  }, [statusConfirmTarget, todayIso, appointments]);

  const targetIsInactive = statusConfirmTarget
    ? statusConfirmTarget.employmentInfo?.status === 'Inactive' ||
      !statusConfirmTarget.active
    : false;

  return (
    <div className="hp-doctors-page">
      {!activeProfileDoctor ? (
        <>
          <DoctorsHeader
            totalCount={doctors.length}
            viewMode={viewMode}
            onChangeViewMode={handleChangeViewMode}
            onAddNewDoctor={openAddModal}
            onExportCsv={() =>
              exportDoctorsToCsv(filteredDoctors, hospitalProfile?.name)
            }
          />

          <DoctorStats doctors={doctors} appointments={appointments} />

          <DoctorTabs
            activeTab={activeTab}
            counts={tabCounts}
            onChangeTab={setActiveTab}
            departments={departments}
            quickDepartment={filters.department}
            onQuickDepartmentChange={(dept) =>
              handleChangeFilter('department', dept)
            }
          />

          <DoctorFilters
            filters={filters}
            onChangeFilter={handleChangeFilter}
            onClearFilters={handleClearFilters}
            departments={departments}
            specializations={specializations}
            hasActiveFilters={hasActiveFilters}
          />

          {viewMode === 'list' ? (
            <DoctorList
              doctors={filteredDoctors}
              appointments={appointments}
              onClearFilters={hasActiveFilters ? handleClearFilters : undefined}
              onAddNew={openAddModal}
              onViewProfile={handleOpenProfile}
              onEdit={openEditModal}
              onToggleStatus={(doc) => setStatusConfirmTarget(doc)}
            />
          ) : (
            <DoctorGrid
              doctors={filteredDoctors}
              appointments={appointments}
              onClearFilters={hasActiveFilters ? handleClearFilters : undefined}
              onAddNew={openAddModal}
              onViewProfile={handleOpenProfile}
              onEdit={openEditModal}
              onToggleStatus={(doc) => setStatusConfirmTarget(doc)}
            />
          )}
        </>
      ) : (
        <DoctorProfile
          doctor={activeProfileDoctor}
          activeTab={profileTab}
          onChangeTab={setProfileTab}
          onBack={() => setViewDoctorId(null)}
          appointments={appointments}
          departments={departments}
          onEditProfile={openEditModal}
          onToggleStatus={(doc) => setStatusConfirmTarget(doc)}
          onUpdateDoctor={updateDoctor}
          onUpdateSchedule={updateDoctorSchedule}
          onAddLeave={addDoctorLeave}
          onUpdateLeaveStatus={updateDoctorLeaveStatus}
          onRemoveLeave={removeDoctorLeave}
          onAddDocument={addDoctorDocument}
          onReplaceDocument={replaceDoctorDocument}
          onVerifyDocument={updateDoctorDocumentVerification}
          onRemoveDocument={removeDoctorDocument}
          onOpenAppointmentInModule={handleOpenAppointmentInModule}
          onOpenPatientInModule={handleOpenPatientInModule}
        />
      )}

      {/* Register / Edit Doctor Modal */}
      <DoctorRegistrationModal
        isOpen={regModalOpen}
        onClose={() => {
          setRegModalOpen(false);
          setEditingDoctor(null);
        }}
        editingDoctor={editingDoctor}
        doctors={doctors}
        departments={departments}
        onSaveDoctor={handleSaveDoctor}
      />

      {/* Deactivate / Reactivate Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(statusConfirmTarget)}
        onClose={() => setStatusConfirmTarget(null)}
        onConfirm={() => toggleDoctorStatus(statusConfirmTarget.id)}
        title={
          targetIsInactive
            ? 'Reactivate Doctor Profile'
            : 'Deactivate Doctor Profile'
        }
        message={
          targetIsInactive
            ? `Reactivate ${statusConfirmTarget?.name} (${statusConfirmTarget?.doctorId}) so their consultation slots become bookable again?`
            : `Deactivate ${statusConfirmTarget?.name} (${statusConfirmTarget?.doctorId})? Historical appointments and records remain safely preserved, new bookings will be blocked${
                deactivationConflictCount > 0
                  ? `, and ${deactivationConflictCount} upcoming appointment(s) should be reviewed for physician reassignment`
                  : ''
              }.`
        }
        confirmLabel={
          targetIsInactive ? 'Reactivate Doctor' : 'Deactivate Doctor'
        }
        confirmVariant={targetIsInactive ? 'primary' : 'danger'}
      />
    </div>
  );
};

export default Doctors;
