const service = require('../services/medicineService');
const { createCrudController } = require('./crudController');

module.exports = createCrudController(service, { entityName: 'Medicine', scoped: false });
