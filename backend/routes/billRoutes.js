// Bills and bill items: /api/bills
const router = require('express').Router();
const controller = require('../controllers/billController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, RECEPTIONIST, PATIENT } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(ADMIN, RECEPTIONIST, PATIENT), controller.list);
router.get('/:id', authorize(ADMIN, RECEPTIONIST, PATIENT), controller.getOne);
router.post('/', authorize(ADMIN, RECEPTIONIST), validate(schemas.bill), controller.create);
router.put('/:id', authorize(ADMIN, RECEPTIONIST), validate(schemas.billUpdate), controller.update);
router.delete('/:id', authorize(ADMIN), controller.remove);

router.post('/:id/items', authorize(ADMIN, RECEPTIONIST), validate(schemas.billItem), controller.addItem);
router.delete('/:id/items/:itemId', authorize(ADMIN, RECEPTIONIST), controller.removeItem);

module.exports = router;
