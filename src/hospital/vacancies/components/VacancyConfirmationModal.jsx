/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Button } from '../../../shared/components/ui-elements';
import { FormTextarea } from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';

const VacancyConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Recruitment Action',
  message = '',
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  icon = 'warning',
  requireRemarks = false,
  showRemarks = false,
  remarksLabel = 'Remarks / Reason (optional)',
  remarksPlaceholder = 'Add an audit note for this recruitment action...',
}) => {
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  const handleClose = () => {
    setRemarks('');
    setError('');
    onClose();
  };

  const handleConfirm = () => {
    if (requireRemarks && !remarks.trim()) {
      setError('Please enter a brief reason before confirming.');
      return;
    }
    onConfirm(remarks.trim());
    setRemarks('');
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} icon={icon}>
      <div className="hp-vac-confirm-body">
        <p>{message}</p>

        {(showRemarks || requireRemarks) && (
          <FormTextarea
            id="vacConfirmRemarks"
            label={remarksLabel}
            rows={3}
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value);
              if (error) setError('');
            }}
            placeholder={remarksPlaceholder}
            error={error}
          />
        )}

        <div className="hp-modal-actions">
          <Button type="button" variant="glass" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="button" variant={confirmVariant} onClick={handleConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default VacancyConfirmationModal;
