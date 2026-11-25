// ---------------------------------------------------------------------
// Which role may do what. This only hides buttons/pages in the UI.
// The backend (backend/routes/*.js) is what really ENFORCES these rules.
// ---------------------------------------------------------------------
const ADMIN = 'admin';
const RECEPTIONIST = 'receptionist';
const DOCTOR = 'doctor';
const STAFF = 'staff';
const PATIENT = 'patient';
const TEAM = [ADMIN, RECEPTIONIST, DOCTOR, STAFF];
const ALL = [...TEAM, PATIENT];

export const PERMISSIONS = {
  departments: { view: TEAM, create: [ADMIN], edit: [ADMIN], delete: [ADMIN] },
  rooms: { view: TEAM, create: [ADMIN], edit: [ADMIN], delete: [ADMIN] },
  doctors: { view: TEAM, create: [ADMIN], edit: [ADMIN], delete: [ADMIN] },
  staff: { view: TEAM, create: [ADMIN], edit: [ADMIN], delete: [ADMIN] },
  patients: { view: ALL, create: [ADMIN, RECEPTIONIST], edit: [ADMIN, RECEPTIONIST], delete: [ADMIN] },
  appointments: { view: ALL, create: [ADMIN, RECEPTIONIST], edit: [ADMIN, RECEPTIONIST, DOCTOR], delete: [ADMIN, RECEPTIONIST] },
  admissions: { view: TEAM, create: [ADMIN, RECEPTIONIST, STAFF], edit: [ADMIN, RECEPTIONIST, DOCTOR, STAFF], delete: [ADMIN] },
  medicalRecords: { view: ALL, create: [ADMIN, DOCTOR], edit: [ADMIN, DOCTOR], delete: [ADMIN] },
  prescriptions: { view: ALL, create: [ADMIN, DOCTOR], edit: [ADMIN, DOCTOR], delete: [ADMIN, DOCTOR] },
  medicines: { view: TEAM, create: [ADMIN, STAFF], edit: [ADMIN, STAFF], delete: [ADMIN] },
  labTests: { view: TEAM, create: [ADMIN, STAFF], edit: [ADMIN, STAFF], delete: [ADMIN] },
  labOrders: { view: ALL, create: [ADMIN, DOCTOR], edit: [ADMIN, DOCTOR, STAFF], delete: [ADMIN] },
  bills: { view: [ADMIN, RECEPTIONIST, PATIENT], create: [ADMIN, RECEPTIONIST], edit: [ADMIN, RECEPTIONIST], delete: [ADMIN] },
  payments: { view: [ADMIN, RECEPTIONIST, PATIENT], create: [ADMIN, RECEPTIONIST], edit: [], delete: [] },
  users: { view: [ADMIN], create: [ADMIN], edit: [ADMIN], delete: [ADMIN] },
};

export function can(user, module, action) {
  return Boolean(user && PERMISSIONS[module] && PERMISSIONS[module][action].includes(user.role));
}

export const ROLE_LABELS = {
  admin: 'Administrator',
  receptionist: 'Receptionist',
  doctor: 'Doctor',
  staff: 'Medical Staff',
  patient: 'Patient',
};
