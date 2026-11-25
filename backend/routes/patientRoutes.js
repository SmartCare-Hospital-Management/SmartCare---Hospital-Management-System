// Patients: /api/patients (patients only see their own record)
const router = require('express').Router();
const controller = require('../controllers/patientController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, RECEPTIONIST, ALL_ROLES } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(ALL_ROLES), controller.list);
router.get('/:id', authorize(ALL_ROLES), controller.getOne);
router.post('/', authorize(ADMIN, RECEPTIONIST), validate(schemas.patient), controller.create);
router.put('/:id', authorize(ADMIN, RECEPTIONIST), validate(schemas.patient), controller.update);
router.delete('/:id', authorize(ADMIN), controller.remove);

module.exports = router;
