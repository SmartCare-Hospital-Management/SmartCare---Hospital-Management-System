// SQL for bill + bill_item.
// Totals are calculated by MySQL triggers (never trusted from the client).
// A bill and its items are saved in ONE transaction.
const { pool, withTransaction } = require('../config/db');
const { createCrudService } = require('./crudService');

const service = createCrudService({
  table: 'bill',
  idColumn: 'bill_id',
  columns: ['appointment_id', 'bill_date'],
  updateColumns: ['bill_date', 'discount_amount'],
  source: 'vw_bill_summary',
  searchColumns: ['patient_name', 'doctor_name'],
  filterColumns: ['payment_status', 'patient_id', 'appointment_id'],
  orderBy: 'bill_date DESC, bill_id DESC',
});

const ITEM_SQL = 'INSERT INTO bill_item (bill_id, item_description, quantity, unit_price) VALUES (?, ?, ?, ?)';

service.createWithItems = (data) =>
  withTransaction(async (conn) => {
    // 1. bill header (total starts at 0)
    const id = await service.create(data, conn);
    // 2. items -> trigger recalculates total_amount after each one
    for (const item of data.items) {
      await conn.query(ITEM_SQL, [id, item.item_description.trim(), item.quantity, item.unit_price]);
    }
    // 3. discount last, so it can be checked against the real total
    if (Number(data.discount_amount) > 0) {
      await conn.query('UPDATE bill SET discount_amount = ? WHERE bill_id = ?', [data.discount_amount, id]);
    }
    return id;
  });

service.getItems = async (billId) => {
  const [rows] = await pool.query('SELECT * FROM bill_item WHERE bill_id = ? ORDER BY bill_item_id', [billId]);
  return rows;
};

service.getPayments = async (billId) => {
  const [rows] = await pool.query('SELECT * FROM payment WHERE bill_id = ? ORDER BY payment_date, payment_id', [billId]);
  return rows;
};

service.addItem = async (billId, item) => {
  const [result] = await pool.query(ITEM_SQL, [billId, item.item_description.trim(), item.quantity, item.unit_price]);
  return result.insertId;
};

service.countItems = async (billId) => {
  const [rows] = await pool.query('SELECT COUNT(*) AS n FROM bill_item WHERE bill_id = ?', [billId]);
  return rows[0].n;
};

service.removeItem = async (billId, itemId) => {
  const [result] = await pool.query('DELETE FROM bill_item WHERE bill_item_id = ? AND bill_id = ?', [itemId, billId]);
  return result.affectedRows > 0;
};

module.exports = service;
