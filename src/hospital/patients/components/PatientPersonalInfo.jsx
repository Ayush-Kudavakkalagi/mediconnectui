/* eslint-disable react/prop-types */
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import { formatDate } from '../../../shared/utils/formatters';

const PatientPersonalInfo = ({ patient, onEdit }) => {
  const p = patient.personalInfo || {};
  const c = patient.contactInfo || {};
  const e = patient.emergencyContact || {};

  return (
    <div className="hp-pat-personal-stack">
      <GlassCard className="hp-pat-section-card">
        <div className="hp-pat-section-card-head">
          <div>
            <h3>Identity &amp; Demographics</h3>
            <small>Verified registration profile details</small>
          </div>
          <Button size="sm" variant="glass" icon="edit" onClick={onEdit}>
            Edit Personal Details
          </Button>
        </div>

        <div className="hp-pat-detail-grid">
          <div>
            <span>Full Legal Name</span>
            <strong>{patient.name}</strong>
          </div>
          <div>
            <span>Patient ID</span>
            <strong>{patient.id}</strong>
          </div>
          <div>
            <span>Date of Birth</span>
            <strong>{p.dateOfBirth ? formatDate(p.dateOfBirth) : 'Not recorded'}</strong>
          </div>
          <div>
            <span>Age / Gender</span>
            <strong>
              {patient.age !== '' ? `${patient.age} Years` : '—'} · {patient.gender}
            </strong>
          </div>
          <div>
            <span>Blood Group</span>
            <strong>{patient.bloodGroup || 'Unknown'}</strong>
          </div>
          <div>
            <span>Marital Status</span>
            <strong>{p.maritalStatus || 'Not specified'}</strong>
          </div>
          <div>
            <span>Nationality</span>
            <strong>{p.nationality || 'Not specified'}</strong>
          </div>
          <div>
            <span>Preferred Language</span>
            <strong>{p.preferredLanguage || 'Not specified'}</strong>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="hp-pat-section-card">
        <div className="hp-pat-section-card-head">
          <div>
            <h3>Contact &amp; Address Information</h3>
            <small>Primary communication channels &amp; residence</small>
          </div>
        </div>

        <div className="hp-pat-detail-grid">
          <div>
            <span>Mobile Number</span>
            <strong>{c.phone || patient.phone || 'Not recorded'}</strong>
          </div>
          <div>
            <span>Alternate Phone</span>
            <strong>{c.alternatePhone || 'None'}</strong>
          </div>
          <div>
            <span>Email Address</span>
            <strong>{c.email || patient.email || 'Not recorded'}</strong>
          </div>
          <div>
            <span>Residential Address</span>
            <strong>{c.address || 'Not recorded'}</strong>
          </div>
          <div>
            <span>City / State</span>
            <strong>
              {[c.city, c.state].filter(Boolean).join(', ') || 'Not recorded'}
            </strong>
          </div>
          <div>
            <span>PIN Code / Country</span>
            <strong>
              {[c.pinCode, c.country].filter(Boolean).join(' · ') || 'Not recorded'}
            </strong>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="hp-pat-section-card">
        <div className="hp-pat-section-card-head">
          <div>
            <h3>Emergency Contact</h3>
            <small>Authorized point of contact for urgent notifications</small>
          </div>
        </div>

        <div className="hp-pat-detail-grid">
          <div>
            <span>Contact Name</span>
            <strong>{e.name || 'Not recorded'}</strong>
          </div>
          <div>
            <span>Relationship</span>
            <strong>{e.relationship || 'Not recorded'}</strong>
          </div>
          <div>
            <span>Primary Mobile</span>
            <strong>{e.phone || 'Not recorded'}</strong>
          </div>
          <div>
            <span>Alternate Number</span>
            <strong>{e.alternatePhone || 'None'}</strong>
          </div>
        </div>

        {patient.notes && (
          <div className="hp-pat-note-banner">
            <span>Administrative Notes:</span>
            <p>{patient.notes}</p>
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default PatientPersonalInfo;
