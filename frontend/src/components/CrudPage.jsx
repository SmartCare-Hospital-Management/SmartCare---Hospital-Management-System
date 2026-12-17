// ---------------------------------------------------------------------
// CrudPage: one reusable screen for "list + search + filter + add +
// edit + delete". Every module page passes a small configuration:
// ---------------------------------------------------------------------
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { can } from '../config/permissions';
import { useLookups, optionsForField } from '../hooks/useLookups';
import { validateForm, isFieldVisible } from '../utils/validation';
import { today } from '../utils/format';
import Alert from './Alert';
import Loading from './Loading';
import DataTable from './DataTable';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import RecordForm from './RecordForm';
import ItemsEditor from './ItemsEditor';

const EMPTY_ARRAY = [];

function initialForm(fields, mode) {
  const form = {};
  fields.forEach((f) => {
    if (f.showOn && f.showOn !== mode) return;
    const dv = typeof f.defaultValue === 'function' ? f.defaultValue() : f.defaultValue;
    form[f.name] = dv ?? (f.type === 'date' && f.defaultToday ? today() : '');
  });
  return form;
}

export default function CrudPage({
  title,
  subtitle,
  endpoint,
  idField,
  module,
  columns,
  fields = EMPTY_ARRAY,
  filters = EMPTY_ARRAY,
  searchPlaceholder = 'Search...',
  itemsConfig,
  rowActions = EMPTY_ARRAY,
  detailFields,
  toForm,
  toPayload,
  canEditRow,
  canDeleteRow,
  deleteMessage,
  reloadKey = 0,
  onChanged,
  baseParams,
  emptyText,
}) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [filterValues, setFilterValues] = useState({});

  // FIX 1: memoize apiFilterValues and use a stable string key
  const apiFilterValues = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(filterValues).filter(
          ([name, value]) =>
            value !== '' &&
            value !== undefined &&
            value !== null &&
            !filters.some((f) => f.name === name && f.type === 'date')
        )
      ),
    [filterValues, filters]
  );
  const apiFilterKey = JSON.stringify(apiFilterValues);

  const displayRows = useMemo(() => {
    const dateFilters = filters.filter((f) => f.type === 'date' && filterValues[f.name]);
    return rows.filter((row) =>
      dateFilters.every((f) => {
        const value = String(row[f.field] || '').slice(0, 10);
        return f.operator === 'to'
          ? value <= filterValues[f.name]
          : value >= filterValues[f.name];
      })
    );
  }, [rows, filters, filterValues]);

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [items, setItems] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [itemErrors, setItemErrors] = useState([]);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [viewing, setViewing] = useState(null);

  const allowCreate = can(user, module, 'create') && fields.length > 0;
  const allowEdit = can(user, module, 'edit') && fields.some((f) => f.showOn !== 'create');
  const allowDelete = can(user, module, 'delete');

  // ----- dropdown data -----
  const lookupSources = useMemo(() => {
    const sources = {};
    const all = [...fields, ...(itemsConfig ? itemsConfig.fields : []), ...filters];
    all.forEach((f) => {
      if (f.optionsFrom) sources[f.name] = f.optionsFrom;
    });
    return sources;
  }, [fields, itemsConfig, filters]);
  const { lookups, reload: reloadLookups } = useLookups(lookupSources);

  // ----- load table rows -----
  const baseKey = JSON.stringify(baseParams || {});

  // FIX 2: depend only on primitive strings so `load` is stable
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get(endpoint, {
        ...JSON.parse(baseKey),
        ...JSON.parse(apiFilterKey),
        search,
      });
      setRows(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, apiFilterKey, search, baseKey]);

  // wait 300 ms after typing before searching
  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load, reloadKey]);

  // hide success message after a few seconds
  useEffect(() => {
    if (!success) return undefined;
    const timer = setTimeout(() => setSuccess(''), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  // ----- open / close form -----
  const openCreate = () => {
    setForm(initialForm(fields, 'create'));
    setItems(itemsConfig ? [{ ...itemsConfig.emptyItem }] : []);
    setFormErrors({});
    setItemErrors([]);
    setFormError(null);
    setModal({ mode: 'create' });
    reloadLookups();
  };

  const openEdit = (row) => {
    const base = initialForm(fields, 'edit');
    const values = toForm ? toForm(row) : row;
    Object.keys(base).forEach((k) => {
      base[k] = values[k] ?? '';
    });
    if (toForm) Object.assign(base, values);
    setForm(base);
    setFormErrors({});
    setFormError(null);
    setModal({ mode: 'edit', row });
    reloadLookups();
  };

  const closeModal = () => {
    if (!saving) setModal(null);
  };

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // ----- save -----
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { mode, row } = modal;
    const errors = validateForm(fields, form, mode);
    let itemErrs = [];
    if (mode === 'create' && itemsConfig) {
      itemErrs = items.map((item) => validateForm(itemsConfig.fields, item, 'create'));
    }
    setFormErrors(errors);
    setItemErrors(itemErrs);
    if (mode === 'create' && itemsConfig && items.length === 0) {
      setFormError({ message: `Add at least one ${itemsConfig.itemName}` });
      return;
    }
    if (Object.keys(errors).length > 0 || itemErrs.some((x) => Object.keys(x).length > 0)) {
      setFormError({ message: 'Please correct the highlighted fields' });
      return;
    }

    let payload = {};
    fields.forEach((f) => {
      if (isFieldVisible(f, form, mode)) payload[f.name] = form[f.name];
    });
    if (mode === 'create' && itemsConfig) payload.items = items;
    if (toPayload) payload = toPayload(payload, mode, row);

    setSaving(true);
    setFormError(null);
    try {
      const result =
        mode === 'create'
          ? await api.post(endpoint, payload)
          : await api.put(`${endpoint}/${row[idField]}`, payload);
      setModal(null);
      setSuccess(result.message || 'Saved successfully');
      load();
      if (onChanged) onChanged();
    } catch (err) {
      setFormError({ message: err.message, details: err.errors });
    } finally {
      setSaving(false);
    }
  };

  // ----- delete -----
  const handleDelete = async () => {
    setDeleting(true);
    try {
      const result = await api.del(`${endpoint}/${toDelete[idField]}`);
      setSuccess(result.message || 'Deleted successfully');
      setToDelete(null);
      load();
      if (onChanged) onChanged();
    } catch (err) {
      setError(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const showActions = allowEdit || allowDelete || rowActions.length > 0 || detailFields;

  const renderActions = (row) => (
    <div className="row-actions">
      {detailFields && (
        <button type="button" className="btn btn-light btn-sm" onClick={() => setViewing(row)}>
          View
        </button>
      )}
      {rowActions
        .filter((a) => !a.show || a.show(row, user))
        .map((a) => (
          <button
            key={a.label}
            type="button"
            className={`btn btn-sm ${a.className || 'btn-light'}`}
            onClick={() => a.onClick(row, { reload: load, setSuccess, setError })}
          >
            {a.label}
          </button>
        ))}
      {allowEdit && (!canEditRow || canEditRow(row, user)) && (
        <button type="button" className="btn btn-light btn-sm" onClick={() => openEdit(row)}>
          Edit
        </button>
      )}
      {allowDelete && (!canDeleteRow || canDeleteRow(row, user)) && (
        <button type="button" className="btn btn-danger-light btn-sm" onClick={() => setToDelete(row)}>
          Delete
        </button>
      )}
    </div>
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        {allowCreate && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + Add New
          </button>
        )}
      </div>

      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="card">
        <div className="toolbar">
          <input
            type="search"
            className="search-input"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search"
          />
          <span className="muted count">
            {loading ? (rows.length > 0 ? 'Updating...' : '') : `${displayRows.length} record(s)`}
          </span>
        </div>

        {/* FIX 3: filters outsie the loading */}
        {filters.length > 0 && (
          <div className="toolbar">
            {filters.map((f) =>
              f.type === 'date' ? (
                <input
                  key={f.name}
                  type="date"
                  value={filterValues[f.name] || ''}
                  onChange={(e) =>
                    setFilterValues((prev) => ({
                      ...prev,
                      [f.name]: e.target.value,
                    }))
                  }
                  aria-label={f.label}
                  title={f.label}
                />
              ) : (
                <select
                  key={f.name}
                  value={filterValues[f.name] || ''}
                  onChange={(e) =>
                    setFilterValues((prev) => ({
                      ...prev,
                      [f.name]: e.target.value,
                    }))
                  }
                  aria-label={f.label}
                >
                  <option value="">All {f.label}</option>
                  {optionsForField(f, lookups, {}, 'filter').map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              )
            )}
          </div>
        )}

        {/* FIX 4: on initial load only */}
        {loading && rows.length === 0 ? (
          <Loading />
        ) : (
          <DataTable
            columns={columns}
            rows={displayRows}
            rowKey={idField}
            actions={showActions ? renderActions : null}
            emptyText={
              search || Object.values(filterValues).some(Boolean)
                ? 'Try a different search or filter.'
                : emptyText
            }
          />
        )}
      </div>

      {modal && (
        <Modal
          title={modal.mode === 'create' ? `Add ${title.replace(/s$/, '')}` : `Edit ${title.replace(/s$/, '')}`}
          onClose={closeModal}
          wide={Boolean(itemsConfig) || fields.length > 6}
        >
          <form onSubmit={handleSubmit} noValidate>
            {formError && <Alert type="error" message={formError.message} details={formError.details} />}
            <RecordForm fields={fields} form={form} setField={setField} errors={formErrors} lookups={lookups} mode={modal.mode} />
            {modal.mode === 'create' && itemsConfig && (
              <ItemsEditor
                config={itemsConfig}
                items={items}
                setItems={setItems}
                errors={itemErrors}
                lookups={lookups}
                form={form}
              />
            )}
            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={closeModal} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {viewing && (
        <Modal title={`${title.replace(/s$/, '')} details`} onClose={() => setViewing(null)}>
          <dl className="details">
            {detailFields.map((d) => (
              <div key={d.key}>
                <dt>{d.label}</dt>
                <dd>{d.render ? d.render(viewing) : viewing[d.key] || '—'}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          message={deleteMessage ? deleteMessage(toDelete) : 'Are you sure you want to delete this record?'}
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
