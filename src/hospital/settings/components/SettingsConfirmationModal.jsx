/* eslint-disable react/prop-types */
import { Button } from '../../../shared/components/ui-elements';
import { Modal } from '../../../shared/components/modals';

const SettingsConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Settings Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  icon = 'warning',
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} icon={icon}>
    <div className="hp-set-confirm-wrap">
      <p>{message}</p>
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
    </div>
  </Modal>
);

export default SettingsConfirmationModal;
