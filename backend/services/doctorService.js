// SQL for the doctor table
const { createCrudService } = require('./crudService');

module.exports = createCrudService({
  table: 'doctor',
  idColumn: 'doctor_id',
  columns: ['department_id', 'doctor_name', 'specialization', 'phone', 'email', 'availability_status'],
  source: `(SELECT doc.*, d.department_name
            FROM doctor doc JOIN department d ON d.department_id = doc.department_id) AS t`,
  searchColumns: ['doctor_name', 'specialization', 'phone', 'email'],
  filterColumns: ['department_id', 'availability_status'],
  orderBy: 'doctor_name',
});
