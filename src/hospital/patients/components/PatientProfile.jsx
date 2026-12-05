/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import {
  isPatientFollowUpRequired,
  isPatientNewThisMonth,
} from '../../../shared/services/hospitalPatientService';
import PatientStatusBadge from './PatientStatusBadge';
import PatientOverview from './PatientOverview';
import PatientPersonalInfo from './PatientPersonalInfo';
import PatientMedicalHistory from './PatientMedicalHistory';
import PatientAppointments from './PatientAppointments';
import PatientDocuments from './PatientDocuments';
import PatientInsurance from './PatientInsurance';

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'personal', label: 'Personal Information', icon: 'person' },
  { id: 'medical', label: 'Medical History', icon: 'clinical_notes' },
  { id: 'appointments', label: 'Appointments', icon: 'calendar_month' },
  { id: 'documents', label: 'Documents', icon: 'folder' },
  { id: 'insurance', label: 'Insurance', icon: 'health_and_safety' },
];

const escapeHtml = (val = '') =>
  String(val)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const PatientProfile = ({
  patient,
  activeTab,
  onChangeTab,
  onBack,
  appointments = [],
  doctors = [],
  hospitalName = 'MediConnect Partner Hospital',
  onEditProfile,
  onBookAppointment,
  onToggleStatus,
  onUpdateMedicalHistory,
  onAddDocument,
  onReplaceDocument,
  onRemoveDocument,
  onSaveInsurance,
  onOpenAppointmentInModule,
}) => {
  if (!patient) return null;

  const isNew = isPatientNewThisMonth(patient);
  const followUp = isPatientFollowUpRequired(patient, appointments);

  const handlePrintSummary = () => {
    const win = window.open('', '_blank', 'width=760,height=660');
    if (!win) {
      window.print();
      return;
    }

    const html = `<!doctype html>
<html>
  <head>
    <title>${escapeHtml(patient.name)} (${escapeHtml(patient.id)}) - Patient Summary</title>
    <style>
      body { font-family: Arial, sans-serif; color: #0b2b5c; padding: 28px; line-height: 1.5; }
      h1 { margin: 0 0 4px; font-size: 20px; }
      .sub { color: #4a658d; font-size: 13px; margin-bottom: 18px; }
      .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px 16px; margin-bottom: 14px; }
      .box h3 { margin: 0 0 8px; font-size: 14px; color: #1474e6; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; font-size: 13px; }
      .lbl { color: #5b78a0; font-size: 12px; display: block; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(hospitalName)}</h1>
    <div class="sub">Patient Administrative Summary · ${escapeHtml(patient.id)}</div>
    <div class="box">
      <h3>Patient Identity</h3>
      <div class="grid">
        <div><span class="lbl">Full Name</span><strong>${escapeHtml(patient.name)}</strong></div>
        <div><span class="lbl">Status</span><strong>${escapeHtml(patient.status)}</strong></div>
        <div><span class="lbl">Age / Gender</span><strong>${escapeHtml(String(patient.age || '—'))} yrs · ${escapeHtml(patient.gender)}</strong></div>
        <div><span class="lbl">Blood Group</span><strong>${escapeHtml(patient.bloodGroup)}</strong></div>
        <div><span class="lbl">Phone</span><strong>${escapeHtml(patient.phone || '—')}</strong></div>
        <div><span class="lbl">Email</span><strong>${escapeHtml(patient.email || '—')}</strong></div>
        <div><span class="lbl">Registration Date</span><strong>${escapeHtml(formatDate(patient.registrationDate))}</strong></div>
        <div><span class="lbl">Last Visit</span><strong>${escapeHtml(formatDate(patient.lastVisit))}</strong></div>
      </div>
    </div>
    <div class="box">
      <h3>Emergency Contact &amp; Insurance</h3>
      <div class="grid">
        <div><span class="lbl">Emergency Contact</span><strong>${escapeHtml(patient.emergencyContact?.name || 'Not recorded')} (${escapeHtml(patient.emergencyContact?.relationship || '—')})</strong></div>
        <div><span class="lbl">Emergency Phone</span><strong>${escapeHtml(patient.emergencyContact?.phone || '—')}</strong></div>
        <div><span class="lbl">Insurance Provider</span><strong>${escapeHtml(patient.insuranceInfo?.provider || 'Not recorded')}</strong></div>
        <div><span class="lbl">Policy Number</span><strong>${escapeHtml(patient.insuranceInfo?.policyNumber || '—')}</strong></div>
      </div>
    </div>
  </body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="hp-pat-profile-view">
      <div className="hp-pat-back-bar">
        <Button size="sm" variant="glass" icon="arrow_back" onClick={onBack}>
          Back to Patients Directory
        </Button>
      </div>

      {/* Patient Identity Glass Banner */}
      <GlassCard className="hp-pat-identity-card">
        <div className="hp-pat-identity-main">
          <div className="hp-pat-avatar is-xxl">
            {patient.personalInfo?.profilePhoto ? (
              <img src={patient.personalInfo.profilePhoto} alt={patient.name} />
            ) : (
              getInitials(patient.name)
            )}
          </div>

          <div className="hp-pat-identity-info">
            <div className="hp-pat-identity-name-row">
              <h1>{patient.name}</h1>
              <span className="hp-pat-id-chip">{patient.id}</span>
              <PatientStatusBadge status={patient.status} />
              {isNew && <PatientStatusBadge status="New" />}
              {followUp && <PatientStatusBadge status="Follow-up" />}
            </div>

            <div className="hp-pat-identity-meta">
              <span>
                <span className="material-symbols-outlined">wc</span>
                {patient.age !== '' ? `${patient.age} Years` : '—'} · {patient.gender}
              </span>
              <span>
                <span className="material-symbols-outlined">bloodtype</span>
                {patient.bloodGroup}
              </span>
              <span>
                <span className="material-symbols-outlined">call</span>
                {patient.phone || '—'}
              </span>
              <span>
                <span className="material-symbols-outlined">mail</span>
                {patient.email || 'No email'}
              </span>
            </div>
          </div>
        </div>

        <div className="hp-pat-identity-actions">
          <Button size="sm" variant="glass" icon="edit" onClick={() => onEditProfile(patient)}>
            Edit Profile
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon="calendar_add_on"
            disabled={patient.status === 'Inactive'}
            onClick={() => onBookAppointment(patient)}
          >
            Book Appointment
          </Button>
          <Button
            size="sm"
            variant="glass"
            icon="upload_file"
            onClick={() => onChangeTab('documents')}
          >
            Upload Document
          </Button>
          <Button size="sm" variant="glass" icon="print" onClick={handlePrintSummary}>
            Print Summary
          </Button>
          <Button
            size="sm"
            variant={patient.status === 'Inactive' ? 'glass' : 'danger'}
            icon={patient.status === 'Inactive' ? 'how_to_reg' : 'person_off'}
            onClick={() => onToggleStatus(patient)}
          >
            {patient.status === 'Inactive' ? 'Reactivate' : 'Deactivate'}
          </Button>
        </div>
      </GlassCard>

      {/* Profile Internal Bubble Tabs */}
      <div className="hp-pat-tabs-shell" role="tablist" aria-label="Patient profile sections">
        {PROFILE_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`hp-pat-tab-btn ${isActive ? 'is-active' : ''}`}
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

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <PatientOverview
          patient={patient}
          appointments={appointments}
          onOpenAppointments={() => onChangeTab('appointments')}
          onBookAppointment={() => onBookAppointment(patient)}
        />
      )}

      {activeTab === 'personal' && (
        <PatientPersonalInfo
          patient={patient}
          onEdit={() => onEditProfile(patient)}
        />
      )}

      {activeTab === 'medical' && (
        <PatientMedicalHistory
          patient={patient}
          doctors={doctors}
          onUpdateMedicalHistory={onUpdateMedicalHistory}
        />
      )}

      {activeTab === 'appointments' && (
        <PatientAppointments
          patient={patient}
          appointments={appointments}
          onBookAppointment={() => onBookAppointment(patient)}
          onOpenAppointmentInModule={onOpenAppointmentInModule}
        />
      )}

      {activeTab === 'documents' && (
        <PatientDocuments
          patient={patient}
          onAddDocument={onAddDocument}
          onReplaceDocument={onReplaceDocument}
          onRemoveDocument={onRemoveDocument}
        />
      )}

      {activeTab === 'insurance' && (
        <PatientInsurance
          patient={patient}
          onSaveInsurance={onSaveInsurance}
        />
      )}
    </div>
  );
};

export default PatientProfile;
