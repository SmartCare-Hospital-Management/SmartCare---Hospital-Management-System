// ---------------------------------------------------------------------
// Validation rules for every module (backend side).
// The SAME rules are enforced again by the database (CHECK, UNIQUE,
// FOREIGN KEY, triggers) - the backend just gives friendlier messages
// earlier.
// Each validator returns an array of error messages.
// ---------------------------------------------------------------------
const { validate, validateItems, today } = require('./validators');

const STATUS_ACTIVE = ['Active', 'Inactive'];

const department = (d) =>
  validate(d, {
    department_name: { required: true, maxLength: 100 },
    location: { maxLength: 100 },
    description: { maxLength: 255 },
    contact_phone: { type: 'phone' },
    status: { oneOf: STATUS_ACTIVE },
  });

const room = (d) =>
  validate(d, {
    department_id: { required: true, type: 'integer', min: 1, label: 'Department' },
    room_number: { required: true, maxLength: 10 },
    room_type: { required: true, oneOf: ['General', 'Semi-Private', 'Private', 'ICU', 'Emergency'] },
    floor_number: { type: 'integer', min: 0, max: 50 },
    daily_rate: { required: true, type: 'number', min: 0 },
    room_status: { oneOf: ['Available', 'Occupied', 'Maintenance'] },
  });

const doctor = (d) =>
  validate(d, {
    department_id: { required: true, type: 'integer', min: 1, label: 'Department' },
    doctor_name: { required: true, maxLength: 100 },
    specialization: { required: true, maxLength: 100 },
    phone: { required: true, type: 'phone' },
    email: { type: 'email', maxLength: 100 },
    availability_status: { oneOf: ['Available', 'On Leave', 'Unavailable'] },
  });

const staff = (d) =>
  validate(d, {
    department_id: { required: true, type: 'integer', min: 1, label: 'Department' },
    staff_name: { required: true, maxLength: 100 },
    designation: { required: true, maxLength: 50 },
    phone: { required: true, type: 'phone' },
    email: { type: 'email', maxLength: 100 },
    hire_date: { required: true, type: 'date', notFuture: true },
    employment_status: { oneOf: ['Active', 'On Leave', 'Resigned'] },
  });

const patient = (d) => {
  const errors = validate(d, {
    patient_name: { required: true, maxLength: 100 },
    date_of_birth: { required: true, type: 'date', notFuture: true },
    gender: { required: true, oneOf: ['Male', 'Female', 'Other'] },
    phone: { required: true, type: 'phone' },
    email: { type: 'email', maxLength: 100 },
    address: { maxLength: 255 },
    registration_date: { type: 'date', notFuture: true },
  });
  if (d.registration_date && d.date_of_birth && d.date_of_birth > d.registration_date) {
    errors.push('Date of birth cannot be after the registration date');
  }
  return errors;
};

const ROLES = ['admin', 'receptionist', 'doctor', 'staff', 'patient'];

const user = (d, { isUpdate = false } = {}) => {
  const errors = validate(d, {
    username: { required: true, type: 'username' },
    password: { required: !isUpdate, minLength: 8, maxLength: 72 },
    role: { required: true, oneOf: ROLES },
    account_status: { oneOf: STATUS_ACTIVE },
  });
  // The linked person must match the role (same rule as chk_user_link in MySQL)
  if (d.role === 'patient' && !d.patient_id) errors.push('A patient account must be linked to a patient');
  if (d.role === 'doctor' && !d.doctor_id) errors.push('A doctor account must be linked to a doctor');
  if (['receptionist', 'staff'].includes(d.role) && !d.staff_id) {
    errors.push('A receptionist/staff account must be linked to a staff member');
  }
  return errors;
};

const appointment = (d) => {
  const errors = validate(d, {
    patient_id: { required: true, type: 'integer', min: 1, label: 'Patient' },
    doctor_id: { required: true, type: 'integer', min: 1, label: 'Doctor' },
    appointment_date: { required: true, type: 'date' },
    appointment_time: { required: true, type: 'time' },
    status: { oneOf: ['Scheduled', 'Completed', 'Cancelled', 'No-Show'] },
    reason: { maxLength: 255 },
  });
  const time = String(d.appointment_time || '').slice(0, 5);
  if (time && (time < '08:00' || time > '20:00')) {
    errors.push('Appointment time must be between 08:00 and 20:00');
  }
  return errors;
};

const admission = (d) =>
  validate(d, {
    patient_id: { required: true, type: 'integer', min: 1, label: 'Patient' },
    room_id: { required: true, type: 'integer', min: 1, label: 'Room' },
    doctor_id: { required: true, type: 'integer', min: 1, label: 'Doctor' },
    admitted_by_staff_id: { required: true, type: 'integer', min: 1, label: 'Admitted by (staff)' },
    admission_date: { required: true, type: 'date', notFuture: true },
    admission_reason: { required: true, maxLength: 255 },
  });

const admissionUpdate = (d) =>
  validate(d, {
    doctor_id: { required: true, type: 'integer', min: 1, label: 'Doctor' },
    admission_reason: { required: true, maxLength: 255 },
  });

const discharge = (d) => {
  const errors = validate(d, { discharge_date: { required: true, type: 'date', notFuture: true } });
  return errors;
};

const medicalRecord = (d) =>
  validate(d, {
    appointment_id: { required: true, type: 'integer', min: 1, label: 'Appointment' },
    diagnosis: { required: true, maxLength: 255 },
    symptoms: { required: true, maxLength: 500 },
    record_date: { type: 'date', notFuture: true },
  });

const medicalRecordUpdate = (d) =>
  validate(d, {
    diagnosis: { required: true, maxLength: 255 },
    symptoms: { required: true, maxLength: 500 },
    record_date: { type: 'date', notFuture: true },
  });

const prescriptionItem = {
  medicine_id: { required: true, type: 'integer', min: 1, label: 'Medicine' },
  dosage: { required: true, maxLength: 50 },
  frequency: { required: true, maxLength: 50 },
  duration: { required: true, maxLength: 50 },
  quantity: { required: true, type: 'integer', min: 1, max: 1000 },
};

const prescriptionHeader = (d) => {
  const errors = validate(d, {
    record_id: { required: true, type: 'integer', min: 1, label: 'Medical record' },
    prescription_date: { type: 'date' },
    instructions: { maxLength: 500 },
    valid_until: { type: 'date' },
    status: { oneOf: ['Active', 'Completed', 'Cancelled'] },
  });
  const start = d.prescription_date || today();
  if (d.valid_until && d.valid_until < start) errors.push('Valid until cannot be before the prescription date');
  return errors;
};

const prescription = (d) => {
  const errors = prescriptionHeader(d);
  const items = validateItems(d.items, prescriptionItem, { label: 'Medicine' });
  const ids = (d.items || []).map((i) => String(i.medicine_id));
  if (new Set(ids).size !== ids.length) items.push('The same medicine cannot be added twice');
  return errors.concat(items);
};

const prescriptionUpdate = (d) =>
  validate(d, {
    instructions: { maxLength: 500 },
    valid_until: { type: 'date' },
    status: { required: true, oneOf: ['Active', 'Completed', 'Cancelled'] },
  });

const medicine = (d) =>
  validate(d, {
    medicine_name: { required: true, maxLength: 100 },
    manufacturer: { required: true, maxLength: 100 },
    medicine_type: { required: true, oneOf: ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Inhaler', 'Other'] },
    unit_price: { required: true, type: 'number', min: 0 },
    description: { maxLength: 255 },
  });

const labTest = (d) =>
  validate(d, {
    test_name: { required: true, maxLength: 100 },
    description: { maxLength: 255 },
    test_price: { required: true, type: 'number', min: 0 },
    preparation_notes: { maxLength: 255 },
    status: { oneOf: STATUS_ACTIVE },
  });

const labOrderItem = { lab_test_id: { required: true, type: 'integer', min: 1, label: 'Lab test' } };

const labOrder = (d) => {
  const errors = validate(d, {
    record_id: { required: true, type: 'integer', min: 1, label: 'Medical record' },
    order_date: { type: 'date', notFuture: true },
    remarks: { maxLength: 255 },
  });
  const items = validateItems(d.items, labOrderItem, { label: 'Lab test' });
  const ids = (d.items || []).map((i) => String(i.lab_test_id));
  if (new Set(ids).size !== ids.length) items.push('The same lab test cannot be ordered twice');
  return errors.concat(items);
};

const labOrderUpdate = (d) =>
  validate(d, {
    order_status: { required: true, oneOf: ['Pending', 'In Progress', 'Completed', 'Cancelled'] },
    remarks: { maxLength: 255 },
  });

const labResult = (d) => {
  const errors = validate(d, {
    item_status: { required: true, oneOf: ['Pending', 'Completed', 'Cancelled'] },
    result_value: { maxLength: 100 },
    result_notes: { maxLength: 255 },
    result_date: { type: 'date', notFuture: true },
  });
  if (d.item_status === 'Completed' && !String(d.result_value || '').trim()) {
    errors.push('Result value is required when the test is completed');
  }
  return errors;
};

const billItem = {
  item_description: { required: true, maxLength: 150, label: 'Description' },
  quantity: { required: true, type: 'integer', min: 1, max: 1000 },
  unit_price: { required: true, type: 'number', min: 0 },
};

const bill = (d) => {
  const errors = validate(d, {
    appointment_id: { required: true, type: 'integer', min: 1, label: 'Appointment' },
    bill_date: { type: 'date', notFuture: true },
    discount_amount: { type: 'number', min: 0 },
  });
  const itemErrors = validateItems(d.items, billItem, { label: 'Bill item' });
  if (itemErrors.length === 0) {
    const total = d.items.reduce((sum, i) => sum + Number(i.quantity) * Number(i.unit_price), 0);
    if (Number(d.discount_amount || 0) > total) errors.push('Discount cannot be greater than the bill total');
  }
  return errors.concat(itemErrors);
};

const billUpdate = (d) =>
  validate(d, {
    bill_date: { required: true, type: 'date', notFuture: true },
    discount_amount: { required: true, type: 'number', min: 0 },
  });

const PAYMENT_METHODS = ['Cash', 'Card', 'Bank Transfer', 'JazzCash', 'EasyPaisa'];

const payment = (d) => {
  const errors = validate(d, {
    bill_id: { required: true, type: 'integer', min: 1, label: 'Bill' },
    amount: { required: true, type: 'number', min: 0.01 },
    payment_method: { required: true, oneOf: PAYMENT_METHODS },
    transaction_reference: { maxLength: 50 },
  });
  if (d.payment_method && d.payment_method !== 'Cash' && !String(d.transaction_reference || '').trim()) {
    errors.push('Transaction reference is required for non-cash payments');
  }
  return errors;
};

module.exports = {
  department,
  room,
  doctor,
  staff,
  patient,
  user,
  appointment,
  admission,
  admissionUpdate,
  discharge,
  medicalRecord,
  medicalRecordUpdate,
  prescription,
  prescriptionHeader,
  prescriptionUpdate,
  prescriptionItem: (d) => validate(d, prescriptionItem),
  medicine,
  labTest,
  labOrder,
  labOrderUpdate,
  labOrderItem: (d) => validate(d, labOrderItem),
  labResult,
  bill,
  billUpdate,
  billItem: (d) => validate(d, billItem),
  payment,
};
