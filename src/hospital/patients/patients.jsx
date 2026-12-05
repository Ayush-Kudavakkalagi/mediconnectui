import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useHospital } from '../../shared/hooks/useHospital';
import { useDebounce } from '../../shared/hooks/useDebounce';
import { ConfirmDialog } from '../../shared/components/modals';
import {
  exportPatientsToCsv,
  getAgeGroup,
  getRegistrationDateBounds,
  isPatientFollowUpRequired,
  isPatientNewThisMonth,
} from '../../shared/services/hospitalPatientService';
import PatientsHeader from './components/PatientsHeader';
import PatientStats from './components/PatientStats';
import PatientTabs from './components/PatientTabs';
import PatientFilters from './components/PatientFilters';
import PatientTable from './components/PatientTable';
import PatientRegistrationModal from './components/PatientRegistrationModal';
import PatientProfile from './components/PatientProfile';
import './patients.css';

const INITIAL_FILTERS = {
  search: '',
  gender: '',
  ageGroup: '',
  bloodGroup: '',
  datePreset: '',
  customStart: '',
  customEnd: '',
  status: '',
};

const Patients = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    hospitalProfile,
    patients,
    appointments,
    doctors,
    addPatient,
    updatePatient,
    togglePatientStatus,
    updatePatientMedicalHistory,
    addPatientDocument,
    replacePatientDocument,
    removePatientDocument,
  } = useHospital();

  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 160);

  const [regModalOpen, setRegModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [viewPatientId, setViewPatientId] = useState(null);
  const [profileTab, setProfileTab] = useState('overview');
  const [statusConfirmTarget, setStatusConfirmTarget] = useState(null);

  useEffect(() => {
    const state = location.state;
    if (state?.viewPatientId) {
      setViewPatientId(state.viewPatientId);
      setProfileTab(state.tab || 'overview');
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const tabCounts = useMemo(() => {
    let active = 0;
    let newPatients = 0;
    let followUp = 0;
    let inactive = 0;

    patients.forEach((p) => {
      if (p.status === 'Inactive') {
        inactive += 1;
      } else {
        active += 1;
      }
      if (isPatientNewThisMonth(p)) newPatients += 1;
      if (isPatientFollowUpRequired(p, appointments)) followUp += 1;
    });

    return {
      all: patients.length,
      active,
      new: newPatients,
      followup: followUp,
      inactive,
    };
  }, [patients, appointments]);

  const tabScopedPatients = useMemo(() => {
    if (activeTab === 'active') {
      return patients.filter((p) => p.status !== 'Inactive');
    }
    if (activeTab === 'new') {
      return patients.filter((p) => isPatientNewThisMonth(p));
    }
    if (activeTab === 'followup') {
      return patients.filter((p) => isPatientFollowUpRequired(p, appointments));
    }
    if (activeTab === 'inactive') {
      return patients.filter((p) => p.status === 'Inactive');
    }
    return patients;
  }, [patients, appointments, activeTab]);

  const filteredPatients = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const { start, end } = getRegistrationDateBounds(
      filters.datePreset,
      filters.customStart,
      filters.customEnd
    );

    return tabScopedPatients.filter((p) => {
      const matchesSearch =
        !q ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.id || '').toLowerCase().includes(q) ||
        String(p.phone || '').toLowerCase().includes(q) ||
        String(p.email || '').toLowerCase().includes(q) ||
        String(p.bloodGroup || '').toLowerCase().includes(q);

      const matchesGender = !filters.gender || p.gender === filters.gender;
      const matchesAgeGroup =
        !filters.ageGroup || getAgeGroup(p.age) === filters.ageGroup;
      const matchesBlood =
        !filters.bloodGroup || p.bloodGroup === filters.bloodGroup;
      const matchesStatus = !filters.status || p.status === filters.status;

      const regDate = p.registrationDate || '';
      const matchesDate = (!start || regDate >= start) && (!end || regDate <= end);

      return (
        matchesSearch &&
        matchesGender &&
        matchesAgeGroup &&
        matchesBlood &&
        matchesStatus &&
        matchesDate
      );
    });
  }, [tabScopedPatients, debouncedSearch, filters]);

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.gender ||
      filters.ageGroup ||
      filters.bloodGroup ||
      filters.datePreset ||
      filters.customStart ||
      filters.customEnd ||
      filters.status
  );

  const handleChangeFilter = (key, val) => {
    setFilters((prev) => ({
      ...prev,
      [key]: val,
      ...(key === 'datePreset' && val !== 'custom'
        ? { customStart: '', customEnd: '' }
        : {}),
    }));
  };

  const handleClearFilters = () => setFilters(INITIAL_FILTERS);

  const openAddModal = () => {
    setEditingPatient(null);
    setRegModalOpen(true);
  };

  const openEditModal = (patient) => {
    setEditingPatient(patient);
    setRegModalOpen(true);
  };

  const handleSavePatient = (payload, editId) => {
    if (editId) {
      updatePatient(
        editId,
        payload,
        'Patient Profile Updated',
        `Updated details for ${payload.name}`
      );
    } else {
      addPatient(payload);
    }
  };

  const handleOpenProfile = (patient, initialTab = 'overview') => {
    setViewPatientId(patient.id);
    setProfileTab(initialTab);
  };

  const handleBookForPatient = (patient) => {
    navigate('/HospDashboard/appointments', {
      state: { bookForPatientId: patient.id },
    });
  };

  const handleOpenAppointmentInModule = (appt) => {
    navigate('/HospDashboard/appointments', {
      state: { viewAppointmentId: appt.id },
    });
  };

  const activeProfilePatient = useMemo(
    () => patients.find((p) => p.id === viewPatientId) || null,
    [patients, viewPatientId]
  );

  return (
    <div className="hp-patients-page">
      {!activeProfilePatient ? (
        <>
          <PatientsHeader
            onAddNewPatient={openAddModal}
            onExportCsv={() =>
              exportPatientsToCsv(
                filteredPatients,
                appointments,
                hospitalProfile?.name
              )
            }
          />

          <PatientStats patients={patients} appointments={appointments} />

          <PatientTabs
            activeTab={activeTab}
            counts={tabCounts}
            onChangeTab={setActiveTab}
          />

          <PatientFilters
            filters={filters}
            onChangeFilter={handleChangeFilter}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />

          <PatientTable
            patients={filteredPatients}
            appointments={appointments}
            onClearFilters={hasActiveFilters ? handleClearFilters : undefined}
            onAddNew={openAddModal}
            onViewProfile={handleOpenProfile}
            onEdit={openEditModal}
            onToggleStatus={(pat) => setStatusConfirmTarget(pat)}
          />
        </>
      ) : (
        <PatientProfile
          patient={activeProfilePatient}
          activeTab={profileTab}
          onChangeTab={setProfileTab}
          onBack={() => setViewPatientId(null)}
          appointments={appointments}
          doctors={doctors}
          hospitalName={hospitalProfile?.name}
          onEditProfile={openEditModal}
          onBookAppointment={handleBookForPatient}
          onToggleStatus={(pat) => setStatusConfirmTarget(pat)}
          onUpdateMedicalHistory={updatePatientMedicalHistory}
          onAddDocument={addPatientDocument}
          onReplaceDocument={replacePatientDocument}
          onRemoveDocument={removePatientDocument}
          onSaveInsurance={updatePatient}
          onOpenAppointmentInModule={handleOpenAppointmentInModule}
        />
      )}

      {/* Register / Edit Patient Modal */}
      <PatientRegistrationModal
        isOpen={regModalOpen}
        onClose={() => {
          setRegModalOpen(false);
          setEditingPatient(null);
        }}
        editingPatient={editingPatient}
        patients={patients}
        doctors={doctors}
        onSavePatient={handleSavePatient}
      />

      {/* Deactivate / Reactivate Patient Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(statusConfirmTarget)}
        onClose={() => setStatusConfirmTarget(null)}
        onConfirm={() => togglePatientStatus(statusConfirmTarget.id)}
        title={
          statusConfirmTarget?.status === 'Inactive'
            ? 'Reactivate Patient Record'
            : 'Deactivate Patient Record'
        }
        message={
          statusConfirmTarget?.status === 'Inactive'
            ? `Reactivate ${statusConfirmTarget.name} (${statusConfirmTarget.id}) so new appointments can be booked for them again?`
            : `Deactivate ${statusConfirmTarget?.name} (${statusConfirmTarget?.id})? All historical appointments, medical records, and uploaded documents will be preserved safely, but new appointment bookings will be blocked until reactivated.`
        }
        confirmLabel={
          statusConfirmTarget?.status === 'Inactive'
            ? 'Reactivate Patient'
            : 'Deactivate Patient'
        }
        confirmVariant={
          statusConfirmTarget?.status === 'Inactive' ? 'primary' : 'danger'
        }
      />
    </div>
  );
};

export default Patients;
