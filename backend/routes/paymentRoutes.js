// Payments: /api/payments  (payments cannot be edited or deleted)
const router = require('express').Router();
const controller = require('../controllers/paymentController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, RECEPTIONIST, PATIENT } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(ADMIN, RECEPTIONIST, PATIENT), controller.list);
router.get('/:id', authorize(ADMIN, RECEPTIONIST, PATIENT), controller.getOne);
router.post('/', authorize(ADMIN, RECEPTIONIST), validate(schemas.payment), controller.create);

module.exports = router;
