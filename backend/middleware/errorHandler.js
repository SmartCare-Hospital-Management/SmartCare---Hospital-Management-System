// ---------------------------------------------------------------------
// Central error handler. Converts MySQL errors into clear messages and
// correct HTTP status codes so the frontend can show them to the user.
// ---------------------------------------------------------------------

// Friendly messages for UNIQUE keys (name used in 02_create_tables.sql)
const DUPLICATE_MESSAGES = {
  uq_department_name: 'A department with this name already exists',
  uq_room_number: 'A room with this room number already exists',
  uq_doctor_email: 'A doctor with this email already exists',
  uq_staff_email: 'A staff member with this email already exists',
  uq_patient_identity: 'This patient is already registered (same name, date of birth and phone)',
  uq_username: 'This username is already taken',
  uq_user_patient: 'This patient already has a user account',
  uq_user_doctor: 'This doctor already has a user account',
  uq_user_staff: 'This staff member already has a user account',
  uq_record_appointment: 'This appointment already has a medical record',
  uq_prescription_medicine: 'This medicine is already on the prescription',
  uq_medicine_name_maker: 'This medicine from this manufacturer already exists',
  uq_lab_test_name: 'A lab test with this name already exists',
  uq_lab_order_test: 'This test is already part of the lab order',
  uq_bill_appointment: 'A bill already exists for this appointment',
  uq_payment_reference: 'This transaction reference has already been used',
};

// Friendly messages for CHECK constraints
const CHECK_MESSAGES = {
  chk_room_rate: 'Daily rate cannot be negative',
  chk_room_floor: 'Floor number must be between 0 and 50',
  chk_patient_dob: 'Date of birth cannot be after the registration date',
  chk_user_link: 'The user account must be linked to the correct person for its role',
  chk_appointment_time: 'Appointment time must be between 08:00 and 20:00',
  chk_admission_dates: 'Discharge date cannot be before the admission date',
  chk_admission_discharge: 'A discharged admission needs a discharge date',
  chk_record_diagnosis: 'Diagnosis cannot be empty',
  chk_record_symptoms: 'Symptoms cannot be empty',
  chk_prescription_validity: 'Valid until cannot be before the prescription date',
  chk_prescription_qty: 'Quantity must be between 1 and 1000',
  chk_medicine_price: 'Price cannot be negative',
  chk_lab_test_price: 'Test price cannot be negative',
  chk_lab_order_dates: 'Completion date cannot be before the order date',
  chk_lab_order_completion: 'A completed lab order needs a completion date',
  chk_lab_item_result: 'A completed test needs a result value',
  chk_bill_discount: 'Discount must be between 0 and the bill total',
  chk_bill_item_qty: 'Quantity must be between 1 and 1000',
  chk_bill_item_price: 'Unit price cannot be negative',
  chk_payment_amount: 'Payment amount must be greater than zero',
  chk_payment_reference: 'Transaction reference is required for non-cash payments',
};

function translateMysqlError(err) {
  switch (err.errno) {
    case 1062: {
      // "Duplicate entry 'x' for key 'table.uq_name'"
      const match = /for key '(?:[\w]+\.)?(\w+)'/.exec(err.sqlMessage || '');
      const key = match && match[1];
      return { status: 409, message: DUPLICATE_MESSAGES[key] || 'This record already exists' };
    }
    case 1451:
      return {
        status: 409,
        message: 'This record cannot be deleted because other records depend on it',
      };
    case 1452:
      return { status: 400, message: 'Invalid reference: the selected related record does not exist' };
    case 3819: {
      const match = /constraint '(\w+)'/.exec(err.sqlMessage || '');
      const key = match && match[1];
      return { status: 400, message: CHECK_MESSAGES[key] || 'The data breaks a database rule' };
    }
    case 1644: // SIGNAL from a trigger / stored procedure -> message is already user friendly
      return { status: 400, message: err.sqlMessage };
    case 1048:
      return { status: 400, message: `Required field missing: ${(/'(\w+)'/.exec(err.sqlMessage) || [])[1] || ''}` };
    case 1265:
    case 1292:
    case 1366:
    case 1406:
      return { status: 400, message: 'One of the values has an invalid format or is too long' };
    default:
      return null;
  }
}

// 404 for unknown API routes
function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message, errors: err.errors });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }

  const mysqlError = translateMysqlError(err);
  if (mysqlError) {
    return res.status(mysqlError.status).json({ message: mysqlError.message });
  }

  const DB_CONNECTION_ERRORS = [
    'ECONNREFUSED',
    'ER_ACCESS_DENIED_ERROR',
    'ER_ACCESS_DENIED_NO_PASSWORD_ERROR',
    'ER_NOT_SUPPORTED_AUTH_MODE',
    'ER_BAD_DB_ERROR',
    'PROTOCOL_CONNECTION_LOST',
    'ECONNRESET',
    'ETIMEDOUT',
    'ENOTFOUND',
  ];
  if (DB_CONNECTION_ERRORS.includes(err.code)) {
    console.error('Database connection problem:', err.code, err.message);
    return res.status(503).json({ message: 'Cannot connect to the database. Please check the server configuration' });
  }

  console.error(err);
  return res.status(500).json({ message: 'Something went wrong on the server' });
}

module.exports = { errorHandler, notFound, translateMysqlError };
