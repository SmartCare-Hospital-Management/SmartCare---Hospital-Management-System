// Appointments: /api/appointments (patients only see their own)
const router = require('express').Router();
const controller = require('../controllers/appointmentController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, RECEPTIONIST, DOCTOR, ALL_ROLES } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(ALL_ROLES), controller.list);
router.get('/:id', authorize(ALL_ROLES), controller.getOne);
router.post('/', authorize(ADMIN, RECEPTIONIST), validate(schemas.appointment), controller.create);
router.put('/:id', authorize(ADMIN, RECEPTIONIST, DOCTOR), validate(schemas.appointment), controller.update);
router.delete('/:id', authorize(ADMIN, RECEPTIONIST), controller.remove);

module.exports = router;
