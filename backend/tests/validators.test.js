// Unit tests for the validation rules (no database needed)
const test = require('node:test');
const assert = require('node:assert/strict');
const schemas = require('../utils/validationSchemas');

test('valid patient passes validation', () => {
  const errors = schemas.patient({ patient_name: 'Ali', date_of_birth: '1990-01-01', gender: 'Male', phone: '0300-1234567' });
  assert.deepEqual(errors, []);
});

test('patient: missing name, bad phone, invalid gender are reported', () => {
  const errors = schemas.patient({ date_of_birth: '1990-01-01', gender: 'X', phone: 'abc' });
  assert.ok(errors.some((e) => e.includes('Patient Name is required')));
  assert.ok(errors.some((e) => e.includes('Phone')));
  assert.ok(errors.some((e) => e.includes('Gender')));
});

test('patient: date of birth in the future is rejected', () => {
  const errors = schemas.patient({ patient_name: 'A', date_of_birth: '2999-01-01', gender: 'Male', phone: '0300-1234567' });
  assert.ok(errors.some((e) => e.includes('cannot be in the future')));
});

test('invalid calendar date (2024-02-31) is rejected', () => {
  const errors = schemas.staff({ department_id: 1, staff_name: 'A', designation: 'Nurse', phone: '0300-1234567', hire_date: '2024-02-31' });
  assert.ok(errors.some((e) => e.includes('valid date')));
});

test('appointment outside working hours is rejected', () => {
  const errors = schemas.appointment({ patient_id: 1, doctor_id: 1, appointment_date: '2030-01-01', appointment_time: '22:00' });
  assert.ok(errors.some((e) => e.includes('between 08:00 and 20:00')));
});

test('prescription needs at least one medicine and positive quantity', () => {
  assert.ok(schemas.prescription({ record_id: 1, items: [] }).some((e) => e.includes('At least 1')));
  const errors = schemas.prescription({
    record_id: 1,
    items: [{ medicine_id: 1, dosage: '1', frequency: 'daily', duration: '5 days', quantity: 0 }],
  });
  assert.ok(errors.some((e) => e.includes('Quantity must be at least 1')));
});

test('prescription: same medicine twice is rejected', () => {
  const item = { medicine_id: 1, dosage: '1', frequency: 'daily', duration: '5 days', quantity: 5 };
  const errors = schemas.prescription({ record_id: 1, items: [item, { ...item }] });
  assert.ok(errors.some((e) => e.includes('cannot be added twice')));
});

test('prescription: valid_until before prescription date is rejected', () => {
  const errors = schemas.prescription({
    record_id: 1,
    prescription_date: '2030-01-10',
    valid_until: '2030-01-01',
    items: [{ medicine_id: 1, dosage: '1', frequency: 'daily', duration: '5 days', quantity: 5 }],
  });
  assert.ok(errors.some((e) => e.includes('Valid until')));
});

test('bill: negative price and discount above total are rejected', () => {
  let errors = schemas.bill({ appointment_id: 1, items: [{ item_description: 'X', quantity: 1, unit_price: -5 }] });
  assert.ok(errors.some((e) => e.includes('Unit Price must be at least 0')));
  errors = schemas.bill({ appointment_id: 1, discount_amount: 500, items: [{ item_description: 'X', quantity: 1, unit_price: 100 }] });
  assert.ok(errors.some((e) => e.includes('Discount cannot be greater')));
});

test('payment: zero amount and missing reference for card are rejected', () => {
  const errors = schemas.payment({ bill_id: 1, amount: 0, payment_method: 'Card' });
  assert.ok(errors.some((e) => e.includes('Amount must be at least')));
  assert.ok(errors.some((e) => e.includes('Transaction reference is required')));
});

test('user: doctor role must be linked to a doctor, password min 8 chars', () => {
  const errors = schemas.user({ username: 'dr.x', password: 'short', role: 'doctor' });
  assert.ok(errors.some((e) => e.includes('linked to a doctor')));
  assert.ok(errors.some((e) => e.includes('at least 8')));
});

test('lab result: completed test needs a result value', () => {
  const errors = schemas.labResult({ item_status: 'Completed', result_value: '' });
  assert.ok(errors.some((e) => e.includes('Result value is required')));
});
