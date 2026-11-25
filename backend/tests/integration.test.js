// ---------------------------------------------------------------------
// INTEGRATION tests: real API + real MySQL database.
//
// They only run when RUN_DB_TESTS=true, because they need the database
// from database/01..06 and the DB settings in .env:
//
//   Windows PowerShell:  $env:RUN_DB_TESTS="true"; npm test
//   Linux / macOS / Git Bash:  RUN_DB_TESTS=true npm test
//
// NOTE: these tests ADD some records (a test patient, appointment,
// bill and payments). Payments cannot be deleted by design, so reload
// the database (00_reset + 01..06) if you want clean sample data again.
// ---------------------------------------------------------------------
require('dotenv').config();
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, call } = require('./helpers');
const { pool } = require('../config/db');

const RUN = process.env.RUN_DB_TESTS === 'true';
const DEMO_PASSWORD = 'Password@123';

let server;
let baseUrl;
let admin;
const unique = Date.now().toString().slice(-6);

function futureDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function login(username) {
  const res = await call(baseUrl, 'POST', '/api/auth/login', { body: { username, password: DEMO_PASSWORD } });
  assert.equal(res.status, 200, `login failed for ${username}: ${JSON.stringify(res.data)}`);
  return res.data.token;
}

test.describe('Integration tests with MySQL', { skip: !RUN && 'set RUN_DB_TESTS=true to run' }, () => {
  const state = {};

  test.before(async () => {
    ({ server, baseUrl } = await startServer());
    admin = await login('admin');
  });
  test.after(async () => {
    server.close();
    await pool.end();
  });

  test('wrong password is rejected (401)', async () => {
    const res = await call(baseUrl, 'POST', '/api/auth/login', { body: { username: 'admin', password: 'wrong' } });
    assert.equal(res.status, 401);
  });

  test('create a patient (201)', async () => {
    const res = await call(baseUrl, 'POST', '/api/patients', {
      token: admin,
      body: { patient_name: `Test Patient ${unique}`, date_of_birth: '1990-05-05', gender: 'Male', phone: `0300-${unique}0` },
    });
    assert.equal(res.status, 201, JSON.stringify(res.data));
    state.patientId = res.data.data.patient_id;
  });

  test('duplicate patient is rejected (409)', async () => {
    const res = await call(baseUrl, 'POST', '/api/patients', {
      token: admin,
      body: { patient_name: `Test Patient ${unique}`, date_of_birth: '1990-05-05', gender: 'Male', phone: `0300-${unique}0` },
    });
    assert.equal(res.status, 409);
    assert.match(res.data.message, /already registered/);
  });

  test('duplicate username is rejected (409)', async () => {
    const res = await call(baseUrl, 'POST', '/api/users', {
      token: admin,
      body: { username: 'admin', password: 'Password@123', role: 'patient', patient_id: state.patientId },
    });
    assert.equal(res.status, 409);
  });

  test('appointment for a non-existent patient is rejected (400)', async () => {
    const res = await call(baseUrl, 'POST', '/api/appointments', {
      token: admin,
      body: { patient_id: 999999, doctor_id: 6, appointment_date: futureDate(60), appointment_time: '08:30' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.message, /Invalid reference/);
  });

  test('book a valid appointment (201)', async () => {
    // Earlier test runs may have used some slots, so try until a free one is found.
    let res;
    for (let day = 60; day < 120; day += 1) {
      res = await call(baseUrl, 'POST', '/api/appointments', {
        token: admin,
        body: { patient_id: state.patientId, doctor_id: 6, appointment_date: futureDate(day), appointment_time: '08:15', reason: 'Integration test' },
      });
      if (res.status !== 400) break;
    }
    assert.equal(res.status, 201, JSON.stringify(res.data));
    state.appointment = res.data.data;
  });

  test('doctor double booking is rejected (400)', async () => {
    const res = await call(baseUrl, 'POST', '/api/appointments', {
      token: admin,
      body: { patient_id: 5, doctor_id: 6, appointment_date: state.appointment.appointment_date, appointment_time: state.appointment.appointment_time },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.message, /doctor already has an appointment/);
  });

  test('booking a doctor who is on leave is rejected (400)', async () => {
    const res = await call(baseUrl, 'POST', '/api/appointments', {
      token: admin,
      body: { patient_id: state.patientId, doctor_id: 8, appointment_date: futureDate(61), appointment_time: '09:00' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.message, /not available/);
  });

  test('appointment in the past is rejected (400)', async () => {
    const res = await call(baseUrl, 'POST', '/api/appointments', {
      token: admin,
      body: { patient_id: state.patientId, doctor_id: 6, appointment_date: '2020-01-01', appointment_time: '09:00' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.message, /past/);
  });

  test('medical record for a future appointment is rejected (400)', async () => {
    const res = await call(baseUrl, 'POST', '/api/medical-records', {
      token: admin,
      body: { appointment_id: state.appointment.appointment_id, diagnosis: 'Test', symptoms: 'Test' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.message, /future appointment/);
  });

  test('admission into an occupied room is rejected (400)', async () => {
    const res = await call(baseUrl, 'POST', '/api/admissions', {
      token: admin,
      body: { patient_id: state.patientId, room_id: 1, doctor_id: 1, admitted_by_staff_id: 2, admission_date: futureDate(0), admission_reason: 'Test' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.message, /occupied/);
  });

  test('setting an occupied room to Available is rejected (400)', async () => {
    const room = await call(baseUrl, 'GET', '/api/rooms/1', { token: admin });
    const res = await call(baseUrl, 'PUT', '/api/rooms/1', { token: admin, body: { ...room.data, room_status: 'Available' } });
    assert.equal(res.status, 400);
  });

  test('create a bill with items: total calculated by the database (201)', async () => {
    const res = await call(baseUrl, 'POST', '/api/bills', {
      token: admin,
      body: {
        appointment_id: state.appointment.appointment_id,
        discount_amount: 500,
        items: [
          { item_description: 'Consultation', quantity: 1, unit_price: 2000 },
          { item_description: 'Medicine', quantity: 3, unit_price: 500 },
        ],
      },
    });
    assert.equal(res.status, 201, JSON.stringify(res.data));
    const bill = res.data.data;
    assert.equal(Number(bill.total_amount), 3500);
    assert.equal(Number(bill.net_amount), 3000);
    assert.equal(bill.payment_status, 'Unpaid');
    state.billId = bill.bill_id;
  });

  test('partial payment is accepted and status becomes Partially Paid', async () => {
    const res = await call(baseUrl, 'POST', '/api/payments', {
      token: admin,
      body: { bill_id: state.billId, amount: 1000, payment_method: 'Cash' },
    });
    assert.equal(res.status, 201, JSON.stringify(res.data));
    const bill = await call(baseUrl, 'GET', `/api/bills/${state.billId}`, { token: admin });
    assert.equal(bill.data.payment_status, 'Partially Paid');
    assert.equal(Number(bill.data.balance_due), 2000);
  });

  test('payment exceeding the balance is rejected (400)', async () => {
    const res = await call(baseUrl, 'POST', '/api/payments', {
      token: admin,
      body: { bill_id: state.billId, amount: 2500, payment_method: 'Cash' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.message, /exceeds the outstanding balance/);
  });

  test('adding items after a payment is rejected (400)', async () => {
    const res = await call(baseUrl, 'POST', `/api/bills/${state.billId}/items`, {
      token: admin,
      body: { item_description: 'Extra', quantity: 1, unit_price: 100 },
    });
    assert.equal(res.status, 400);
  });

  test('paying the exact remaining balance makes the bill Paid', async () => {
    const res = await call(baseUrl, 'POST', '/api/payments', {
      token: admin,
      body: { bill_id: state.billId, amount: 2000, payment_method: 'JazzCash', transaction_reference: `JC-TEST-${unique}` },
    });
    assert.equal(res.status, 201, JSON.stringify(res.data));
    const bill = await call(baseUrl, 'GET', `/api/bills/${state.billId}`, { token: admin });
    assert.equal(bill.data.payment_status, 'Paid');
    assert.equal(bill.data.payments.length, 2);
  });

  test('deleting a patient who has appointments is rejected (409)', async () => {
    const res = await call(baseUrl, 'DELETE', `/api/patients/${state.patientId}`, { token: admin });
    assert.equal(res.status, 409);
  });

  test('prescription transaction: one bad item rolls back the whole prescription', async () => {
    const before = await call(baseUrl, 'GET', '/api/prescriptions?record_id=8', { token: admin });
    const res = await call(baseUrl, 'POST', '/api/prescriptions', {
      token: admin,
      body: {
        record_id: 8,
        items: [
          { medicine_id: 1, dosage: '1 tablet', frequency: 'Twice', duration: '3 days', quantity: 6 },
          { medicine_id: 999999, dosage: '1 tablet', frequency: 'Twice', duration: '3 days', quantity: 6 },
        ],
      },
    });
    assert.equal(res.status, 400);
    const after = await call(baseUrl, 'GET', '/api/prescriptions?record_id=8', { token: admin });
    assert.equal(after.data.length, before.data.length, 'no half-saved prescription should remain');
  });

  test('a prescription must keep at least one medicine (400)', async () => {
    const created = await call(baseUrl, 'POST', '/api/prescriptions', {
      token: admin,
      body: { record_id: 8, items: [{ medicine_id: 3, dosage: '1 tablet', frequency: 'Twice', duration: '3 days', quantity: 6 }] },
    });
    assert.equal(created.status, 201, JSON.stringify(created.data));
    const p = created.data.data;
    const res = await call(baseUrl, 'DELETE', `/api/prescriptions/${p.prescription_id}/items/${p.items[0].prescription_item_id}`, { token: admin });
    assert.equal(res.status, 400);
    const cleanup = await call(baseUrl, 'DELETE', `/api/prescriptions/${p.prescription_id}`, { token: admin });
    assert.equal(cleanup.status, 200);
  });

  test('ordering an inactive lab test is rejected (400)', async () => {
    const res = await call(baseUrl, 'POST', '/api/lab-orders', {
      token: admin,
      body: { record_id: 8, items: [{ lab_test_id: 9 }] },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.message, /inactive/);
  });

  test('patient only sees their own appointments and cannot open other bills', async () => {
    const token = await login('patient.ali');
    const list = await call(baseUrl, 'GET', '/api/appointments', { token });
    assert.equal(list.status, 200);
    assert.ok(list.data.length > 0);
    assert.ok(list.data.every((a) => a.patient_id === 1));
    const otherBill = await call(baseUrl, 'GET', '/api/bills/2', { token }); // bill 2 belongs to patient 2
    assert.equal(otherBill.status, 404);
  });

  test('dashboard returns statistics', async () => {
    const res = await call(baseUrl, 'GET', '/api/dashboard/stats', { token: admin });
    assert.equal(res.status, 200);
    assert.ok(res.data.counts.total_patients >= 12);
  });
});
