// ---------------------------------------------------------------------
// Authentication (who are you?) and authorization (what may you do?)
// The client sends:  Authorization: Bearer <JWT token>
// ---------------------------------------------------------------------
const jwt = require('jsonwebtoken');
const HttpError = require('../utils/httpError');

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Please log in to continue'));
  }
  try {
    // req.user = { user_id, username, role, patient_id, doctor_id, staff_id }
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (err) {
    return next(new HttpError(401, 'Your session has expired. Please log in again'));
  }
}

// Usage: authorize('admin', 'receptionist')
function authorize(...allowedRoles) {
  const roles = allowedRoles.flat();
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new HttpError(403, 'You do not have permission to perform this action'));
    }
    return next();
  };
}

// Patients may only see their own data. Returns an extra WHERE filter.
function patientScope(user) {
  return user && user.role === 'patient' ? { patient_id: user.patient_id } : {};
}

module.exports = { authenticate, authorize, patientScope };
