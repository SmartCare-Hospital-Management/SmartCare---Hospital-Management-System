const userService = require('../services/userService');
const { createCrudController } = require('./crudController');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

const base = createCrudController(userService, { entityName: 'User account' });

// An administrator must not delete or deactivate their own account
const remove = asyncHandler(async (req, res, next) => {
  if (Number(req.params.id) === Number(req.user.user_id)) {
    throw new HttpError(400, 'You cannot delete your own account');
  }
  return base.remove(req, res, next);
});

const update = asyncHandler(async (req, res, next) => {
  if (Number(req.params.id) === Number(req.user.user_id) && req.body.account_status === 'Inactive') {
    throw new HttpError(400, 'You cannot deactivate your own account');
  }
  return base.update(req, res, next);
});

module.exports = { ...base, remove, update };
