// SQL for the staff table
const { createCrudService } = require('./crudService');

module.exports = createCrudService({
  table: 'staff',
  idColumn: 'staff_id',
  columns: ['department_id', 'staff_name', 'designation', 'phone', 'email', 'hire_date', 'employment_status'],
  source: `(SELECT s.*, d.department_name
            FROM staff s JOIN department d ON d.department_id = s.department_id) AS t`,
  searchColumns: ['staff_name', 'designation', 'phone', 'email'],
  filterColumns: ['department_id', 'employment_status'],
  orderBy: 'staff_name',
});
