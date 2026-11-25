import CrudPage from '../components/CrudPage';
import StatusBadge from '../components/StatusBadge';
import { DOCTOR_AVAILABILITY } from '../config/options';

const departmentSource = { endpoint: '/departments', value: 'department_id', label: 'department_name' };

const columns = [
  { key: 'doctor_name', label: 'Name' },
  { key: 'specialization', label: 'Specialization' },
  { key: 'department_name', label: 'Department' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'availability_status', label: 'Availability', render: (r) => <StatusBadge value={r.availability_status} /> },
];

const fields = [
  { name: 'doctor_name', label: 'Doctor name', required: true, maxLength: 100, placeholder: 'Dr. ...' },
  { name: 'specialization', label: 'Specialization', required: true, maxLength: 100 },
  { name: 'department_id', label: 'Department', type: 'select', required: true, optionsFrom: departmentSource },
  { name: 'phone', label: 'Phone', type: 'tel', required: true },
  { name: 'email', label: 'Email', type: 'email', maxLength: 100 },
  {
    name: 'availability_status',
    label: 'Availability',
    type: 'select',
    options: DOCTOR_AVAILABILITY,
    required: true,
    defaultValue: 'Available',
    help: 'Only Available doctors can receive new appointments.',
  },
];

export default function DoctorsPage() {
  return (
    <CrudPage
      title="Doctors"
      endpoint="/doctors"
      idField="doctor_id"
      module="doctors"
      columns={columns}
      fields={fields}
      filters={[
        { name: 'department_id', label: 'departments', optionsFrom: departmentSource },
        { name: 'availability_status', label: 'availability', options: DOCTOR_AVAILABILITY },
      ]}
      searchPlaceholder="Search by name, specialization, phone..."
      deleteMessage={(r) => `Delete ${r.doctor_name}? Doctors with appointments cannot be deleted.`}
    />
  );
}
