// SQL for the admission table. Lists come from the view vw_admission_details.
// Room occupancy is handled by MySQL triggers; discharge uses the
// stored procedure sp_discharge_patient (a transaction).
const { pool } = require('../config/db');
const { createCrudService } = require('./crudService');

const service = createCrudService({
  table: 'admission',
  idColumn: 'admission_id',
  columns: ['patient_id', 'room_id', 'doctor_id', 'admitted_by_staff_id', 'admission_date', 'admission_reason'],
  updateColumns: ['doctor_id', 'admission_reason'], // patient/room cannot change; status changes via discharge
  source: 'vw_admission_details',
  searchColumns: ['patient_name', 'room_number', 'doctor_name', 'admission_reason'],
  filterColumns: ['admission_status', 'room_id', 'patient_id'],
  orderBy: 'admission_date DESC, admission_id DESC',
});

service.discharge = async (admissionId, dischargeDate) => {
  await pool.query('CALL sp_discharge_patient(?, ?)', [admissionId, dischargeDate]);
};

module.exports = service;
