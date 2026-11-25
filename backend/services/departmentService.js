// SQL for the department table
const { createCrudService } = require('./crudService');

module.exports = createCrudService({
  table: 'department',
  idColumn: 'department_id',
  columns: ['department_name', 'location', 'description', 'contact_phone', 'status'],
  source: `(SELECT d.*,
                   (SELECT COUNT(*) FROM doctor doc WHERE doc.department_id = d.department_id) AS doctor_count,
                   (SELECT COUNT(*) FROM staff s WHERE s.department_id = d.department_id)     AS staff_count
            FROM department d) AS t`,
  searchColumns: ['department_name', 'location'],
  filterColumns: ['status'],
  orderBy: 'department_name',
});
