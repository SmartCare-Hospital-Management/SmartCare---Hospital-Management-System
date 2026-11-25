// ---------------------------------------------------------------------
// Details window for a document that has line items
// (prescription -> medicines, lab order -> tests, bill -> charges).
// Shows the items and lets permitted users add / remove / edit them.
// ---------------------------------------------------------------------
import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useLookups } from '../hooks/useLookups';
import { validateForm } from '../utils/validation';
import Modal from './Modal';
import Alert from './Alert';
import Loading from './Loading';
import DataTable from './DataTable';
import RecordForm from './RecordForm';
import ConfirmDialog from './ConfirmDialog';

export default function ItemsManager({
  title,
  endpoint,
  id,
  itemIdField,
  itemLabel,
  itemColumns,
  addFields = [],
  emptyItem = {},
  canAdd = false,
  canRemove = false,
  edit, // { fields, toForm(item), canEdit(item, doc), label }
  renderHeader,
  renderExtra,
  onClose,
  onChanged,
}) {
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ ...emptyItem });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null); // item being edited
  const [toRemove, setToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);

  const sources = {};
  [...addFields, ...(edit ? edit.fields : [])].forEach((f) => {
    if (f.optionsFrom) sources[f.name] = f.optionsFrom;
  });
  const { lookups } = useLookups(sources);

  const load = useCallback(async () => {
    try {
      setDoc(await api.get(`${endpoint}/${id}`));
    } catch (err) {
      setError(err.message);
    }
  }, [endpoint, id]);

  useEffect(() => {
    load();
  }, [load]);

  const changed = (message) => {
    setSuccess(message);
    setError('');
    load();
    if (onChanged) onChanged();
  };

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const fieldsInUse = editing ? edit.fields : addFields;

  const submit = async (e) => {
    e.preventDefault();
    const errors = validateForm(fieldsInUse, form, editing ? 'edit' : 'create');
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setSaving(true);
    try {
      if (editing) {
        const res = await api.put(`${endpoint}/${id}/items/${editing[itemIdField]}`, form);
        setEditing(null);
        changed(res.message);
      } else {
        const res = await api.post(`${endpoint}/${id}/items`, form);
        changed(res.message);
      }
      setForm({ ...emptyItem });
    } catch (err) {
      setError(err.message);
      setSuccess('');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item) => {
    setEditing(item);
    setForm(edit.toForm(item));
    setFormErrors({});
  };

  const cancelEdit = () => {
    setEditing(null);
    setForm({ ...emptyItem });
    setFormErrors({});
  };

  const remove = async () => {
    setRemoving(true);
    try {
      const res = await api.del(`${endpoint}/${id}/items/${toRemove[itemIdField]}`);
      changed(res.message);
    } catch (err) {
      setError(err.message);
      setSuccess('');
    } finally {
      setRemoving(false);
      setToRemove(null);
    }
  };

  const showActions = canRemove || (edit && doc && doc.items.some((i) => edit.canEdit(i, doc)));

  return (
    <Modal title={title} onClose={onClose} wide>
      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      {!doc ? (
        !error && <Loading />
      ) : (
        <>
          {renderHeader && <div className="doc-header">{renderHeader(doc)}</div>}

          <h3 className="section-title">{itemLabel}s</h3>
          <DataTable
            columns={itemColumns}
            rows={doc.items}
            rowKey={itemIdField}
            emptyTitle={`No ${itemLabel.toLowerCase()}s`}
            actions={
              showActions
                ? (item) => (
                    <div className="row-actions">
                      {edit && edit.canEdit(item, doc) && (
                        <button type="button" className="btn btn-light btn-sm" onClick={() => startEdit(item)}>
                          {edit.label || 'Edit'}
                        </button>
                      )}
                      {canRemove && (
                        <button type="button" className="btn btn-danger-light btn-sm" onClick={() => setToRemove(item)}>
                          Remove
                        </button>
                      )}
                    </div>
                  )
                : null
            }
          />

          {renderExtra && renderExtra(doc)}

          {(editing || (canAdd && addFields.length > 0)) && (
            <form className="inline-form" onSubmit={submit} noValidate>
              <h3 className="section-title">{editing ? `${edit.label || 'Edit'}: ${edit.title(editing)}` : `Add ${itemLabel.toLowerCase()}`}</h3>
              <RecordForm fields={fieldsInUse} form={form} setField={setField} errors={formErrors} lookups={lookups} mode={editing ? 'edit' : 'create'} />
              <div className="form-actions">
                {editing && (
                  <button type="button" className="btn btn-light" onClick={cancelEdit} disabled={saving}>
                    Cancel
                  </button>
                )}
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Save' : `Add ${itemLabel.toLowerCase()}`}
                </button>
              </div>
            </form>
          )}
        </>
      )}

      {toRemove && (
        <ConfirmDialog
          message={`Remove this ${itemLabel.toLowerCase()}?`}
          confirmLabel="Remove"
          busy={removing}
          onConfirm={remove}
          onCancel={() => setToRemove(null)}
        />
      )}
    </Modal>
  );
}
