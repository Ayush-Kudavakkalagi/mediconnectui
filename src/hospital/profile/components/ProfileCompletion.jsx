/* eslint-disable react/prop-types */
import { Badge } from '../../../shared/components/ui-elements';
import {
  calculateProfileCompletion,
  deriveVerificationStatus,
} from '../../../shared/services/hospitalProfileService';

const ProfileCompletion = ({ profile }) => {
  const { percentage, completedCount, totalCount } =
    calculateProfileCompletion(profile);
  const status = deriveVerificationStatus(profile);

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="hp-prof-ring-row">
      <div
        className="hp-prof-ring-wrap"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Profile completion ${percentage}%`}
      >
        <svg className="hp-prof-ring-svg" viewBox="0 0 84 84">
          <defs>
            <linearGradient id="mcRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2b8cf7" />
              <stop offset="100%" stopColor="#0f5ec2" />
            </linearGradient>
          </defs>
          <circle
            className="hp-prof-ring-track"
            cx="42"
            cy="42"
            r={radius}
          />
          <circle
            className="hp-prof-ring-fill"
            cx="42"
            cy="42"
            r={radius}
            stroke="url(#mcRingGrad)"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <span className="hp-prof-ring-value">{percentage}%</span>
      </div>

      <div className="hp-prof-ring-meta">
        <h3>Profile Completion</h3>
        <p>
          {completedCount} of {totalCount} fields completed
        </p>
        <Badge tone={status.tone} icon={status.icon}>
          {status.label}
        </Badge>
      </div>
    </div>
  );
};

export default ProfileCompletion;
