// Prescriptions and their medicines: /api/prescriptions
const router = require('express').Router();
const controller = require('../controllers/prescriptionController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, DOCTOR, ALL_ROLES } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(ALL_ROLES), controller.list);
router.get('/:id', authorize(ALL_ROLES), controller.getOne);
router.post('/', authorize(ADMIN, DOCTOR), validate(schemas.prescription), controller.create);
router.put('/:id', authorize(ADMIN, DOCTOR), validate(schemas.prescriptionUpdate), controller.update);
router.delete('/:id', authorize(ADMIN, DOCTOR), controller.remove);

router.post('/:id/items', authorize(ADMIN, DOCTOR), validate(schemas.prescriptionItem), controller.addItem);
router.delete('/:id/items/:itemId', authorize(ADMIN, DOCTOR), controller.removeItem);

module.exports = router;
