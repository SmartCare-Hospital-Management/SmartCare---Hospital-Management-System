const admissionService = require('../services/admissionService');
const { createCrudController } = require('./crudController');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

const base = createCrudController(admissionService, { entityName: 'Admission' });

// POST /api/admissions/:id/discharge  { discharge_date }
const discharge = asyncHandler(async (req, res) => {
  const admission = await admissionService.getById(req.params.id);
  if (!admission) throw new HttpError(404, 'Admission not found');
  await admissionService.discharge(req.params.id, req.body.discharge_date);
  res.json({ message: 'Patient discharged successfully', data: await admissionService.getById(req.params.id) });
});

module.exports = { ...base, discharge };
