// API tests for authentication and role-based authorization.
// These requests are rejected BEFORE any database query runs,
// so they work even without MySQL.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, tokenFor, call } = require('./helpers');
const { pool } = require('../config/db');

let server;
let baseUrl;

test.before(async () => {
  ({ server, baseUrl } = await startServer());
});
test.after(async () => {
  server.close();
  await pool.end();
});

test('health endpoint works', async () => {
  const res = await call(baseUrl, 'GET', '/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.data.status, 'ok');
});

test('request without a token is rejected (401)', async () => {
  const res = await call(baseUrl, 'GET', '/api/patients');
  assert.equal(res.status, 401);
});

test('request with a fake/invalid token is rejected (401)', async () => {
  const res = await call(baseUrl, 'GET', '/api/patients', { token: 'not-a-real-token' });
  assert.equal(res.status, 401);
});

test('login without username/password returns 400', async () => {
  const res = await call(baseUrl, 'POST', '/api/auth/login', { body: {} });
  assert.equal(res.status, 400);
});

test('patient cannot create a doctor (403)', async () => {
  const res = await call(baseUrl, 'POST', '/api/doctors', { token: tokenFor('patient', { patient_id: 1 }), body: {} });
  assert.equal(res.status, 403);
});

test('receptionist cannot manage user accounts (403)', async () => {
  const res = await call(baseUrl, 'GET', '/api/users', { token: tokenFor('receptionist') });
  assert.equal(res.status, 403);
});

test('doctor cannot record payments (403)', async () => {
  const res = await call(baseUrl, 'POST', '/api/payments', { token: tokenFor('doctor'), body: {} });
  assert.equal(res.status, 403);
});

test('staff cannot delete patients (403)', async () => {
  const res = await call(baseUrl, 'DELETE', '/api/patients/1', { token: tokenFor('staff') });
  assert.equal(res.status, 403);
});

test('patient cannot view staff list (403)', async () => {
  const res = await call(baseUrl, 'GET', '/api/staff', { token: tokenFor('patient', { patient_id: 1 }) });
  assert.equal(res.status, 403);
});

test('receptionist cannot write medical records (403)', async () => {
  const res = await call(baseUrl, 'POST', '/api/medical-records', { token: tokenFor('receptionist'), body: {} });
  assert.equal(res.status, 403);
});

test('invalid patient data is rejected with 400 and messages', async () => {
  const res = await call(baseUrl, 'POST', '/api/patients', { token: tokenFor('admin'), body: { patient_name: '' } });
  assert.equal(res.status, 400);
  assert.ok(Array.isArray(res.data.errors) && res.data.errors.length >= 3);
});

test('bill with no items is rejected with 400', async () => {
  const res = await call(baseUrl, 'POST', '/api/bills', { token: tokenFor('admin'), body: { appointment_id: 1, items: [] } });
  assert.equal(res.status, 400);
});

test('unknown route returns 404', async () => {
  const res = await call(baseUrl, 'GET', '/api/does-not-exist');
  assert.equal(res.status, 404);
});
