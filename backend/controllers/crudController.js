// ---------------------------------------------------------------------
// Reusable controller: turns a crudService into Express handlers.
//   list    GET    /api/<module>
//   getOne  GET    /api/<module>/:id
//   create  POST   /api/<module>
//   update  PUT    /api/<module>/:id
//   remove  DELETE /api/<module>/:id
// Validation is done by the validate() middleware in the routes file.
// ---------------------------------------------------------------------
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { patientScope } = require('../middleware/auth');

function createCrudController(service, { entityName = 'Record', scoped = false } = {}) {
  // Patients only see their own rows when scoped = true
  const scopeFor = (req) => (scoped ? patientScope(req.user) : {});

  const list = asyncHandler(async (req, res) => {
    res.json(await service.list(req.query, scopeFor(req)));
  });

  const getOne = asyncHandler(async (req, res) => {
    const row = await service.getById(req.params.id, scopeFor(req));
    if (!row) throw new HttpError(404, `${entityName} not found`);
    res.json(row);
  });

  const create = asyncHandler(async (req, res) => {
    const id = await service.create(req.body);
    const row = await service.getById(id);
    res.status(201).json({ message: `${entityName} created successfully`, data: row });
  });

  const update = asyncHandler(async (req, res) => {
    const existing = await service.getById(req.params.id);
    if (!existing) throw new HttpError(404, `${entityName} not found`);
    await service.update(req.params.id, req.body);
    const row = await service.getById(req.params.id);
    res.json({ message: `${entityName} updated successfully`, data: row });
  });

  const remove = asyncHandler(async (req, res) => {
    const deleted = await service.remove(req.params.id);
    if (!deleted) throw new HttpError(404, `${entityName} not found`);
    res.json({ message: `${entityName} deleted successfully` });
  });

  return { list, getOne, create, update, remove };
}

module.exports = { createCrudController };
