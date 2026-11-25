const service = require('../services/labTestService');
const { createCrudController } = require('./crudController');

module.exports = createCrudController(service, { entityName: 'Lab test', scoped: false });
