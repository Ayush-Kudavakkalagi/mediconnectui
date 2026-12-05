/* eslint-disable react/prop-types */
import { useEffect } from 'react';
import { Button } from '../ui-elements';
import './modals.css';

export const Modal = ({
  isOpen,
  onClose,
  title,
  icon,
  size = 'md',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="hp-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`hp-modal-dialog ${size === 'lg' ? 'is-lg' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hp-modal-head">
          <div className="hp-modal-title-wrap">
            {icon && (
              <span className="hp-modal-icon" aria-hidden="true">
                <span className="material-symbols-outlined">{icon}</span>
              </span>
            )}
            <h3>{title}</h3>
          </div>
          <button
            type="button"
            className="hp-modal-close-btn"
            aria-label="Close modal"
            onClick={onClose}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} icon="warning">
    <p style={{ color: '#3b5478', fontSize: '0.94rem', lineHeight: 1.6, margin: 0 }}>
      {message}
    </p>
    <div className="hp-modal-actions">
      <Button type="button" variant="glass" onClick={onClose}>
        Cancel
      </Button>
      <Button
        type="button"
        variant={confirmVariant}
        onClick={() => {
          onConfirm();
          onClose();
        }}
      >
        {confirmLabel}
      </Button>
    </div>
  </Modal>
);
