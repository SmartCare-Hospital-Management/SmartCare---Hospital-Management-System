import CrudPage from '../components/CrudPage';
import StatusBadge from '../components/StatusBadge';
import { APPOINTMENT_STATUS } from '../config/options';
import { formatDate, formatTime, today } from '../utils/format';

const patientSource = { endpoint: '/patients', value: 'patient_id', label: (p) => `${p.patient_name} (${p.phone})` };
const doctorSource = {
  endpoint: '/doctors',
  value: 'doctor_id',
  label: (d) => `${d.doctor_name} - ${d.specialization}${d.availability_status !== 'Available' ? ` (${d.availability_status})` : ''}`,
};

const columns = [
  { key: 'appointment_date', label: 'Date', render: (r) => formatDate(r.appointment_date) },
  { key: 'appointment_time', label: 'Time', render: (r) => formatTime(r.appointment_time) },
  { key: 'patient_name', label: 'Patient' },
  { key: 'doctor_name', label: 'Doctor' },
  { key: 'department_name', label: 'Department' },
  { key: 'reason', label: 'Reason' },
  { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> },
];

const fields = [
  { name: 'patient_id', label: 'Patient', type: 'select', required: true, optionsFrom: patientSource },
  { name: 'doctor_id', label: 'Doctor', type: 'select', required: true, optionsFrom: doctorSource, help: 'Doctors on leave cannot be booked.' },
  {
    name: 'appointment_date',
    label: 'Date',
    type: 'date',
    required: true,
    validate: (v, form) => (form.status === 'Scheduled' && v < today() ? 'A scheduled appointment cannot be in the past' : null),
  },
  { name: 'appointment_time', label: 'Time', type: 'time', required: true, min: '08:00', max: '20:00', step: 900, help: 'Between 08:00 and 20:00' },
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    options: APPOINTMENT_STATUS,
    required: true,
    defaultValue: 'Scheduled',
    validate: (v, form) =>
      ['Completed', 'No-Show'].includes(v) && form.appointment_date > today() ? 'A future appointment cannot be Completed or No-Show' : null,
  },
  { name: 'reason', label: 'Reason for visit', type: 'textarea', maxLength: 255, full: true },
];

export default function AppointmentsPage() {
  return (
    <CrudPage
      title="Appointments"
      subtitle="A doctor or patient cannot be double-booked. Cancelled appointments free the time slot."
      endpoint="/appointments"
      idField="appointment_id"
      module="appointments"
      columns={columns}
      fields={fields}
      toForm={(row) => ({ ...row, appointment_time: String(row.appointment_time).slice(0, 5) })}
      filters={[
  { name: 'status', label: 'statuses', options: APPOINTMENT_STATUS },
  { name: 'doctor_id', label: 'doctors', optionsFrom: doctorSource },
  { name: 'date_from', label: 'From date', type: 'date', field: 'appointment_date', operator: 'from' },
  { name: 'date_to', label: 'To date', type: 'date', field: 'appointment_date', operator: 'to' },
]}
      searchPlaceholder="Search by patient, doctor or reason..."
      canDeleteRow={(r) => !r.record_id && !r.bill_id}
      deleteMessage={(r) => `Delete the appointment of ${r.patient_name} on ${formatDate(r.appointment_date)}? (Tip: you can also set its status to Cancelled.)`}
    />
  );
}
