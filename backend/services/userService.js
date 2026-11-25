// SQL for the user_account table.
// Passwords are hashed with bcrypt; password_hash is NEVER returned to the client.
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { createCrudService } = require('./crudService');

const service = createCrudService({
  table: 'user_account',
  idColumn: 'user_id',
  columns: ['username', 'password_hash', 'role', 'account_status', 'patient_id', 'doctor_id', 'staff_id'],
  source: `(SELECT u.user_id, u.username, u.role, u.account_status, u.created_at,
                   u.patient_id, u.doctor_id, u.staff_id,
                   COALESCE(p.patient_name, d.doctor_name, s.staff_name) AS linked_name
            FROM user_account u
            LEFT JOIN patient p ON p.patient_id = u.patient_id
            LEFT JOIN doctor d  ON d.doctor_id  = u.doctor_id
            LEFT JOIN staff s   ON s.staff_id   = u.staff_id) AS t`,
  searchColumns: ['username', 'linked_name'],
  filterColumns: ['role', 'account_status'],
  orderBy: 'username',
});

// Only keep the link column that matches the role (others become NULL)
function cleanLinks(data) {
  const row = { ...data, patient_id: null, doctor_id: null, staff_id: null };
  if (data.role === 'patient') row.patient_id = data.patient_id;
  if (data.role === 'doctor') row.doctor_id = data.doctor_id;
  if (['receptionist', 'staff', 'admin'].includes(data.role)) row.staff_id = data.staff_id || null;
  return row;
}

const baseCreate = service.create;
const baseUpdate = service.update;

service.create = async (data) => {
  const row = cleanLinks(data);
  row.password_hash = await bcrypt.hash(data.password, 10);
  return baseCreate(row);
};

service.update = async (id, data) => {
  const row = cleanLinks(data);
  delete row.password_hash;
  if (data.password) row.password_hash = await bcrypt.hash(data.password, 10);
  return baseUpdate(id, row);
};

// Used by login: includes the password hash and the person's name
service.findByUsername = async (username) => {
  const [rows] = await pool.query(
    `SELECT u.*, COALESCE(p.patient_name, d.doctor_name, s.staff_name, u.username) AS display_name
     FROM user_account u
     LEFT JOIN patient p ON p.patient_id = u.patient_id
     LEFT JOIN doctor d  ON d.doctor_id  = u.doctor_id
     LEFT JOIN staff s   ON s.staff_id   = u.staff_id
     WHERE u.username = ?`,
    [username]
  );
  return rows[0] || null;
};

service.getPasswordHash = async (userId) => {
  const [rows] = await pool.query('SELECT password_hash FROM user_account WHERE user_id = ?', [userId]);
  return rows[0] ? rows[0].password_hash : null;
};

service.setPassword = async (userId, newPassword) => {
  const hash = await bcrypt.hash(newPassword, 10);
  await pool.query('UPDATE user_account SET password_hash = ? WHERE user_id = ?', [hash, userId]);
};

module.exports = service;
