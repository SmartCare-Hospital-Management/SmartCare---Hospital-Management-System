// "Are you sure?" dialog shown before deleting
import Modal from './Modal';

export default function ConfirmDialog({ title = 'Please confirm', message, confirmLabel = 'Delete', busy, onConfirm, onCancel }) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn btn-light" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Please wait...' : confirmLabel}
          </button>
        </>
      }
    >
      <p>{message}</p>
      <p className="muted">This action cannot be undone.</p>
    </Modal>
  );
}
