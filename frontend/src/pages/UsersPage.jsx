import CrudPage from '../components/CrudPage';
import StatusBadge from '../components/StatusBadge';
import { ACTIVE_STATUS, ROLES } from '../config/options';
import { ROLE_LABELS } from '../config/permissions';
import { formatDate } from '../utils/format';

const columns = [
  { key: 'username', label: 'Username' },
  { key: 'role', label: 'Role', render: (r) => ROLE_LABELS[r.role] },
  { key: 'linked_name', label: 'Linked person' },
  { key: 'created_at', label: 'Created', render: (r) => formatDate(r.created_at) },
  { key: 'account_status', label: 'Status', render: (r) => <StatusBadge value={r.account_status} /> },
];

const fields = [
  { name: 'username', label: 'Username', required: true, maxLength: 50, help: 'Letters, numbers, dot or underscore', validate: (v) => (/^[a-zA-Z0-9._]{3,50}$/.test(v) ? null : 'Use 3-50 letters, numbers, dot or underscore') },
  { name: 'password', label: 'Password', type: 'password', required: true, minLength: 8, showOn: 'create' },
  { name: 'password', label: 'New password', type: 'password', minLength: 8, showOn: 'edit', help: 'Leave empty to keep the current password' },
  { name: 'role', label: 'Role', type: 'select', required: true, options: ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] })) },
  { name: 'account_status', label: 'Account status', type: 'select', options: ACTIVE_STATUS, required: true, defaultValue: 'Active' },
  {
    name: 'patient_id',
    label: 'Linked patient',
    type: 'select',
    required: true,
    showIf: (f) => f.role === 'patient',
    optionsFrom: { endpoint: '/patients', value: 'patient_id', label: (p) => `${p.patient_name} (${p.phone})` },
  },
  {
    name: 'doctor_id',
    label: 'Linked doctor',
    type: 'select',
    required: true,
    showIf: (f) => f.role === 'doctor',
    optionsFrom: { endpoint: '/doctors', value: 'doctor_id', label: 'doctor_name' },
  },
  {
    name: 'staff_id',
    label: 'Linked staff member',
    type: 'select',
    requiredIf: (f) => f.role === 'receptionist' || f.role === 'staff',
    showIf: (f) => ['receptionist', 'staff', 'admin'].includes(f.role),
    optionsFrom: { endpoint: '/staff', value: 'staff_id', label: (s) => `${s.staff_name} - ${s.designation}` },
  },
];

export default function UsersPage() {
  return (
    <CrudPage
      title="User Accounts"
      subtitle="Login accounts. Passwords are stored as bcrypt hashes and are never shown."
      endpoint="/users"
      idField="user_id"
      module="users"
      columns={columns}
      fields={fields}
      toForm={(row) => ({ ...row, password: '' })}
      filters={[
        { name: 'role', label: 'roles', options: ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] })) },
        { name: 'account_status', label: 'statuses', options: ACTIVE_STATUS },
      ]}
      searchPlaceholder="Search by username or name..."
      deleteMessage={(r) => `Delete the account "${r.username}"?`}
    />
  );
}
