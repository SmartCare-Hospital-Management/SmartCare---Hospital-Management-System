// SQL for the medical_record table. Lists come from vw_medical_record_details.
const { createCrudService } = require('./crudService');

module.exports = createCrudService({
  table: 'medical_record',
  idColumn: 'record_id',
  columns: ['appointment_id', 'diagnosis', 'symptoms', 'treatment_notes', 'record_date', 'follow_up_notes'],
  updateColumns: ['diagnosis', 'symptoms', 'treatment_notes', 'record_date', 'follow_up_notes'],
  source: 'vw_medical_record_details',
  searchColumns: ['patient_name', 'doctor_name', 'diagnosis'],
  filterColumns: ['patient_id', 'doctor_id', 'appointment_id'],
  orderBy: 'record_date DESC, record_id DESC',
});
