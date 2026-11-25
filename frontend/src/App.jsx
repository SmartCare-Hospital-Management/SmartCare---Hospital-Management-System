// All pages and their addresses (routes)
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PatientsPage from './pages/PatientsPage';
import DoctorsPage from './pages/DoctorsPage';
import DepartmentsPage from './pages/DepartmentsPage';
import StaffPage from './pages/StaffPage';
import RoomsPage from './pages/RoomsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import AdmissionsPage from './pages/AdmissionsPage';
import MedicalRecordsPage from './pages/MedicalRecordsPage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import MedicinesPage from './pages/MedicinesPage';
import LaboratoryPage from './pages/LaboratoryPage';
import BillingPage from './pages/BillingPage';
import PaymentsPage from './pages/PaymentsPage';
import UsersPage from './pages/UsersPage';
import NotFoundPage from './pages/NotFoundPage';

const PAGES = [
  { path: 'patients', module: 'patients', element: <PatientsPage /> },
  { path: 'doctors', module: 'doctors', element: <DoctorsPage /> },
  { path: 'departments', module: 'departments', element: <DepartmentsPage /> },
  { path: 'staff', module: 'staff', element: <StaffPage /> },
  { path: 'rooms', module: 'rooms', element: <RoomsPage /> },
  { path: 'appointments', module: 'appointments', element: <AppointmentsPage /> },
  { path: 'admissions', module: 'admissions', element: <AdmissionsPage /> },
  { path: 'medical-records', module: 'medicalRecords', element: <MedicalRecordsPage /> },
  { path: 'prescriptions', module: 'prescriptions', element: <PrescriptionsPage /> },
  { path: 'medicines', module: 'medicines', element: <MedicinesPage /> },
  { path: 'laboratory', module: 'labOrders', element: <LaboratoryPage /> },
  { path: 'billing', module: 'bills', element: <BillingPage /> },
  { path: 'payments', module: 'payments', element: <PaymentsPage /> },
  { path: 'users', module: 'users', element: <UsersPage /> },
];

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        {PAGES.map((p) => (
          <Route key={p.path} path={p.path} element={<ProtectedRoute module={p.module}>{p.element}</ProtectedRoute>} />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}
