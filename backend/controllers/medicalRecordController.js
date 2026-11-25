const service = require('../services/medicalRecordService');
const { createCrudController } = require('./crudController');

module.exports = createCrudController(service, { entityName: 'Medical record', scoped: true });
