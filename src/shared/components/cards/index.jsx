/* eslint-disable react/prop-types */
import { GlassCard } from '../ui-elements';
import './cards.css';

const waveFills = {
  blue: '#dbeafe',
  purple: '#ede9fe',
  green: '#d1fae5',
  amber: '#fef3c7',
};

export const StatCard = ({
  label,
  value,
  trend,
  icon,
  tone = 'blue',
}) => (
  <article className={`hp-stat-card tone-${tone}`}>
    <div className="hp-stat-icon" aria-hidden="true">
      <span className="material-symbols-outlined">{icon}</span>
    </div>
    <div className="hp-stat-body">
      <p className="hp-stat-label">{label}</p>
      <div className="hp-stat-value">{value}</div>
      {trend && (
        <span className="hp-stat-trend">
          <span className="material-symbols-outlined">arrow_upward</span>
          {trend}
        </span>
      )}
    </div>
    <svg
      className="hp-stat-wave"
      viewBox="0 0 120 55"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0,45 C28,42 36,16 64,24 C86,30 98,8 120,16 L120,55 L0,55 Z"
        fill={waveFills[tone] || waveFills.blue}
      />
    </svg>
  </article>
);

export const InfoCard = ({
  title,
  icon,
  action,
  children,
  className = '',
}) => (
  <GlassCard className={`hp-info-card ${className}`.trim()}>
    {(title || action) && (
      <div className="hp-info-card-head">
        {title && (
          <h2 className="hp-info-card-title">
            {icon && <span className="material-symbols-outlined">{icon}</span>}
            <span>{title}</span>
          </h2>
        )}
        {action}
      </div>
    )}
    {children}
  </GlassCard>
);

export const ActivityItem = ({ icon, tone = 'blue', title, subtitle, time }) => (
  <div className="hp-activity-row">
    <div className="hp-activity-left">
      <span className={`hp-activity-icon tone-${tone}`} aria-hidden="true">
        <span className="material-symbols-outlined">{icon}</span>
      </span>
      <div>
        <div className="hp-activity-title">{title}</div>
        <div className="hp-activity-sub">{subtitle}</div>
      </div>
    </div>
    <span className="hp-activity-time">{time}</span>
  </div>
);
