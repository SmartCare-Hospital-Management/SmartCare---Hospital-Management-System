import CrudPage from '../components/CrudPage';
import { useAuth } from '../context/AuthContext';
import { GENDERS } from '../config/options';
import { formatDate } from '../utils/format';

const columns = [
  { key: 'patient_id', label: 'ID' },
  { key: 'patient_name', label: 'Name' },
  { key: 'age', label: 'Age', align: 'right' },
  { key: 'gender', label: 'Gender' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'registration_date', label: 'Registered', render: (r) => formatDate(r.registration_date) },
];

const fields = [
  { name: 'patient_name', label: 'Full name', required: true, maxLength: 100 },
  { name: 'date_of_birth', label: 'Date of birth', type: 'date', required: true, notFuture: true },
  { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '03xx-xxxxxxx' },
  { name: 'email', label: 'Email', type: 'email', maxLength: 100 },
  { name: 'registration_date', label: 'Registration date', type: 'date', notFuture: true, defaultToday: true, required: true },
  { name: 'address', label: 'Address', type: 'textarea', maxLength: 255, full: true },
];

const detailFields = [
  { key: 'patient_id', label: 'Patient ID' },
  { key: 'patient_name', label: 'Name' },
  { key: 'date_of_birth', label: 'Date of birth', render: (r) => `${formatDate(r.date_of_birth)} (${r.age} years)` },
  { key: 'gender', label: 'Gender' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'address', label: 'Address' },
  { key: 'registration_date', label: 'Registered on', render: (r) => formatDate(r.registration_date) },
];

export default function PatientsPage() {
  const { user } = useAuth();
  const isPatient = user.role === 'patient';
  return (
    <CrudPage
      title={isPatient ? 'My Profile' : 'Patients'}
      subtitle={isPatient ? 'Your registered details. Contact reception to change them.' : 'The same person (name + date of birth + phone) cannot be registered twice.'}
      endpoint="/patients"
      idField="patient_id"
      module="patients"
      columns={columns}
      fields={fields}
      detailFields={detailFields}
      filters={isPatient ? [] : [{ name: 'gender', label: 'genders', options: GENDERS }]}
      searchPlaceholder="Search by name, phone or email..."
      deleteMessage={(r) => `Delete patient ${r.patient_name}? Patients with appointments or admissions cannot be deleted.`}
    />
  );
}
