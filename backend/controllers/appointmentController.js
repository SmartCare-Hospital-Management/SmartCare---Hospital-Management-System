const service = require('../services/appointmentService');
const { createCrudController } = require('./crudController');

module.exports = createCrudController(service, { entityName: 'Appointment', scoped: true });
