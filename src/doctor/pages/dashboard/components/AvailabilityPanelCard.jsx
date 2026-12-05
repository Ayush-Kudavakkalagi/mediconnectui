/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom';
import { InfoCard } from '../../../../shared/components/cards';
import { Badge } from '../../../../shared/components/ui-elements';

const AVAILABILITY_OPTIONS = ['Available', 'Busy', 'On Leave'];

const AvailabilityPanelCard = ({
  activeDoctor,
  scheduleMeta,
  onUpdateAvailability,
}) => {
  const currentStatus = activeDoctor?.availability || 'Available';
  const statusTone =
    currentStatus === 'Available'
      ? 'green'
      : currentStatus === 'Busy'
        ? 'amber'
        : 'red';

  return (
    <InfoCard
      title="Shift & Availability"
      icon="schedule"
      action={
        <Link to="/DoctorDashboard/availability" className="dp-card-link">
          Manage Shifts
          <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
      }
    >
      <div className="dp-avail-modes" role="group" aria-label="Doctor live duty status">
        {AVAILABILITY_OPTIONS.map((mode) => (
          <button
            key={mode}
            type="button"
            className={`dp-avail-btn ${currentStatus === mode ? 'is-active' : ''}`.trim()}
            onClick={() => onUpdateAvailability(mode)}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="dp-avail-kv-list">
        <div>
          <span>Live Duty State</span>
          <Badge tone={statusTone}>{currentStatus}</Badge>
        </div>
        <div>
          <span>Today ({scheduleMeta.todayKey})</span>
          <strong>
            {scheduleMeta.isWorkingToday
              ? `${scheduleMeta.startTime} – ${scheduleMeta.endTime}`
              : 'Off Duty'}
          </strong>
        </div>
        <div>
          <span>Break Window</span>
          <strong>{scheduleMeta.breakWindow}</strong>
        </div>
        <div>
          <span>Slot Duration</span>
          <strong>{scheduleMeta.slotMinutes} mins</strong>
        </div>
        <div>
          <span>Weekly Pattern</span>
          <strong>{scheduleMeta.weeklySummary || 'Mon–Sat OPD'}</strong>
        </div>
      </div>
    </InfoCard>
  );
};

export default AvailabilityPanelCard;
