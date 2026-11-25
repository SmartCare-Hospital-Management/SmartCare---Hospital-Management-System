// SQL for the medicine table
const { createCrudService } = require('./crudService');

module.exports = createCrudService({
  table: 'medicine',
  idColumn: 'medicine_id',
  columns: ['medicine_name', 'manufacturer', 'medicine_type', 'unit_price', 'description'],
  searchColumns: ['medicine_name', 'manufacturer'],
  filterColumns: ['medicine_type'],
  orderBy: 'medicine_name',
});
