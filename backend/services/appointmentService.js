// SQL for the appointment table. Lists come from the view vw_appointment_details.
// Double booking, past dates and doctor availability are checked by MySQL triggers.
const { createCrudService } = require('./crudService');

module.exports = createCrudService({
  table: 'appointment',
  idColumn: 'appointment_id',
  columns: ['patient_id', 'doctor_id', 'appointment_date', 'appointment_time', 'status', 'reason'],
  source: 'vw_appointment_details',
  searchColumns: ['patient_name', 'doctor_name', 'reason'],
  filterColumns: ['status', 'doctor_id', 'patient_id', 'appointment_date'],
  orderBy: 'appointment_date DESC, appointment_time DESC',
});
