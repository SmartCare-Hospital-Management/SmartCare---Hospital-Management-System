// SQL for the lab_test table (catalogue of available tests)
const { createCrudService } = require('./crudService');

module.exports = createCrudService({
  table: 'lab_test',
  idColumn: 'lab_test_id',
  columns: ['test_name', 'description', 'test_price', 'preparation_notes', 'status'],
  searchColumns: ['test_name', 'description'],
  filterColumns: ['status'],
  orderBy: 'test_name',
});
