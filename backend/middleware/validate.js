// Runs a validator from utils/validationSchemas.js before the controller.
// Usage: router.post('/', validate(schemas.patient), controller.create)
const HttpError = require('../utils/httpError');

module.exports = (validator, options) => (req, res, next) => {
  const errors = validator(req.body || {}, options);
  if (errors.length > 0) {
    return next(new HttpError(400, errors[0], errors));
  }
  return next();
};
