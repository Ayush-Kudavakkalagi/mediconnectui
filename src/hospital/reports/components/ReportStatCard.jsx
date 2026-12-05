/* eslint-disable react/prop-types */

const ReportStatCard = ({
  label,
  value,
  caption,
  trend,
  trendPositive = null,
  icon,
  tone = 'blue',
  unavailable = false,
  onClick,
}) => {
  const Tag = onClick ? 'button' : 'article';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`hp-stat-card hp-rep-kpi-card tone-${tone} ${
        unavailable ? 'is-unavailable' : ''
      } ${onClick ? 'is-clickable' : ''}`}
    >
      <div className="hp-rep-kpi-top">
        <div className="hp-stat-icon" aria-hidden="true">
          <span className="material-symbols-outlined">{icon}</span>
        </div>
        {trend && (
          <span
            className={`hp-rep-kpi-trend ${
              trendPositive === true
                ? 'is-up'
                : trendPositive === false
                ? 'is-down'
                : 'is-neutral'
            }`}
          >
            {trendPositive !== null && (
              <span className="material-symbols-outlined">
                {trendPositive ? 'trending_up' : 'trending_down'}
              </span>
            )}
            <span>{trend}</span>
          </span>
        )}
      </div>

      <div className="hp-stat-body">
        <p className="hp-stat-label">{label}</p>
        <div className={`hp-stat-value ${unavailable ? 'is-muted' : ''}`}>{value}</div>
        {caption && <span className="hp-rep-kpi-caption">{caption}</span>}
      </div>

      {onClick && (
        <span className="hp-rep-kpi-drill">
          Drill down <span className="material-symbols-outlined">arrow_forward</span>
        </span>
      )}
    </Tag>
  );
};

export default ReportStatCard;
