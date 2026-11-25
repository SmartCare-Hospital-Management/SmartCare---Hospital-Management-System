const service = require('../services/doctorService');
const { createCrudController } = require('./crudController');

module.exports = createCrudController(service, { entityName: 'Doctor', scoped: false });
