const prescriptionService = require('../services/prescriptionService');
const { createItemsController } = require('./itemsControllerFactory');

module.exports = createItemsController(prescriptionService, { entityName: 'Prescription', itemName: 'Medicine' });
