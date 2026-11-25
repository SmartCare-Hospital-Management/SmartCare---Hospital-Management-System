import { useState } from 'react';
import CrudPage from '../components/CrudPage';
import ItemsManager from '../components/ItemsManager';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { can } from '../config/permissions';
import { ACTIVE_STATUS, LAB_ITEM_STATUS, LAB_ORDER_STATUS } from '../config/options';
import { formatDate, money, today } from '../utils/format';

// ---------------- Lab orders ----------------
const testSource = {
  endpoint: '/lab-tests',
  params: { status: 'Active' },
  value: 'lab_test_id',
  label: (t) => `${t.test_name} - ${money(t.test_price)}`,
};

const orderItemFields = [{ name: 'lab_test_id', label: 'Lab test', type: 'select', required: true, optionsFrom: testSource }];

const orderColumns = [
  { key: 'lab_order_id', label: '#' },
  { key: 'order_date', label: 'Ordered', render: (r) => formatDate(r.order_date) },
  { key: 'patient_name', label: 'Patient' },
  { key: 'doctor_name', label: 'Doctor' },
  { key: 'progress', label: 'Results', render: (r) => `${r.completed_count} / ${r.test_count}` },
  { key: 'completion_date', label: 'Completed', render: (r) => formatDate(r.completion_date) },
  { key: 'order_status', label: 'Status', render: (r) => <StatusBadge value={r.order_status} /> },
];

const orderFields = [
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
  { name: 'order_date', label: 'Order date', type: 'date', required: true, notFuture: true, defaultToday: true, showOn: 'create' },
  { name: 'order_status', label: 'Status', type: 'select', options: LAB_ORDER_STATUS, required: true, showOn: 'edit' },
  { name: 'remarks', label: 'Remarks', type: 'textarea', maxLength: 255, full: true },
];

const resultColumns = [
  { key: 'test_name', label: 'Test' },
  { key: 'result_value', label: 'Result' },
  { key: 'result_date', label: 'Result date', render: (r) => formatDate(r.result_date) },
  { key: 'result_notes', label: 'Notes' },
  { key: 'item_status', label: 'Status', render: (r) => <StatusBadge value={r.item_status} /> },
];

const resultFields = [
  { name: 'item_status', label: 'Status', type: 'select', options: LAB_ITEM_STATUS, required: true },
  { name: 'result_value', label: 'Result value', maxLength: 100, requiredIf: (f) => f.item_status === 'Completed' },
  { name: 'result_date', label: 'Result date', type: 'date', notFuture: true, help: 'Defaults to today when completed' },
  { name: 'result_notes', label: 'Notes', type: 'textarea', maxLength: 255, full: true },
];

function LabOrders() {
  const { user } = useAuth();
  const [open, setOpen] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const canOrder = can(user, 'labOrders', 'create');
  const canResult = can(user, 'labOrders', 'edit');

  return (
    <>
      <CrudPage
        title="Lab Orders"
        subtitle="Order tests for a medical record, then enter results. The order completes automatically when all results are in."
        endpoint="/lab-orders"
        idField="lab_order_id"
        module="labOrders"
        columns={orderColumns}
        fields={orderFields}
        itemsConfig={{ label: 'Tests', itemName: 'test', fields: orderItemFields, emptyItem: { lab_test_id: '' } }}
        reloadKey={reloadKey}
        filters={[{ name: 'order_status', label: 'statuses', options: LAB_ORDER_STATUS }]}
        searchPlaceholder="Search by patient, doctor or remarks..."
        rowActions={[{ label: 'Tests & Results', onClick: (row) => setOpen(row) }]}
        deleteMessage={(r) => `Delete lab order #${r.lab_order_id} and all its tests?`}
      />
      {open && (
        <ItemsManager
          title={`Lab order #${open.lab_order_id} - ${open.patient_name}`}
          endpoint="/lab-orders"
          id={open.lab_order_id}
          itemIdField="lab_order_item_id"
          itemLabel="Test"
          itemColumns={resultColumns}
          addFields={orderItemFields}
          emptyItem={{ lab_test_id: '' }}
          canAdd={canOrder && ['Pending', 'In Progress'].includes(open.order_status)}
          canRemove={canOrder}
          edit={
            canResult
              ? {
                  label: 'Enter result',
                  fields: resultFields,
                  title: (item) => item.test_name,
                  canEdit: (item, doc) => doc.order_status !== 'Cancelled',
                  toForm: (item) => ({
                    item_status: item.item_status === 'Pending' ? 'Completed' : item.item_status,
                    result_value: item.result_value || '',
                    result_date: item.result_date || today(),
                    result_notes: item.result_notes || '',
                  }),
                }
              : null
          }
          onClose={() => setOpen(null)}
          onChanged={() => setReloadKey((k) => k + 1)}
          renderHeader={(doc) => (
            <dl className="details compact">
              <div><dt>Doctor</dt><dd>{doc.doctor_name}</dd></div>
              <div><dt>Order date</dt><dd>{formatDate(doc.order_date)}</dd></div>
              <div><dt>Status</dt><dd><StatusBadge value={doc.order_status} /></dd></div>
              <div><dt>Remarks</dt><dd>{doc.remarks || '—'}</dd></div>
            </dl>
          )}
        />
      )}
    </>
  );
}

// ---------------- Test catalogue ----------------
const testColumns = [
  { key: 'test_name', label: 'Test' },
  { key: 'description', label: 'Description' },
  { key: 'test_price', label: 'Price', align: 'right', render: (r) => money(r.test_price) },
  { key: 'preparation_notes', label: 'Preparation' },
  { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> },
];

const testFields = [
  { name: 'test_name', label: 'Test name', required: true, maxLength: 100 },
  { name: 'test_price', label: 'Price (Rs.)', type: 'number', min: 0, step: '0.01', required: true },
  { name: 'status', label: 'Status', type: 'select', options: ACTIVE_STATUS, required: true, defaultValue: 'Active', help: 'Inactive tests cannot be ordered.' },
  { name: 'description', label: 'Description', maxLength: 255 },
  { name: 'preparation_notes', label: 'Preparation notes', type: 'textarea', maxLength: 255, full: true },
];

function LabTests() {
  return (
    <CrudPage
      title="Lab Tests"
      subtitle="Catalogue of tests offered by the laboratory."
      endpoint="/lab-tests"
      idField="lab_test_id"
      module="labTests"
      columns={testColumns}
      fields={testFields}
      filters={[{ name: 'status', label: 'statuses', options: ACTIVE_STATUS }]}
      searchPlaceholder="Search tests..."
      deleteMessage={(r) => `Delete the test "${r.test_name}"? Tests that were ordered cannot be deleted (make them Inactive instead).`}
    />
  );
}

export default function LaboratoryPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('orders');
  const showCatalogue = can(user, 'labTests', 'view');

  return (
    <div>
      {showCatalogue && (
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'orders'} className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
            Lab Orders &amp; Results
          </button>
          <button type="button" role="tab" aria-selected={tab === 'tests'} className={tab === 'tests' ? 'active' : ''} onClick={() => setTab('tests')}>
            Test Catalogue
          </button>
        </div>
      )}
      {tab === 'orders' ? <LabOrders /> : <LabTests />}
    </div>
  );
}
