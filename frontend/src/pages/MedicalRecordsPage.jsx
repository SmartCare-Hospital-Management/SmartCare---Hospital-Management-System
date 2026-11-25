import CrudPage from '../components/CrudPage';
import { formatDate, today, truncate } from '../utils/format';

const columns = [
  { key: 'record_date', label: 'Date', render: (r) => formatDate(r.record_date) },
  { key: 'patient_name', label: 'Patient' },
  { key: 'doctor_name', label: 'Doctor' },
  { key: 'diagnosis', label: 'Diagnosis' },
  { key: 'symptoms', label: 'Symptoms', render: (r) => truncate(r.symptoms, 40) },
];

const fields = [
  {
    name: 'appointment_id',
    label: 'Appointment',
    type: 'select',
    required: true,
    showOn: 'create',
    help: 'Only past or today\'s appointments without a record are listed.',
    optionsFrom: {
      endpoint: '/appointments',
      value: 'appointment_id',
      label: (a) => `#${a.appointment_id} · ${formatDate(a.appointment_date)} · ${a.patient_name} - ${a.doctor_name}`,
      filter: (a) => !a.record_id && a.status !== 'Cancelled' && a.appointment_date <= today(),
    },
  },
  { name: 'record_date', label: 'Record date', type: 'date', required: true, notFuture: true, defaultToday: true },
  { name: 'diagnosis', label: 'Diagnosis', required: true, maxLength: 255, full: true, validate: (v) => (v.trim() ? null : 'Diagnosis cannot be blank') },
  { name: 'symptoms', label: 'Symptoms', type: 'textarea', required: true, maxLength: 500, full: true, validate: (v) => (v.trim() ? null : 'Symptoms cannot be blank') },
  { name: 'treatment_notes', label: 'Treatment notes', type: 'textarea', full: true },
  { name: 'follow_up_notes', label: 'Follow-up notes', type: 'textarea', full: true },
];

const detailFields = [
  { key: 'record_id', label: 'Record #' },
  { key: 'patient_name', label: 'Patient' },
  { key: 'doctor_name', label: 'Doctor' },
  { key: 'appointment_date', label: 'Appointment date', render: (r) => formatDate(r.appointment_date) },
  { key: 'record_date', label: 'Record date', render: (r) => formatDate(r.record_date) },
  { key: 'diagnosis', label: 'Diagnosis' },
  { key: 'symptoms', label: 'Symptoms' },
  { key: 'treatment_notes', label: 'Treatment notes' },
  { key: 'follow_up_notes', label: 'Follow-up notes' },
];

export default function MedicalRecordsPage() {
  return (
    <CrudPage
      title="Medical Records"
      subtitle="One medical record per appointment. Creating a record marks the appointment Completed."
      endpoint="/medical-records"
      idField="record_id"
      module="medicalRecords"
      columns={columns}
      fields={fields}
      detailFields={detailFields}
      searchPlaceholder="Search by patient, doctor or diagnosis..."
      deleteMessage={() => 'Delete this medical record? Records with prescriptions or lab orders cannot be deleted.'}
    />
  );
}
