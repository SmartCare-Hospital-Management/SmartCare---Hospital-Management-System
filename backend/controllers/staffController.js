const service = require('../services/staffService');
const { createCrudController } = require('./crudController');

module.exports = createCrudController(service, { entityName: 'Staff member', scoped: false });
