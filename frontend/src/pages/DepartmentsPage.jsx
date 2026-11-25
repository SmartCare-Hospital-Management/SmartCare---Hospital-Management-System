import CrudPage from '../components/CrudPage';
import StatusBadge from '../components/StatusBadge';
import { ACTIVE_STATUS } from '../config/options';

const columns = [
  { key: 'department_name', label: 'Department' },
  { key: 'location', label: 'Location' },
  { key: 'contact_phone', label: 'Phone' },
  { key: 'doctor_count', label: 'Doctors', align: 'right' },
  { key: 'staff_count', label: 'Staff', align: 'right' },
  { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> },
];

const fields = [
  { name: 'department_name', label: 'Department name', required: true, maxLength: 100 },
  { name: 'location', label: 'Location', maxLength: 100, placeholder: 'e.g. Block A - 2nd Floor' },
  { name: 'contact_phone', label: 'Contact phone', type: 'tel' },
  { name: 'status', label: 'Status', type: 'select', options: ACTIVE_STATUS, required: true, defaultValue: 'Active' },
  { name: 'description', label: 'Description', type: 'textarea', maxLength: 255, full: true },
];

export default function DepartmentsPage() {
  return (
    <CrudPage
      title="Departments"
      subtitle="Hospital departments. A department with doctors, staff or rooms cannot be deleted."
      endpoint="/departments"
      idField="department_id"
      module="departments"
      columns={columns}
      fields={fields}
      filters={[{ name: 'status', label: 'statuses', options: ACTIVE_STATUS }]}
      searchPlaceholder="Search by name or location..."
      deleteMessage={(r) => `Delete the department "${r.department_name}"?`}
    />
  );
}
