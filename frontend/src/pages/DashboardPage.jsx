import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../config/permissions';
import { formatDate, formatTime, money, today } from '../utils/format';
import Loading from '../components/Loading';
import Alert from '../components/Alert';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

function StatCard({ label, value, icon, to }) {
  const content = (
    <>
      <span className="stat-icon" aria-hidden="true">{icon}</span>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </>
  );
  return to ? (
    <Link to={to} className="stat-card">
      {content}
    </Link>
  ) : (
    <div className="stat-card">{content}</div>
  );
}

const appointmentColumns = [
  { key: 'appointment_date', label: 'Date', render: (r) => formatDate(r.appointment_date) },
  { key: 'appointment_time', label: 'Time', render: (r) => formatTime(r.appointment_time) },
  { key: 'patient_name', label: 'Patient' },
  { key: 'doctor_name', label: 'Doctor' },
  { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> },
];

const admissionColumns = [
  { key: 'patient_name', label: 'Patient' },
  { key: 'room_number', label: 'Room' },
  { key: 'doctor_name', label: 'Doctor' },
  { key: 'admission_date', label: 'Admitted', render: (r) => formatDate(r.admission_date) },
  { key: 'days_stayed', label: 'Days', align: 'right' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats').then(setData).catch((err) => setError(err.message));
  }, []);

  const isPatient = user.role === 'patient';

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Welcome, {user.display_name || user.username}</h1>
          <p className="muted">
            {ROLE_LABELS[user.role]} dashboard · {formatDate(today())}
          </p>
        </div>
      </div>

      <Alert type="error" message={error} />
      {!data && !error && <Loading />}

      {data && !isPatient && (
        <>
          <div className="stats-grid">
            <StatCard label="Total patients" value={data.counts.total_patients} icon="🧑" to="/patients" />
            <StatCard label="Appointments today" value={data.counts.appointments_today} icon="📅" to="/appointments" />
            <StatCard label="Upcoming appointments" value={data.counts.upcoming_appointments} icon="⏳" to="/appointments" />
            <StatCard label="Admitted patients" value={data.counts.current_admissions} icon="🛏️" to="/admissions" />
            <StatCard label="Available rooms" value={`${data.counts.available_rooms} / ${data.counts.total_rooms}`} icon="🚪" to="/rooms" />
            <StatCard label="Available doctors" value={data.counts.available_doctors} icon="🩺" to="/doctors" />
            <StatCard label="Pending lab orders" value={data.counts.pending_lab_orders} icon="🧪" to="/laboratory" />
            {['admin', 'receptionist'].includes(user.role) && (
              <>
                <StatCard label="Revenue collected" value={money(data.counts.total_revenue)} icon="💰" to="/payments" />
                <StatCard label="Outstanding balance" value={money(data.counts.outstanding_balance)} icon="🧾" to="/billing" />
              </>
            )}
          </div>
          <div className="two-col">
            <div className="card">
              <h2 className="card-title">Upcoming appointments</h2>
              <DataTable columns={appointmentColumns} rows={data.upcoming} rowKey="appointment_id" emptyTitle="No upcoming appointments" />
            </div>
            <div className="card">
              <h2 className="card-title">Currently admitted</h2>
              <DataTable columns={admissionColumns} rows={data.admissions} rowKey="admission_id" emptyTitle="No admitted patients" />
            </div>
          </div>
        </>
      )}

      {data && isPatient && (
        <>
          <div className="stats-grid">
            <StatCard label="Upcoming appointments" value={data.counts.upcoming_appointments} icon="📅" to="/appointments" />
            <StatCard label="Medical records" value={data.counts.medical_records} icon="📋" to="/medical-records" />
            <StatCard label="Active prescriptions" value={data.counts.active_prescriptions} icon="💊" to="/prescriptions" />
            <StatCard label="Amount due" value={money(data.counts.outstanding_balance)} icon="🧾" to="/billing" />
          </div>
          <div className="card">
            <h2 className="card-title">My upcoming appointments</h2>
            <DataTable columns={appointmentColumns} rows={data.upcoming} rowKey="appointment_id" emptyTitle="No upcoming appointments" />
          </div>
        </>
      )}
    </div>
  );
}
