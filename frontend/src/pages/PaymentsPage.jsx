import CrudPage from '../components/CrudPage';
import StatusBadge from '../components/StatusBadge';
import { PAYMENT_METHODS } from '../config/options';
import { formatDate, money } from '../utils/format';

const columns = [
  { key: 'payment_id', label: '#' },
  { key: 'payment_date', label: 'Date', render: (r) => formatDate(r.payment_date) },
  { key: 'bill_id', label: 'Bill #' },
  { key: 'patient_name', label: 'Patient' },
  { key: 'amount', label: 'Amount', align: 'right', render: (r) => money(r.amount) },
  { key: 'payment_method', label: 'Method' },
  { key: 'transaction_reference', label: 'Reference' },
  { key: 'payment_status', label: 'Status', render: (r) => <StatusBadge value={r.payment_status} /> },
];

const fields = [
  {
    name: 'bill_id',
    label: 'Bill',
    type: 'select',
    required: true,
    full: true,
    help: 'Only bills with an outstanding balance are listed.',
    optionsFrom: {
      endpoint: '/bills',
      value: 'bill_id',
      label: (b) => `Bill #${b.bill_id} · ${b.patient_name} · balance ${money(b.balance_due)}`,
      filter: (b) => Number(b.balance_due) > 0,
    },
  },
  {
    name: 'amount',
    label: 'Amount (Rs.)',
    type: 'number',
    required: true,
    min: 0.01,
    step: '0.01',
    help: 'Partial payments are allowed. The amount cannot exceed the balance.',
  },
  { name: 'payment_method', label: 'Payment method', type: 'select', options: PAYMENT_METHODS, required: true, defaultValue: 'Cash' },
  {
    name: 'transaction_reference',
    label: 'Transaction reference',
    maxLength: 50,
    requiredIf: (f) => f.payment_method && f.payment_method !== 'Cash',
    help: 'Required for card, bank transfer, JazzCash and EasyPaisa.',
  },
];

export default function PaymentsPage() {
  return (
    <CrudPage
      title="Payments"
      subtitle="Payments are recorded through a database transaction. They cannot be edited or deleted."
      endpoint="/payments"
      idField="payment_id"
      module="payments"
      columns={columns}
      fields={fields}
      filters={[{ name: 'payment_method', label: 'methods', options: PAYMENT_METHODS }]}
      searchPlaceholder="Search by patient or reference..."
    />
  );
}
