const service = require('../services/patientService');
const { createCrudController } = require('./crudController');

module.exports = createCrudController(service, { entityName: 'Patient', scoped: true });
