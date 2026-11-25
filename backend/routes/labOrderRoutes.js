// Lab orders, ordered tests and results: /api/lab-orders
const router = require('express').Router();
const controller = require('../controllers/labOrderController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, DOCTOR, STAFF, ALL_ROLES } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(ALL_ROLES), controller.list);
router.get('/:id', authorize(ALL_ROLES), controller.getOne);
router.post('/', authorize(ADMIN, DOCTOR), validate(schemas.labOrder), controller.create);
router.put('/:id', authorize(ADMIN, DOCTOR, STAFF), validate(schemas.labOrderUpdate), controller.update);
router.delete('/:id', authorize(ADMIN), controller.remove);

router.post('/:id/items', authorize(ADMIN, DOCTOR), validate(schemas.labOrderItem), controller.addItem);
router.put('/:id/items/:itemId', authorize(ADMIN, DOCTOR, STAFF), validate(schemas.labResult), controller.updateResult);
router.delete('/:id/items/:itemId', authorize(ADMIN, DOCTOR), controller.removeItem);

module.exports = router;
