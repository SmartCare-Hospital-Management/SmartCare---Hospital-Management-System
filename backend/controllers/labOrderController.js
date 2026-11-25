const labOrderService = require('../services/labOrderService');
const { createItemsController } = require('./itemsControllerFactory');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

const base = createItemsController(labOrderService, { entityName: 'Lab order', itemName: 'Lab test' });

// PUT /:id  -> change status / remarks
const update = asyncHandler(async (req, res) => {
  const order = await labOrderService.getById(req.params.id);
  if (!order) throw new HttpError(404, 'Lab order not found');
  await labOrderService.updateHeader(req.params.id, req.body);
  res.json({ message: 'Lab order updated successfully', data: await labOrderService.getById(req.params.id) });
});

// PUT /:id/items/:itemId  -> enter a test result
const updateResult = asyncHandler(async (req, res) => {
  const updated = await labOrderService.updateResult(req.params.id, req.params.itemId, req.body);
  if (!updated) throw new HttpError(404, 'Lab test not found in this order');
  res.json({
    message: 'Result saved successfully',
    data: await labOrderService.getById(req.params.id),
    items: await labOrderService.getItems(req.params.id),
  });
});

module.exports = { ...base, update, updateResult };
