/* eslint-disable react/prop-types */
import './feedback.css';

export const ToastContainer = ({ toasts = [], onRemove }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="hp-toast-stack" role="region" aria-label="Notifications">
      {toasts.map((toast) => (
        <div key={toast.id} className={`hp-toast is-${toast.type || 'success'}`}>
          <div className="hp-toast-body">
            <span className="material-symbols-outlined hp-toast-icon">
              {toast.type === 'error'
                ? 'error'
                : toast.type === 'info'
                ? 'info'
                : 'check_circle'}
            </span>
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            className="hp-toast-close"
            aria-label="Dismiss notification"
            onClick={() => onRemove(toast.id)}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 17 }}>
              close
            </span>
          </button>
        </div>
      ))}
    </div>
  );
};

export const AlertMessage = ({ type = 'info', children }) => (
  <div className={`hp-alert is-${type}`} role="alert">
    <span className="material-symbols-outlined">
      {type === 'error' ? 'error' : type === 'success' ? 'check_circle' : 'info'}
    </span>
    <span>{children}</span>
  </div>
);

export const EmptyState = ({ icon = 'inbox', title, description, action }) => (
  <div className="hp-empty-state">
    <span className="material-symbols-outlined" aria-hidden="true">
      {icon}
    </span>
    <h3>{title}</h3>
    {description && <p>{description}</p>}
    {action && <div style={{ marginTop: '1rem' }}>{action}</div>}
  </div>
);
