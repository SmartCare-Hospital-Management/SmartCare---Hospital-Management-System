// Admissions: /api/admissions
const router = require('express').Router();
const controller = require('../controllers/admissionController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, RECEPTIONIST, DOCTOR, STAFF, HOSPITAL_TEAM } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(HOSPITAL_TEAM), controller.list);
router.get('/:id', authorize(HOSPITAL_TEAM), controller.getOne);
router.post('/', authorize(ADMIN, RECEPTIONIST, STAFF), validate(schemas.admission), controller.create);
router.put('/:id', authorize(ADMIN, RECEPTIONIST, DOCTOR, STAFF), validate(schemas.admissionUpdate), controller.update);
router.post('/:id/discharge', authorize(ADMIN, RECEPTIONIST, DOCTOR, STAFF), validate(schemas.discharge), controller.discharge);
router.delete('/:id', authorize(ADMIN), controller.remove);

module.exports = router;
