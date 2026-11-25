// SQL for the payment table.
// New payments go through the stored procedure sp_record_payment, which
// locks the bill (transaction) and blocks over-payment.
const { pool } = require('../config/db');
const { createCrudService } = require('./crudService');

const service = createCrudService({
  table: 'payment',
  idColumn: 'payment_id',
  columns: [], // payments are created only through the stored procedure below
  source: 'vw_payment_details',
  searchColumns: ['patient_name', 'transaction_reference'],
  filterColumns: ['payment_method', 'bill_id', 'patient_id', 'payment_status'],
  orderBy: 'payment_date DESC, payment_id DESC',
});

service.record = async (data) => {
  const [resultSets] = await pool.query('CALL sp_record_payment(?, ?, ?, ?)', [
    data.bill_id,
    data.amount,
    data.payment_method,
    data.transaction_reference || null,
  ]);
  return resultSets[0][0].payment_id;
};

module.exports = service;
