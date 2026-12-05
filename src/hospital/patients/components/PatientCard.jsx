/* eslint-disable react/prop-types */
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import {
  isPatientFollowUpRequired,
  isPatientNewThisMonth,
} from '../../../shared/services/hospitalPatientService';
import PatientStatusBadge from './PatientStatusBadge';

const PatientCard = ({
  patient,
  appointments = [],
  metrics,
  onViewProfile,
  onEdit,
  onToggleStatus,
}) => {
  const isNew = isPatientNewThisMonth(patient);
  const followUp = isPatientFollowUpRequired(patient, appointments);
  const lastVisitDisplay = metrics?.latestVisitDate || patient.lastVisit;

  return (
    <article className="hp-pat-mobile-card hp-glass-card">
      <div className="hp-pat-mobile-top">
        <div className="hp-pat-person-cell">
          <span className="hp-pat-avatar">
            {patient.personalInfo?.profilePhoto ? (
              <img src={patient.personalInfo.profilePhoto} alt={patient.name} />
            ) : (
              getInitials(patient.name)
            )}
          </span>
          <div>
            <strong>{patient.name}</strong>
            <small>
              {patient.id} · Reg. {formatDate(patient.registrationDate)}
            </small>
          </div>
        </div>

        <div className="hp-pat-badge-cluster">
          <PatientStatusBadge status={patient.status} />
          {patient.isDraft && <PatientStatusBadge status="Draft" />}
        </div>
      </div>

      <div className="hp-pat-mobile-meta">
        <span>
          <span className="material-symbols-outlined">wc</span>
          {patient.age !== '' ? `${patient.age} yrs` : '—'} · {patient.gender}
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
          <span className="material-symbols-outlined">calendar_month</span>
          {metrics?.totalCount || 0} Appts · Last {formatDate(lastVisitDisplay)}
        </span>
      </div>

      {(isNew || followUp) && (
        <div className="hp-pat-badge-cluster">
          {isNew && <PatientStatusBadge status="New" />}
          {followUp && <PatientStatusBadge status="Follow-up" />}
        </div>
      )}

      <div className="hp-pat-mobile-actions">
        <button
          type="button"
          className="hp-btn hp-btn-primary hp-btn-sm"
          onClick={() => onViewProfile(patient, 'overview')}
        >
          <span className="material-symbols-outlined">visibility</span>
          View Patient
        </button>
        <button
          type="button"
          className="hp-btn hp-btn-glass hp-btn-sm"
          onClick={() => onEdit(patient)}
        >
          <span className="material-symbols-outlined">edit</span>
          Edit
        </button>
        <button
          type="button"
          className={`hp-btn ${
            patient.status === 'Inactive' ? 'hp-btn-glass' : 'hp-btn-danger'
          } hp-btn-sm`}
          onClick={() => onToggleStatus(patient)}
        >
          <span className="material-symbols-outlined">
            {patient.status === 'Inactive' ? 'how_to_reg' : 'person_off'}
          </span>
          {patient.status === 'Inactive' ? 'Reactivate' : 'Deactivate'}
        </button>
      </div>
    </article>
  );
};

export default PatientCard;
