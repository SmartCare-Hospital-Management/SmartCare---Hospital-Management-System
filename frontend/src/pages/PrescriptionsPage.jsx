import { useState } from 'react';
import CrudPage from '../components/CrudPage';
import ItemsManager from '../components/ItemsManager';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { can } from '../config/permissions';
import { PRESCRIPTION_STATUS } from '../config/options';
import { formatDate, money } from '../utils/format';

const medicineSource = {
  endpoint: '/medicines',
  value: 'medicine_id',
  label: (m) => `${m.medicine_name} (${m.medicine_type}) - ${money(m.unit_price)}`,
};

const itemFields = [
  { name: 'medicine_id', label: 'Medicine', type: 'select', required: true, optionsFrom: medicineSource },
  { name: 'dosage', label: 'Dosage', required: true, maxLength: 50, placeholder: '1 tablet' },
  { name: 'frequency', label: 'Frequency', required: true, maxLength: 50, placeholder: 'Twice a day' },
  { name: 'duration', label: 'Duration', required: true, maxLength: 50, placeholder: '5 days' },
  { name: 'quantity', label: 'Quantity', type: 'number', required: true, min: 1, max: 1000, integer: true },
];
const emptyItem = { medicine_id: '', dosage: '', frequency: '', duration: '', quantity: '' };

const columns = [
  { key: 'prescription_id', label: '#' },
  { key: 'prescription_date', label: 'Date', render: (r) => formatDate(r.prescription_date) },
  { key: 'patient_name', label: 'Patient' },
  { key: 'doctor_name', label: 'Doctor' },
  { key: 'diagnosis', label: 'Diagnosis' },
  { key: 'item_count', label: 'Medicines', align: 'right' },
  { key: 'valid_until', label: 'Valid until', render: (r) => formatDate(r.valid_until) },
  { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> },
];

const validUntilRule = (v, form) =>
  form.prescription_date && v < form.prescription_date ? 'Valid until cannot be before the prescription date' : null;

const fields = [
  {
    name: 'record_id',
    label: 'Medical record',
    type: 'select',
    required: true,
    showOn: 'create',
    full: true,
    optionsFrom: {
      endpoint: '/medical-records',
      value: 'record_id',
      label: (r) => `#${r.record_id} · ${formatDate(r.record_date)} · ${r.patient_name} - ${r.diagnosis}`,
    },
  },
  { name: 'prescription_date', label: 'Prescription date', type: 'date', required: true, defaultToday: true, showOn: 'create' },
  { name: 'valid_until', label: 'Valid until', type: 'date', validate: validUntilRule },
  { name: 'status', label: 'Status', type: 'select', options: PRESCRIPTION_STATUS, required: true, showOn: 'edit' },
  { name: 'instructions', label: 'Instructions', type: 'textarea', maxLength: 500, full: true },
];

const itemColumns = [
  { key: 'medicine_name', label: 'Medicine' },
  { key: 'dosage', label: 'Dosage' },
  { key: 'frequency', label: 'Frequency' },
  { key: 'duration', label: 'Duration' },
  { key: 'quantity', label: 'Qty', align: 'right' },
];

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const [open, setOpen] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const canChange = can(user, 'prescriptions', 'edit');

  return (
    <>
      <CrudPage
        title="Prescriptions"
        subtitle="Each prescription belongs to a medical record and must contain at least one medicine."
        endpoint="/prescriptions"
        idField="prescription_id"
        module="prescriptions"
        columns={columns}
        fields={fields}
        itemsConfig={{ label: 'Medicines', itemName: 'medicine', fields: itemFields, emptyItem }}
        reloadKey={reloadKey}
        filters={[{ name: 'status', label: 'statuses', options: PRESCRIPTION_STATUS }]}
        searchPlaceholder="Search by patient, doctor or diagnosis..."
        rowActions={[{ label: 'Medicines', onClick: (row) => setOpen(row) }]}
        deleteMessage={(r) => `Delete prescription #${r.prescription_id} and all its medicines?`}
      />
      {open && (
        <ItemsManager
          title={`Prescription #${open.prescription_id} - ${open.patient_name}`}
          endpoint="/prescriptions"
          id={open.prescription_id}
          itemIdField="prescription_item_id"
          itemLabel="Medicine"
          itemColumns={itemColumns}
          addFields={itemFields}
          emptyItem={emptyItem}
          canAdd={canChange}
          canRemove={canChange}
          onClose={() => setOpen(null)}
          onChanged={() => setReloadKey((k) => k + 1)}
          renderHeader={(doc) => (
            <dl className="details compact">
              <div><dt>Doctor</dt><dd>{doc.doctor_name}</dd></div>
              <div><dt>Diagnosis</dt><dd>{doc.diagnosis}</dd></div>
              <div><dt>Date</dt><dd>{formatDate(doc.prescription_date)}</dd></div>
              <div><dt>Valid until</dt><dd>{formatDate(doc.valid_until)}</dd></div>
              <div><dt>Instructions</dt><dd>{doc.instructions || '—'}</dd></div>
              <div><dt>Status</dt><dd><StatusBadge value={doc.status} /></dd></div>
            </dl>
          )}
        />
      )}
    </>
  );
}
