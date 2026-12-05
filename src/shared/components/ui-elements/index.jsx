/* eslint-disable react/prop-types */
import './ui-elements.css';

export const GlassCard = ({ children, className = '', interactive = false, ...rest }) => (
  <div
    className={`hp-glass-card ${interactive ? 'is-interactive' : ''} ${className}`.trim()}
    {...rest}
  >
    {children}
  </div>
);

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  trailingIcon,
  className = '',
  ...rest
}) => {
  const variantClass =
    variant === 'glass'
      ? 'hp-btn-glass'
      : variant === 'danger'
      ? 'hp-btn-danger'
      : 'hp-btn-primary';
  const sizeClass = size === 'sm' ? 'hp-btn-sm' : '';

  return (
    <button
      className={`hp-btn ${variantClass} ${sizeClass} ${className}`.trim()}
      {...rest}
    >
      {icon && <span className="material-symbols-outlined">{icon}</span>}
      <span>{children}</span>
      {trailingIcon && <span className="material-symbols-outlined">{trailingIcon}</span>}
    </button>
  );
};

export const Badge = ({ children, tone = 'blue', icon, className = '' }) => (
  <span className={`hp-badge hp-badge-${tone} ${className}`.trim()}>
    {icon && <span className="material-symbols-outlined">{icon}</span>}
    <span>{children}</span>
  </span>
);

export const Loader = ({ label = 'Loading hospital data...' }) => (
  <div className="hp-loader-wrap" role="status" aria-live="polite">
    <span className="hp-spinner" aria-hidden="true" />
    <span>{label}</span>
  </div>
);

export const Tooltip = ({ label, children }) => (
  <span className="hp-tooltip-wrap">
    {children}
    <span className="hp-tooltip-bubble" role="tooltip">
      {label}
    </span>
  </span>
);
