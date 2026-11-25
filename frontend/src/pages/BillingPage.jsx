import { useState } from 'react';
import CrudPage from '../components/CrudPage';
import ItemsManager from '../components/ItemsManager';
import StatusBadge from '../components/StatusBadge';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { can } from '../config/permissions';
import { PAYMENT_STATUS } from '../config/options';
import { formatDate, money } from '../utils/format';

const itemFields = [
  { name: 'item_description', label: 'Description', required: true, maxLength: 150, placeholder: 'e.g. Consultation' },
  { name: 'quantity', label: 'Quantity', type: 'number', required: true, min: 1, max: 1000, integer: true },
  { name: 'unit_price', label: 'Unit price (Rs.)', type: 'number', required: true, min: 0, step: '0.01' },
];
const emptyItem = { item_description: '', quantity: '1', unit_price: '' };

const itemsTotal = (items) => items.reduce((sum, i) => sum + (Number(i.quantity) || 0) * (Number(i.unit_price) || 0), 0);

const columns = [
  { key: 'bill_id', label: 'Bill #' },
  { key: 'bill_date', label: 'Date', render: (r) => formatDate(r.bill_date) },
  { key: 'patient_name', label: 'Patient' },
  { key: 'total_amount', label: 'Total', align: 'right', render: (r) => money(r.total_amount) },
  { key: 'discount_amount', label: 'Discount', align: 'right', render: (r) => money(r.discount_amount) },
  { key: 'net_amount', label: 'Net', align: 'right', render: (r) => money(r.net_amount) },
  { key: 'paid_amount', label: 'Paid', align: 'right', render: (r) => money(r.paid_amount) },
  { key: 'balance_due', label: 'Balance', align: 'right', render: (r) => <strong>{money(r.balance_due)}</strong> },
  { key: 'payment_status', label: 'Status', render: (r) => <StatusBadge value={r.payment_status} /> },
];

const fields = [
  {
    name: 'appointment_id',
    label: 'Appointment',
    type: 'select',
    required: true,
    showOn: 'create',
    full: true,
    help: 'Only appointments without a bill (and not cancelled) are listed.',
    optionsFrom: {
      endpoint: '/appointments',
      value: 'appointment_id',
      label: (a) => `#${a.appointment_id} · ${formatDate(a.appointment_date)} · ${a.patient_name} - ${a.doctor_name}`,
      filter: (a) => !a.bill_id && a.status !== 'Cancelled',
    },
  },
  { name: 'bill_date', label: 'Bill date', type: 'date', required: true, notFuture: true, defaultToday: true },
  { name: 'discount_amount', label: 'Discount (Rs.)', type: 'number', min: 0, step: '0.01', defaultValue: '0', required: true },
];

const itemColumns = [
  { key: 'item_description', label: 'Description' },
  { key: 'quantity', label: 'Qty', align: 'right' },
  { key: 'unit_price', label: 'Unit price', align: 'right', render: (r) => money(r.unit_price) },
  { key: 'subtotal', label: 'Subtotal', align: 'right', render: (r) => money(r.subtotal) },
];

const paymentColumns = [
  { key: 'payment_date', label: 'Date', render: (r) => formatDate(r.payment_date) },
  { key: 'amount', label: 'Amount', align: 'right', render: (r) => money(r.amount) },
  { key: 'payment_method', label: 'Method' },
  { key: 'transaction_reference', label: 'Reference' },
  { key: 'payment_status', label: 'Status', render: (r) => <StatusBadge value={r.payment_status} /> },
];

export default function BillingPage() {
  const { user } = useAuth();
  const [open, setOpen] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const canChange = can(user, 'bills', 'edit');

  return (
    <>
      <CrudPage
        title="Bills"
        subtitle="Totals are calculated by the database from the bill items. Items are locked once a payment is made."
        endpoint="/bills"
        idField="bill_id"
        module="bills"
        columns={columns}
        fields={fields}
        itemsConfig={{
          label: 'Bill items',
          itemName: 'item',
          fields: itemFields,
          emptyItem,
          summary: (items, form) => {
            const total = itemsTotal(items);
            const discount = Number(form.discount_amount) || 0;
            return (
              <>
                <span>Total: {money(total)}</span>
                <span>Discount: {money(discount)}</span>
                <strong>Net payable: {money(total - discount)}</strong>
              </>
            );
          },
        }}
        reloadKey={reloadKey}
        filters={[{ name: 'payment_status', label: 'statuses', options: PAYMENT_STATUS }]}
        searchPlaceholder="Search by patient or doctor..."
        canEditRow={(r) => r.payment_status !== 'Paid'}
        canDeleteRow={(r) => Number(r.paid_amount) === 0}
        rowActions={[{ label: 'Details', onClick: (row) => setOpen(row) }]}
        deleteMessage={(r) => `Delete bill #${r.bill_id} of ${r.patient_name}?`}
      />
      {open && (
        <ItemsManager
          title={`Bill #${open.bill_id} - ${open.patient_name}`}
          endpoint="/bills"
          id={open.bill_id}
          itemIdField="bill_item_id"
          itemLabel="Bill item"
          itemColumns={itemColumns}
          addFields={itemFields}
          emptyItem={emptyItem}
          canAdd={canChange && Number(open.paid_amount) === 0}
          canRemove={canChange && Number(open.paid_amount) === 0}
          onClose={() => setOpen(null)}
          onChanged={() => setReloadKey((k) => k + 1)}
          renderHeader={(doc) => (
            <dl className="details compact">
              <div><dt>Doctor</dt><dd>{doc.doctor_name}</dd></div>
              <div><dt>Bill date</dt><dd>{formatDate(doc.bill_date)}</dd></div>
              <div><dt>Total</dt><dd>{money(doc.total_amount)}</dd></div>
              <div><dt>Discount</dt><dd>{money(doc.discount_amount)}</dd></div>
              <div><dt>Net amount</dt><dd><strong>{money(doc.net_amount)}</strong></dd></div>
              <div><dt>Paid</dt><dd>{money(doc.paid_amount)}</dd></div>
              <div><dt>Balance due</dt><dd><strong>{money(doc.balance_due)}</strong></dd></div>
              <div><dt>Status</dt><dd><StatusBadge value={doc.payment_status} /></dd></div>
            </dl>
          )}
          renderExtra={(doc) => (
            <>
              <h3 className="section-title">Payments</h3>
              <DataTable columns={paymentColumns} rows={doc.payments} rowKey="payment_id" emptyTitle="No payments yet" />
            </>
          )}
        />
      )}
    </>
  );
}
