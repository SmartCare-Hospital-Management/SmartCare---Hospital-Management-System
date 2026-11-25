// SQL for lab_order + lab_order_item.
// An order and its tests are saved in ONE transaction.
const { pool, withTransaction } = require('../config/db');
const { createCrudService } = require('./crudService');

const service = createCrudService({
  table: 'lab_order',
  idColumn: 'lab_order_id',
  columns: ['record_id', 'order_date', 'remarks'],
  updateColumns: ['order_status', 'remarks'],
  source: 'vw_lab_order_details',
  searchColumns: ['patient_name', 'doctor_name', 'remarks'],
  filterColumns: ['order_status', 'patient_id', 'record_id'],
  orderBy: 'order_date DESC, lab_order_id DESC',
});

service.createWithItems = (data) =>
  withTransaction(async (conn) => {
    const id = await service.create(data, conn);
    for (const item of data.items) {
      await conn.query('INSERT INTO lab_order_item (lab_order_id, lab_test_id) VALUES (?, ?)', [id, item.lab_test_id]);
    }
    return id;
  });

// Completing an order by hand needs a completion date
service.updateHeader = async (id, data) => {
  const completion = data.order_status === 'Completed' ? 'COALESCE(completion_date, CURDATE())' : 'completion_date';
  await pool.query(
    `UPDATE lab_order SET order_status = ?, remarks = ?, completion_date = ${completion} WHERE lab_order_id = ?`,
    [data.order_status, data.remarks || null, id]
  );
};

service.getItems = async (labOrderId) => {
  const [rows] = await pool.query(
    'SELECT * FROM vw_lab_results WHERE lab_order_id = ? ORDER BY lab_order_item_id',
    [labOrderId]
  );
  return rows;
};

service.addItem = async (labOrderId, item) => {
  const [result] = await pool.query(
    'INSERT INTO lab_order_item (lab_order_id, lab_test_id) VALUES (?, ?)',
    [labOrderId, item.lab_test_id]
  );
  return result.insertId;
};

// Enter / change a test result
service.updateResult = async (labOrderId, itemId, data) => {
  const [result] = await pool.query(
    `UPDATE lab_order_item
     SET item_status = ?, result_value = ?, result_notes = ?, result_date = ?
     WHERE lab_order_item_id = ? AND lab_order_id = ?`,
    [
      data.item_status,
      data.result_value ? String(data.result_value).trim() : null,
      data.result_notes ? String(data.result_notes).trim() : null,
      data.result_date || null,
      itemId,
      labOrderId,
    ]
  );
  return result.affectedRows > 0;
};

service.countItems = async (labOrderId) => {
  const [rows] = await pool.query('SELECT COUNT(*) AS n FROM lab_order_item WHERE lab_order_id = ?', [labOrderId]);
  return rows[0].n;
};

service.removeItem = async (labOrderId, itemId) => {
  const [result] = await pool.query(
    'DELETE FROM lab_order_item WHERE lab_order_item_id = ? AND lab_order_id = ?',
    [itemId, labOrderId]
  );
  return result.affectedRows > 0;
};

module.exports = service;
