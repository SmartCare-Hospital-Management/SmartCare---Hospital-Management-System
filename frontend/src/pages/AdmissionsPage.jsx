import { useState } from 'react';
import CrudPage from '../components/CrudPage';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import Alert from '../components/Alert';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { can } from '../config/permissions';
import { ADMISSION_STATUS } from '../config/options';
import { formatDate, money, today } from '../utils/format';

const columns = [
  { key: 'patient_name', label: 'Patient' },
  { key: 'room_number', label: 'Room', render: (r) => `${r.room_number} (${r.room_type})` },
  { key: 'doctor_name', label: 'Doctor' },
  { key: 'admission_date', label: 'Admitted', render: (r) => formatDate(r.admission_date) },
  { key: 'discharge_date', label: 'Discharged', render: (r) => formatDate(r.discharge_date) },
  { key: 'days_stayed', label: 'Days', align: 'right' },
  { key: 'room_charges', label: 'Room charges', align: 'right', render: (r) => money(r.room_charges) },
  { key: 'admission_status', label: 'Status', render: (r) => <StatusBadge value={r.admission_status} /> },
];

const fields = [
  {
    name: 'patient_id',
    label: 'Patient',
    type: 'select',
    required: true,
    showOn: 'create',
    optionsFrom: { endpoint: '/patients', value: 'patient_id', label: (p) => `${p.patient_name} (${p.phone})` },
  },
  {
    name: 'room_id',
    label: 'Room (available only)',
    type: 'select',
    required: true,
    showOn: 'create',
    optionsFrom: {
      endpoint: '/rooms',
      params: { room_status: 'Available' },
      value: 'room_id',
      label: (r) => `${r.room_number} - ${r.room_type} (${money(r.daily_rate)}/day)`,
    },
  },
  {
    name: 'doctor_id',
    label: 'Responsible doctor',
    type: 'select',
    required: true,
    optionsFrom: { endpoint: '/doctors', value: 'doctor_id', label: (d) => `${d.doctor_name} - ${d.specialization}` },
  },
  {
    name: 'admitted_by_staff_id',
    label: 'Admitted by (staff)',
    type: 'select',
    required: true,
    showOn: 'create',
    optionsFrom: {
      endpoint: '/staff',
      params: { employment_status: 'Active' },
      value: 'staff_id',
      label: (s) => `${s.staff_name} - ${s.designation}`,
    },
  },
  { name: 'admission_date', label: 'Admission date', type: 'date', required: true, notFuture: true, defaultToday: true, showOn: 'create' },
  { name: 'admission_reason', label: 'Reason for admission', type: 'textarea', required: true, maxLength: 255, full: true },
];

export default function AdmissionsPage() {
  const { user } = useAuth();
  const [discharging, setDischarging] = useState(null);
  const [dischargeDate, setDischargeDate] = useState(today());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [message, setMessage] = useState('');

  const startDischarge = (row) => {
    setDischarging(row);
    setDischargeDate(today());
    setError('');
  };

  const confirmDischarge = async () => {
    if (!dischargeDate) return setError('Discharge date is required');
    if (dischargeDate < discharging.admission_date) return setError('Discharge date cannot be before the admission date');
    if (dischargeDate > today()) return setError('Discharge date cannot be in the future');
    setBusy(true);
    try {
      const res = await api.post(`/admissions/${discharging.admission_id}/discharge`, { discharge_date: dischargeDate });
      setMessage(res.message);
      setDischarging(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
    return null;
  };

  return (
    <>
      {message && (
        <div className="page-top-message">
          <Alert type="success" message={message} onClose={() => setMessage('')} />
        </div>
      )}
      <CrudPage
        title="Admissions"
        subtitle="Admitting a patient marks the room Occupied; discharging makes it Available again."
        endpoint="/admissions"
        idField="admission_id"
        module="admissions"
        columns={columns}
        fields={fields}
        reloadKey={reloadKey}
        filters={[{ name: 'admission_status', label: 'statuses', options: ADMISSION_STATUS }]}
        searchPlaceholder="Search by patient, room, doctor..."
        canEditRow={(r) => r.admission_status === 'Admitted'}
        rowActions={[
          {
            label: 'Discharge',
            className: 'btn-primary',
            show: (r) => r.admission_status === 'Admitted' && can(user, 'admissions', 'edit'),
            onClick: startDischarge,
          },
        ]}
        deleteMessage={(r) => `Delete the admission record of ${r.patient_name}?`}
      />

      {discharging && (
        <Modal
          title={`Discharge ${discharging.patient_name}`}
          onClose={() => !busy && setDischarging(null)}
          footer={
            <>
              <button type="button" className="btn btn-light" onClick={() => setDischarging(null)} disabled={busy}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={confirmDischarge} disabled={busy}>
                {busy ? 'Saving...' : 'Confirm discharge'}
              </button>
            </>
          }
        >
          <Alert type="error" message={error} />
          <p>
            Room <strong>{discharging.room_number}</strong> · admitted on <strong>{formatDate(discharging.admission_date)}</strong>
          </p>
          <div className="form-field">
            <label htmlFor="discharge_date">
              Discharge date<span className="required">*</span>
            </label>
            <input
              id="discharge_date"
              type="date"
              value={dischargeDate}
              min={discharging.admission_date}
              max={today()}
              onChange={(e) => setDischargeDate(e.target.value)}
            />
          </div>
        </Modal>
      )}
    </>
  );
}
