// SQL for the patient table (age is calculated by the MySQL function fn_patient_age)
const { createCrudService } = require('./crudService');

module.exports = createCrudService({
  table: 'patient',
  idColumn: 'patient_id',
  columns: ['patient_name', 'date_of_birth', 'gender', 'phone', 'email', 'address', 'registration_date'],
  source: '(SELECT p.*, fn_patient_age(p.date_of_birth) AS age FROM patient p) AS t',
  searchColumns: ['patient_name', 'phone', 'email'],
  filterColumns: ['gender', 'patient_id'],
  orderBy: 'patient_id DESC',
});
