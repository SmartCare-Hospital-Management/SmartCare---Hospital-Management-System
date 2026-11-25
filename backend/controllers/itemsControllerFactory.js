// ---------------------------------------------------------------------
// Shared controller for "document + line items" modules:
//   prescriptions (items = medicines)
//   lab orders    (items = lab tests)
//   bills         (items = charges)
// ---------------------------------------------------------------------
const { createCrudController } = require('./crudController');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { patientScope } = require('../middleware/auth');

function createItemsController(service, { entityName, itemName, extraDetails }) {
  const base = createCrudController(service, { entityName, scoped: true });

  // GET /:id -> header + items (+ extra, e.g. payments for bills)
  const getOne = asyncHandler(async (req, res) => {
    const row = await service.getById(req.params.id, patientScope(req.user));
    if (!row) throw new HttpError(404, `${entityName} not found`);
    row.items = await service.getItems(req.params.id);
    if (extraDetails) Object.assign(row, await extraDetails(req.params.id));
    res.json(row);
  });

  // POST / -> header + items in ONE transaction
  const create = asyncHandler(async (req, res) => {
    const id = await service.createWithItems(req.body);
    const row = await service.getById(id);
    row.items = await service.getItems(id);
    res.status(201).json({ message: `${entityName} created successfully`, data: row });
  });

  // POST /:id/items
  const addItem = asyncHandler(async (req, res) => {
    const parent = await service.getById(req.params.id);
    if (!parent) throw new HttpError(404, `${entityName} not found`);
    await service.addItem(req.params.id, req.body);
    res.status(201).json({ message: `${itemName} added successfully`, items: await service.getItems(req.params.id) });
  });

  // DELETE /:id/items/:itemId  (at least one item must remain: 1..* in the ERD)
  const removeItem = asyncHandler(async (req, res) => {
    const count = await service.countItems(req.params.id);
    if (count <= 1) {
      throw new HttpError(400, `A ${entityName.toLowerCase()} must have at least one ${itemName.toLowerCase()}`);
    }
    const removed = await service.removeItem(req.params.id, req.params.itemId);
    if (!removed) throw new HttpError(404, `${itemName} not found`);
    res.json({ message: `${itemName} removed successfully`, items: await service.getItems(req.params.id) });
  });

  return { ...base, getOne, create, addItem, removeItem };
}

module.exports = { createItemsController };
