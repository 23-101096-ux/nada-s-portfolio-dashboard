import { useState } from "react";
import Modal from "./Modal.jsx";

/* "Are you sure?" box used before every delete */
export default function ConfirmDialog({ title = "Delete this item?", text, confirmLabel = "Delete", onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={title} onClose={onCancel} footer={
      <>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn--danger" disabled={busy} onClick={async () => { setBusy(true); await onConfirm(); setBusy(false); }}>{busy ? "Deleting…" : confirmLabel}</button>
      </>
    }>
      <p className="muted">{text || "This cannot be undone."}</p>
    </Modal>
  );
}
