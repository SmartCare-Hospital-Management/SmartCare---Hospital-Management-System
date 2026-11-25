const paymentService = require('../services/paymentService');
const { createCrudController } = require('./crudController');
const asyncHandler = require('../utils/asyncHandler');

const base = createCrudController(paymentService, { entityName: 'Payment', scoped: true });

// POST /api/payments -> stored procedure sp_record_payment (transaction)
const create = asyncHandler(async (req, res) => {
  const id = await paymentService.record(req.body);
  res.status(201).json({ message: 'Payment recorded successfully', data: await paymentService.getById(id) });
});

module.exports = { list: base.list, getOne: base.getOne, create };
