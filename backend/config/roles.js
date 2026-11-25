// ---------------------------------------------------------------------
// User roles and which roles may use each module.
// The frontend has the same list in frontend/src/config/permissions.js
// (the backend is the one that actually ENFORCES it).
// ---------------------------------------------------------------------
const ADMIN = 'admin';
const RECEPTIONIST = 'receptionist';
const DOCTOR = 'doctor';
const STAFF = 'staff';
const PATIENT = 'patient';

const ALL_ROLES = [ADMIN, RECEPTIONIST, DOCTOR, STAFF, PATIENT];
const HOSPITAL_TEAM = [ADMIN, RECEPTIONIST, DOCTOR, STAFF]; // everyone except patients

module.exports = { ADMIN, RECEPTIONIST, DOCTOR, STAFF, PATIENT, ALL_ROLES, HOSPITAL_TEAM };
