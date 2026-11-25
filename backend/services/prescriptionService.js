// SQL for prescription + prescription_item.
// A prescription and its medicines are saved in ONE transaction.
const { pool, withTransaction } = require('../config/db');
const { createCrudService } = require('./crudService');

const service = createCrudService({
  table: 'prescription',
  idColumn: 'prescription_id',
  columns: ['record_id', 'prescription_date', 'instructions', 'valid_until', 'status'],
  updateColumns: ['instructions', 'valid_until', 'status'],
  source: 'vw_prescription_details',
  searchColumns: ['patient_name', 'doctor_name', 'diagnosis'],
  filterColumns: ['status', 'patient_id', 'record_id'],
  orderBy: 'prescription_date DESC, prescription_id DESC',
});

const ITEM_SQL = `INSERT INTO prescription_item (prescription_id, medicine_id, dosage, frequency, duration, quantity)
                  VALUES (?, ?, ?, ?, ?, ?)`;

const itemValues = (prescriptionId, i) => [
  prescriptionId, i.medicine_id, i.dosage.trim(), i.frequency.trim(), i.duration.trim(), i.quantity,
];

service.createWithItems = (data) =>
  withTransaction(async (conn) => {
    const id = await service.create(data, conn);
    for (const item of data.items) {
      await conn.query(ITEM_SQL, itemValues(id, item));
    }
    return id;
  });

service.getItems = async (prescriptionId) => {
  const [rows] = await pool.query(
    `SELECT pi.*, m.medicine_name, m.medicine_type, m.unit_price
     FROM prescription_item pi JOIN medicine m ON m.medicine_id = pi.medicine_id
     WHERE pi.prescription_id = ? ORDER BY pi.prescription_item_id`,
    [prescriptionId]
  );
  return rows;
};

service.addItem = async (prescriptionId, item) => {
  const [result] = await pool.query(ITEM_SQL, itemValues(prescriptionId, item));
  return result.insertId;
};

service.countItems = async (prescriptionId) => {
  const [rows] = await pool.query('SELECT COUNT(*) AS n FROM prescription_item WHERE prescription_id = ?', [prescriptionId]);
  return rows[0].n;
};

service.removeItem = async (prescriptionId, itemId) => {
  const [result] = await pool.query(
    'DELETE FROM prescription_item WHERE prescription_item_id = ? AND prescription_id = ?',
    [itemId, prescriptionId]
  );
  return result.affectedRows > 0;
};

module.exports = service;
