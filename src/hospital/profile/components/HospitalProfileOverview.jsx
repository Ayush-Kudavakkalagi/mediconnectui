/* eslint-disable react/prop-types */
import { InfoCard, StatCard } from '../../../shared/components/cards';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { deriveVerificationStatus } from '../../../shared/services/hospitalProfileService';
import { formatDate, getInitials } from '../../../shared/utils/formatters';

const HospitalProfileOverview = ({ profile, onNavigateSection }) => {
  const verification = deriveVerificationStatus(profile);
  const activeDepartments = (profile.departments || []).filter((d) => d.active);
  const enabledFacilities = (profile.facilities || []).filter((f) => f.enabled);
  const branches = profile.branches || [];
  const documents = profile.documents || [];

  const fullAddress = [
    profile.address,
    profile.area,
    profile.city,
    profile.state,
    profile.pinCode,
    profile.country,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="hp-prof-overview-stack">
      {/* A. Cover & Identity Summary + B. About Hospital */}
      <InfoCard
        title="About the Hospital"
        icon="apartment"
        action={
          <Button
            type="button"
            size="sm"
            variant="glass"
            icon="edit"
            onClick={() => onNavigateSection('basic')}
          >
            Edit Basic Info
          </Button>
        }
      >
        <div className="hp-overview-identity-strip">
          <div className="hp-overview-mini-logo">
            {profile.logo ? (
              <img src={profile.logo} alt={profile.name} />
            ) : (
              getInitials(profile.name)
            )}
          </div>
          <div className="hp-overview-id-copy">
            <div className="hp-overview-id-title">
              <h3>{profile.name}</h3>
              <Badge tone={verification.tone} icon={verification.icon}>
                {verification.label}
              </Badge>
            </div>
            <p>
              {profile.registrationId} · {profile.hospitalType} ·{' '}
              {[profile.city, profile.state].filter(Boolean).join(', ')}
            </p>
          </div>
        </div>

        <p className="hp-overview-about-text">{profile.about}</p>
        {profile.description && (
          <p className="hp-overview-about-sub">{profile.description}</p>
        )}
      </InfoCard>

      {/* C. Hospital Statistics */}
      <section className="hp-overview-stats-grid" aria-label="Hospital statistics summary">
        <StatCard
          label="Established Year"
          value={profile.yearEstablished || '—'}
          icon="calendar_today"
          tone="blue"
        />
        <StatCard
          label="Total Beds"
          value={profile.totalBeds || '0'}
          icon="bed"
          tone="amber"
        />
        <StatCard
          label="Total Doctors"
          value={profile.totalDoctors || '0'}
          icon="stethoscope"
          tone="green"
        />
        <StatCard
          label="Total Employees"
          value={profile.totalEmployees || '0'}
          icon="groups"
          tone="purple"
        />
        <StatCard
          label="Active Departments"
          value={String(activeDepartments.length)}
          icon="medical_services"
          tone="blue"
        />
        <StatCard
          label="Hospital Branches"
          value={String(branches.length)}
          icon="hub"
          tone="green"
        />
      </section>

      {/* D. Contact Details & G. Hospital Administration */}
      <div className="hp-prof-two-col">
        <InfoCard
          title="Public Contact Details"
          icon="call"
          action={
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="edit"
              onClick={() => onNavigateSection('contact')}
            >
              Edit
            </Button>
          }
        >
          <div className="hp-overview-kv-list">
            <div>
              <span>Official Email</span>
              <strong>{profile.email || '—'}</strong>
            </div>
            <div>
              <span>Primary Contact</span>
              <strong>{profile.number || '—'}</strong>
            </div>
            <div>
              <span>Emergency Number</span>
              <strong>{profile.emergencyNumber || '—'}</strong>
            </div>
            <div>
              <span>Website</span>
              <strong>{profile.website || '—'}</strong>
            </div>
            <div>
              <span>Complete Address</span>
              <strong>{fullAddress || '—'}</strong>
            </div>
          </div>
        </InfoCard>

        <InfoCard
          title="Hospital Administration"
          icon="admin_panel_settings"
          action={
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="edit"
              onClick={() => onNavigateSection('administration')}
            >
              Edit
            </Button>
          }
        >
          <div className="hp-overview-kv-list">
            <div>
              <span>Administrator</span>
              <strong>{profile.adminName || '—'}</strong>
            </div>
            <div>
              <span>Admin Email</span>
              <strong>{profile.adminEmail || '—'}</strong>
            </div>
            <div>
              <span>Medical Director</span>
              <strong>{profile.medicalDirector || '—'}</strong>
            </div>
            <div>
              <span>Medical Superintendent</span>
              <strong>{profile.medicalSuperintendent || '—'}</strong>
            </div>
            <div>
              <span>HR Manager</span>
              <strong>
                {profile.hrManagerName || '—'}
                {profile.hrEmail ? ` (${profile.hrEmail})` : ''}
              </strong>
            </div>
          </div>
        </InfoCard>
      </div>

      {/* E. Active Departments & F. Enabled Facilities */}
      <div className="hp-prof-two-col">
        <InfoCard
          title={`Departments & Specialties (${activeDepartments.length})`}
          icon="medical_services"
          action={
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="edit"
              onClick={() => onNavigateSection('departments')}
            >
              Manage
            </Button>
          }
        >
          {activeDepartments.length > 0 ? (
            <div className="hp-overview-tag-cloud">
              {activeDepartments.map((dept) => (
                <span key={dept.id} className="hp-overview-glass-pill">
                  <span className="material-symbols-outlined">medical_services</span>
                  {dept.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="hp-overview-empty-text">No active departments added yet.</p>
          )}
        </InfoCard>

        <InfoCard
          title={`Facilities & Services (${enabledFacilities.length})`}
          icon="local_pharmacy"
          action={
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="edit"
              onClick={() => onNavigateSection('facilities')}
            >
              Manage
            </Button>
          }
        >
          {enabledFacilities.length > 0 ? (
            <div className="hp-overview-tag-cloud">
              {enabledFacilities.map((fac) => (
                <span key={fac.id} className="hp-overview-glass-pill is-green">
                  <span className="material-symbols-outlined">{fac.icon}</span>
                  {fac.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="hp-overview-empty-text">No facilities enabled yet.</p>
          )}
        </InfoCard>
      </div>

      {/* H. Documents & Certifications + I. Branch Information */}
      <div className="hp-prof-two-col">
        <InfoCard
          title={`Documents & Certifications (${documents.length})`}
          icon="verified_user"
          action={
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="upload_file"
              onClick={() => onNavigateSection('documents')}
            >
              Manage
            </Button>
          }
        >
          {documents.length > 0 ? (
            <div className="hp-overview-sub-list">
              {documents.map((doc) => (
                <GlassCard key={doc.id} className="hp-overview-mini-row">
                  <div>
                    <strong>{doc.title}</strong>
                    <small>
                      {doc.type} · Expiry:{' '}
                      {doc.expiryDate ? formatDate(doc.expiryDate) : 'N/A'}
                    </small>
                  </div>
                  <Badge
                    tone={
                      doc.status === 'Verified'
                        ? 'green'
                        : doc.status === 'Pending Verification'
                        ? 'amber'
                        : 'gray'
                    }
                  >
                    {doc.status}
                  </Badge>
                </GlassCard>
              ))}
            </div>
          ) : (
            <p className="hp-overview-empty-text">No certifications uploaded yet.</p>
          )}
        </InfoCard>

        <InfoCard
          title={`Branch Information (${branches.length})`}
          icon="hub"
          action={
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="edit"
              onClick={() => onNavigateSection('location')}
            >
              Manage
            </Button>
          }
        >
          {branches.length > 0 ? (
            <div className="hp-overview-sub-list">
              {branches.map((br) => (
                <GlassCard key={br.id} className="hp-overview-mini-row">
                  <div>
                    <strong>{br.name}</strong>
                    <small>
                      {br.address} · {br.phone}
                    </small>
                  </div>
                  <Badge tone={br.status === 'Active' ? 'green' : 'gray'}>
                    {br.status}
                  </Badge>
                </GlassCard>
              ))}
            </div>
          ) : (
            <p className="hp-overview-empty-text">No branches configured yet.</p>
          )}
        </InfoCard>
      </div>
    </div>
  );
};

export default HospitalProfileOverview;
