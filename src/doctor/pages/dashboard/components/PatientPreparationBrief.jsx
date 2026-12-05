/* eslint-disable react/prop-types */
import { useNavigate } from 'react-router-dom';
import { InfoCard } from '../../../../shared/components/cards';
import { Badge } from '../../../../shared/components/ui-elements';
import { EmptyState } from '../../../../shared/components/feedback';
import AiClinicalDisclaimer from '../../../components/common/AiClinicalDisclaimer';

const PatientPreparationBrief = ({
  brief,
  isReviewed = false,
  onMarkReviewed,
  patients = [],
  selectedPatientId,
  onSelectPatient,
}) => {
  const navigate = useNavigate();

  return (
    <InfoCard
      title="Pre-Visit Patient Preparation Brief"
      icon="clinical_notes"
      action={
        patients.length > 0 ? (
          <select
            className="dp-header-select"
            aria-label="Select patient for preparation brief"
            value={selectedPatientId}
            onChange={(e) => onSelectPatient(e.target.value)}
            style={{ fontSize: '0.78rem', padding: '0.28rem 0.65rem', borderRadius: '999px' }}
          >
            {patients.map((pat) => (
              <option key={pat.id} value={pat.id}>
                {pat.name} ({pat.patientId || pat.id})
              </option>
            ))}
          </select>
        ) : null
      }
    >
      {!brief ? (
        <EmptyState
          icon="person_search"
          title="No patient selected"
          description="Select a scheduled or waiting patient from your timeline to assemble a chart-grounded preparation brief."
        />
      ) : (
        <div className="dp-brief-shell">
          <div className="dp-brief-patient-bar">
            <div className="dp-brief-patient-id">
              <strong>{brief.patientName}</strong>
              <small>
                {brief.ageGender} · {brief.recentVisitsCount} recorded visit
                {brief.recentVisitsCount === 1 ? '' : 's'}
              </small>
            </div>
            <div className="dp-visit-actions">
              {brief.unreviewedLabs.length > 0 && (
                <Badge tone="amber" icon="biotech">
                  {brief.unreviewedLabs.length} Unreviewed Lab
                  {brief.unreviewedLabs.length > 1 ? 's' : ''}
                </Badge>
              )}
              <Badge tone={isReviewed ? 'green' : 'blue'} icon={isReviewed ? 'task_alt' : 'pending'}>
                {isReviewed ? 'Brief Reviewed' : 'Pending Review'}
              </Badge>
            </div>
          </div>

          <div className="dp-brief-grid">
            <div className={`dp-brief-box ${brief.allergies.length > 0 ? 'is-alert' : ''}`.trim()}>
              <span>Allergy Alerts</span>
              <div className="dp-chip-list">
                {brief.allergies.length > 0 ? (
                  brief.allergies.map((allergy) => (
                    <span className="dp-chart-chip is-danger" key={allergy}>
                      {allergy}
                    </span>
                  ))
                ) : (
                  <span className="dp-chart-empty-inline">None documented</span>
                )}
              </div>
            </div>

            <div className="dp-brief-box">
              <span>Documented Conditions</span>
              <div className="dp-chip-list">
                {brief.conditions.length > 0 ? (
                  brief.conditions.map((cond) => (
                    <span className="dp-chart-chip" key={cond}>
                      {cond}
                    </span>
                  ))
                ) : (
                  <span className="dp-chart-empty-inline">No chronic conditions noted</span>
                )}
              </div>
            </div>

            <div className="dp-brief-box">
              <span>Active Medications</span>
              <div className="dp-chip-list">
                {brief.medications.length > 0 ? (
                  brief.medications.map((med) => (
                    <span className="dp-chart-chip" key={med}>
                      {med}
                    </span>
                  ))
                ) : (
                  <span className="dp-chart-empty-inline">No active prescriptions recorded</span>
                )}
              </div>
            </div>
          </div>

          <ul className="dp-brief-checkpoints">
            {brief.checkpoints.map((cp) => (
              <li key={cp}>{cp}</li>
            ))}
          </ul>

          {brief.sourceRefs.length > 0 && (
            <div className="dp-brief-sources">
              <span>Chart Sources:</span>
              {brief.sourceRefs.map((ref) => (
                <span className="dp-source-tag" key={ref}>
                  {ref}
                </span>
              ))}
            </div>
          )}

          <AiClinicalDisclaimer label={brief.aiLabel} message={brief.safetyNotice} />

          <div className="dp-brief-footer">
            <button
              type="button"
              className={`dp-mini-btn ${isReviewed ? '' : 'is-teal'}`.trim()}
              onClick={() => onMarkReviewed(brief.patientId, !isReviewed)}
            >
              <span className="material-symbols-outlined">
                {isReviewed ? 'replay' : 'verified'}
              </span>
              {isReviewed ? 'Clear Review Flag' : 'Mark Brief Reviewed'}
            </button>

            <div className="dp-visit-actions">
              <button
                type="button"
                className="dp-mini-btn"
                onClick={() => navigate('/DoctorDashboard/medical-records')}
              >
                <span className="material-symbols-outlined">folder_shared</span>
                Full Chart
              </button>
              <button
                type="button"
                className="dp-mini-btn is-teal"
                onClick={() => navigate('/DoctorDashboard/consultations')}
              >
                <span className="material-symbols-outlined">stethoscope</span>
                Open Consultation
              </button>
            </div>
          </div>
        </div>
      )}
    </InfoCard>
  );
};

export default PatientPreparationBrief;
