const billService = require('../services/billService');
const { createItemsController } = require('./itemsControllerFactory');

module.exports = createItemsController(billService, {
  entityName: 'Bill',
  itemName: 'Bill item',
  extraDetails: async (billId) => ({ payments: await billService.getPayments(billId) }),
});
