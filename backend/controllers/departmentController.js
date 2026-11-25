const service = require('../services/departmentService');
const { createCrudController } = require('./crudController');

module.exports = createCrudController(service, { entityName: 'Department', scoped: false });
