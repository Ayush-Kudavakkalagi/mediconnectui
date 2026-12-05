/* eslint-disable react/prop-types */
import { InfoCard } from '../../../../shared/components/cards';
import { Badge } from '../../../../shared/components/ui-elements';
import { EmptyState } from '../../../../shared/components/feedback';
import {
  formatRelativeClinicalTime,
  getAppointmentStatusTone,
  getPriorityTone,
} from '../../../utils/doctorFormatters';

const WaitingRoomCard = ({
  appointments = [],
  onSelectPatient,
  onTransitionStatus,
}) => {
  const queue = appointments.filter((a) =>
    ['Checked In', 'In Consultation', 'Confirmed'].includes(a.status)
  );

  return (
    <InfoCard title="Patient Waiting Room" icon="meeting_room">
      {queue.length === 0 ? (
        <EmptyState
          icon="chair"
          title="Waiting room is clear"
          description="Checked-in and confirmed patients ready for consultation appear here in real time."
        />
      ) : (
        <div className="dp-stack-list">
          {queue.map((item) => (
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
                  <Badge tone={getAppointmentStatusTone(item.status)}>
                    {item.status}
                  </Badge>
                  {item.priority !== 'Normal' && (
                    <Badge tone={getPriorityTone(item.priority)}>
                      {item.priority}
                    </Badge>
                  )}
                </div>
                <p>{item.reasonForVisit}</p>
                <small>
                  Slot {item.startTime} · Updated {formatRelativeClinicalTime(item.updatedAt)}
                </small>
              </div>

              <div className="dp-visit-actions">
                {item.status !== 'In Consultation' ? (
                  <button
                    type="button"
                    className="dp-mini-btn is-teal"
                    onClick={() => {
                      onSelectPatient(item.patientId);
                      onTransitionStatus(item.id, 'In Consultation', 'Called from Waiting Room');
                    }}
                  >
                    Call Next
                  </button>
                ) : (
                  <button
                    type="button"
                    className="dp-mini-btn"
                    onClick={() => onSelectPatient(item.patientId)}
                  >
                    Active Brief
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </InfoCard>
  );
};

export default WaitingRoomCard;
