/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { getInitials } from '../../../shared/utils/formatters';
import {
  computeDoctorLiveAvailability,
  getTodayIsoDate,
} from '../../../shared/services/hospitalDoctorService';
import DoctorAvailabilityBadge from './DoctorAvailabilityBadge';
import DoctorStatusBadge from './DoctorStatusBadge';
import DoctorOverview from './DoctorOverview';
import DoctorProfessionalDetails from './DoctorProfessionalDetails';
import DoctorSchedule from './DoctorSchedule';
import DoctorAppointments from './DoctorAppointments';
import DoctorDocuments from './DoctorDocuments';
import DoctorEmployment from './DoctorEmployment';

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'professional', label: 'Professional Details', icon: 'school' },
  { id: 'schedule', label: 'Schedule & Availability', icon: 'calendar_month' },
  { id: 'appointments', label: 'Appointments', icon: 'event_note' },
  { id: 'documents', label: 'Documents', icon: 'folder' },
  { id: 'employment', label: 'Employment Details', icon: 'badge' },
];

const DoctorProfile = ({
  doctor,
  activeTab,
  onChangeTab,
  onBack,
  appointments = [],
  departments = [],
  onEditProfile,
  onToggleStatus,
  onUpdateDoctor,
  onUpdateSchedule,
  onAddLeave,
  onUpdateLeaveStatus,
  onRemoveLeave,
  onAddDocument,
  onReplaceDocument,
  onVerifyDocument,
  onRemoveDocument,
  onOpenAppointmentInModule,
  onOpenPatientInModule,
}) => {
  if (!doctor) return null;

  const todayIso = getTodayIsoDate();
  const liveAvail = computeDoctorLiveAvailability(doctor, appointments, todayIso);
  const photo = doctor.personalInfo?.profilePhoto || doctor.avatar;
  const isInactive =
    doctor.employmentInfo?.status === 'Inactive' || !doctor.active;

  return (
    <div className="hp-doc-profile-view">
      <div className="hp-doc-back-bar">
        <Button size="sm" variant="glass" icon="arrow_back" onClick={onBack}>
          Back to Doctors Directory
        </Button>
      </div>

      {/* Doctor Identity Glass Header */}
      <GlassCard className="hp-doc-identity-card">
        <div className="hp-doc-identity-main">
          <div className="hp-doc-portrait is-xxl">
            {photo ? (
              <img src={photo} alt={doctor.name} />
            ) : (
              <span>{getInitials(doctor.name)}</span>
            )}
          </div>

          <div className="hp-doc-identity-info">
            <div className="hp-doc-identity-name-row">
              <h1>{doctor.name}</h1>
              <span className="hp-doc-id-chip">{doctor.doctorId || doctor.id}</span>
              <DoctorAvailabilityBadge status={liveAvail} />
              <DoctorStatusBadge
                status={doctor.employmentInfo?.status || (doctor.active ? 'Active' : 'Inactive')}
              />
            </div>

            <p className="hp-doc-identity-subtitle">
              {doctor.employmentInfo?.designation || doctor.professionalInfo?.title} ·{' '}
              {doctor.specialization}
            </p>

            <div className="hp-doc-identity-meta">
              <span>
                <span className="material-symbols-outlined">domain</span>
                {doctor.department}
              </span>
              <span>
                <span className="material-symbols-outlined">work_history</span>
                {doctor.experience}
              </span>
              <span>
                <span className="material-symbols-outlined">school</span>
                {doctor.qualification}
              </span>
              <span>
                <span className="material-symbols-outlined">mail</span>
                {doctor.email}
              </span>
            </div>
          </div>
        </div>

        <div className="hp-doc-identity-actions">
          <Button size="sm" variant="glass" icon="edit" onClick={() => onEditProfile(doctor)}>
            Edit Profile
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon="calendar_month"
            onClick={() => onChangeTab('schedule')}
          >
            Manage Schedule
          </Button>
          <Button
            size="sm"
            variant="glass"
            icon="event_note"
            onClick={() => onChangeTab('appointments')}
          >
            View Appointments
          </Button>
          <Button
            size="sm"
            variant="glass"
            icon="upload_file"
            onClick={() => onChangeTab('documents')}
          >
            Upload Documents
          </Button>
          <Button
            size="sm"
            variant={isInactive ? 'glass' : 'danger'}
            icon={isInactive ? 'how_to_reg' : 'person_off'}
            onClick={() => onToggleStatus(doctor)}
          >
            {isInactive ? 'Reactivate Doctor' : 'Deactivate Doctor'}
          </Button>
        </div>
      </GlassCard>

      {/* Profile Bubble Tabs */}
      <div className="hp-doc-tabs-shell" role="tablist" aria-label="Doctor profile sections">
        {PROFILE_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`hp-doc-tab-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => onChangeTab(tab.id)}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <DoctorOverview
          doctor={doctor}
          appointments={appointments}
          onOpenAppointments={() => onChangeTab('appointments')}
          onManageSchedule={() => onChangeTab('schedule')}
        />
      )}

      {activeTab === 'professional' && (
        <DoctorProfessionalDetails
          doctor={doctor}
          onUpdateDoctor={onUpdateDoctor}
        />
      )}

      {activeTab === 'schedule' && (
        <DoctorSchedule
          doctor={doctor}
          appointments={appointments}
          onUpdateSchedule={onUpdateSchedule}
          onAddLeave={onAddLeave}
          onUpdateLeaveStatus={onUpdateLeaveStatus}
          onRemoveLeave={onRemoveLeave}
          onOpenAppointmentInModule={onOpenAppointmentInModule}
        />
      )}

      {activeTab === 'appointments' && (
        <DoctorAppointments
          doctor={doctor}
          appointments={appointments}
          onOpenAppointmentInModule={onOpenAppointmentInModule}
          onOpenPatientInModule={onOpenPatientInModule}
        />
      )}

      {activeTab === 'documents' && (
        <DoctorDocuments
          doctor={doctor}
          onAddDocument={onAddDocument}
          onReplaceDocument={onReplaceDocument}
          onVerifyDocument={onVerifyDocument}
          onRemoveDocument={onRemoveDocument}
        />
      )}

      {activeTab === 'employment' && (
        <DoctorEmployment
          doctor={doctor}
          departments={departments}
          onUpdateDoctor={onUpdateDoctor}
        />
      )}
    </div>
  );
};

export default DoctorProfile;
