/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom';
import { InfoCard } from '../../../../shared/components/cards';
import { Badge } from '../../../../shared/components/ui-elements';
import { EmptyState } from '../../../../shared/components/feedback';
import { getPriorityTone } from '../../../utils/doctorFormatters';

const CareCoordinationPreviewCard = ({
  handoffs = [],
  onAcknowledgeHandoff,
  onSelectPatient,
}) => (
  <InfoCard
    title="Care Coordination & Handoffs"
    icon="diversity_3"
    action={
      <Link to="/DoctorDashboard/care-coordination" className="dp-card-link">
        Board
        <span className="material-symbols-outlined">arrow_forward</span>
      </Link>
    }
  >
    {handoffs.length === 0 ? (
      <EmptyState
        icon="groups"
        title="No pending care handoffs"
        description="Nursing escalations, diagnostic alerts, and pharmacy checks appear here."
      />
    ) : (
      <div className="dp-stack-list">
        {handoffs.map((item) => {
          const isCoordinated = item.status === 'Coordinated';
          return (
            <div className="dp-attention-row" key={item.id}>
              <div className="dp-attention-main">
                <div className="dp-attention-top">
                  <button
                    type="button"
                    className="dp-patient-btn"
                    onClick={() => onSelectPatient(item.patientId)}
                  >
                    {item.patientName}
                  </button>
                  <Badge tone={isCoordinated ? 'green' : 'purple'}>
                    {item.status}
                  </Badge>
                  {item.priority && item.priority !== 'Normal' && (
                    <Badge tone={getPriorityTone(item.priority)}>
                      {item.priority}
                    </Badge>
                  )}
                </div>
                <p>
                  <strong>{item.category}:</strong> {item.message}
                </p>
                <small>
                  {item.fromUnit} · {item.timestamp}
                </small>
              </div>
              <div className="dp-visit-actions">
                {!isCoordinated ? (
                  <button
                    type="button"
                    className="dp-mini-btn is-teal"
                    onClick={() => onAcknowledgeHandoff(item.id)}
                  >
                    Acknowledge
                  </button>
                ) : (
                  <span className="dp-source-tag">Coordinated</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    )}
  </InfoCard>
);

export default CareCoordinationPreviewCard;
