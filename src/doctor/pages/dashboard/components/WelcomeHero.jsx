/* eslint-disable react/prop-types */
import { useNavigate } from 'react-router-dom';
import { Badge, Button, GlassCard } from '../../../../shared/components/ui-elements';
import { formatDate } from '../../../../shared/utils/formatters';
import { getDoctorDisplayName } from '../../../utils/doctorFormatters';

const WelcomeHero = ({ activeDoctor, hospitalProfile, scheduleMeta, todayIso }) => {
  const navigate = useNavigate();
  const displayName = getDoctorDisplayName(activeDoctor);

  return (
    <GlassCard className="dp-welcome-card">
      <div className="dp-welcome-copy">
        <div className="dp-welcome-badges">
          <Badge tone="blue" icon="ecg_heart">
            Doctor Portal · {activeDoctor?.department || 'General Medicine'}
          </Badge>
          {activeDoctor?.doctorId && (
            <Badge tone="purple" icon="badge">
              {activeDoctor.doctorId}
            </Badge>
          )}
          {activeDoctor?.isDemoSession && (
            <Badge tone="amber" icon="science">
              Preview Mode · Local Mock Data
            </Badge>
          )}
        </div>

        <h1 className="dp-welcome-greeting">
          Welcome back, {displayName}
        </h1>
        <p className="dp-welcome-sub">
          {activeDoctor?.employmentInfo?.designation || 'Attending Physician'} at{' '}
          {hospitalProfile?.name || 'MediConnect Partner Hospital'} · Today is{' '}
          {formatDate(todayIso)}.
        </p>
      </div>

      <div className="dp-welcome-right">
        <span className="dp-shift-pill">
          <span className="material-symbols-outlined">schedule</span>
          {scheduleMeta.isWorkingToday
            ? `Today's Clinic: ${scheduleMeta.startTime} – ${scheduleMeta.endTime} · ${scheduleMeta.slotMinutes}m slots`
            : 'Off Scheduled OPD Duty Today'}
        </span>

        <div className="dp-welcome-actions">
          <Button
            type="button"
            variant="glass"
            size="sm"
            icon="auto_awesome"
            onClick={() => navigate('/DoctorDashboard/clinical-assistant')}
          >
            Clinical Assistant
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon="stethoscope"
            onClick={() => navigate('/DoctorDashboard/consultations')}
          >
            Open Consultations
          </Button>
        </div>
      </div>
    </GlassCard>
  );
};

export default WelcomeHero;
