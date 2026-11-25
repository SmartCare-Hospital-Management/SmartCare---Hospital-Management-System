import CrudPage from '../components/CrudPage';
import StatusBadge from '../components/StatusBadge';
import { EMPLOYMENT_STATUS } from '../config/options';
import { formatDate } from '../utils/format';

const departmentSource = { endpoint: '/departments', value: 'department_id', label: 'department_name' };

const columns = [
  { key: 'staff_name', label: 'Name' },
  { key: 'designation', label: 'Designation' },
  { key: 'department_name', label: 'Department' },
  { key: 'phone', label: 'Phone' },
  { key: 'hire_date', label: 'Hired', render: (r) => formatDate(r.hire_date) },
  { key: 'employment_status', label: 'Status', render: (r) => <StatusBadge value={r.employment_status} /> },
];

const fields = [
  { name: 'staff_name', label: 'Full name', required: true, maxLength: 100 },
  { name: 'designation', label: 'Designation', required: true, maxLength: 50, placeholder: 'e.g. Nurse, Receptionist' },
  { name: 'department_id', label: 'Department', type: 'select', required: true, optionsFrom: departmentSource },
  { name: 'phone', label: 'Phone', type: 'tel', required: true },
  { name: 'email', label: 'Email', type: 'email', maxLength: 100 },
  { name: 'hire_date', label: 'Hire date', type: 'date', required: true, notFuture: true, defaultToday: true },
  { name: 'employment_status', label: 'Employment status', type: 'select', options: EMPLOYMENT_STATUS, required: true, defaultValue: 'Active' },
];

export default function StaffPage() {
  return (
    <CrudPage
      title="Staff"
      subtitle="Nurses, receptionists, lab technicians, pharmacists and other staff."
      endpoint="/staff"
      idField="staff_id"
      module="staff"
      columns={columns}
      fields={fields}
      filters={[
        { name: 'department_id', label: 'departments', optionsFrom: departmentSource },
        { name: 'employment_status', label: 'statuses', options: EMPLOYMENT_STATUS },
      ]}
      searchPlaceholder="Search by name, designation, phone..."
      deleteMessage={(r) => `Delete staff member ${r.staff_name}?`}
    />
  );
}
