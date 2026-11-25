// Page frame: sidebar navigation + top bar + page content
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { can, ROLE_LABELS } from '../config/permissions';

const NAV = [
  { to: '/', label: 'Dashboard', icon: '🏠' },
  { to: '/patients', label: 'Patients', icon: '🧑', module: 'patients', patientLabel: 'My Profile' },
  { to: '/appointments', label: 'Appointments', icon: '📅', module: 'appointments' },
  { to: '/admissions', label: 'Admissions', icon: '🛏️', module: 'admissions' },
  { to: '/medical-records', label: 'Medical Records', icon: '📋', module: 'medicalRecords' },
  { to: '/prescriptions', label: 'Prescriptions', icon: '💊', module: 'prescriptions' },
  { to: '/laboratory', label: 'Laboratory', icon: '🧪', module: 'labOrders' },
  { to: '/billing', label: 'Billing', icon: '🧾', module: 'bills' },
  { to: '/payments', label: 'Payments', icon: '💳', module: 'payments' },
  { section: 'Hospital setup' },
  { to: '/doctors', label: 'Doctors', icon: '🩺', module: 'doctors' },
  { to: '/staff', label: 'Staff', icon: '👥', module: 'staff' },
  { to: '/departments', label: 'Departments', icon: '🏢', module: 'departments' },
  { to: '/rooms', label: 'Rooms', icon: '🚪', module: 'rooms' },
  { to: '/medicines', label: 'Medicines', icon: '💉', module: 'medicines' },
  { to: '/users', label: 'User Accounts', icon: '🔐', module: 'users' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const items = NAV.filter((item) => item.section || !item.module || can(user, item.module, 'view'));
  // drop a section heading if nothing follows it
  const visible = items.filter((item, i) => !item.section || (items[i + 1] && !items[i + 1].section));

  return (
    <div className="layout">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-logo" aria-hidden="true">✚</span>
          <div>
            <strong>SmartCare</strong>
            <small>Hospital Management</small>
          </div>
        </div>
        <nav onClick={() => setMenuOpen(false)}>
          {visible.map((item) =>
            item.section ? (
              <div key={item.section} className="nav-section">
                {item.section}
              </div>
            ) : (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className="nav-link">
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                {user.role === 'patient' && item.patientLabel ? item.patientLabel : item.label}
              </NavLink>
            )
          )}
        </nav>
      </aside>
      {menuOpen && <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button type="button" className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu">
            ☰
          </button>
          <div className="topbar-user">
            <div className="avatar" aria-hidden="true">{(user.display_name || user.username).charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <strong>{user.display_name || user.username}</strong>
              <small>{ROLE_LABELS[user.role]}</small>
            </div>
            <button type="button" className="btn btn-light btn-sm" onClick={logout}>
              Log out
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
