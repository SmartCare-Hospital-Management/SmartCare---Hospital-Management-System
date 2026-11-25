// Medical records: /api/medical-records (patients only see their own)
const router = require('express').Router();
const controller = require('../controllers/medicalRecordController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, DOCTOR, ALL_ROLES } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(ALL_ROLES), controller.list);
router.get('/:id', authorize(ALL_ROLES), controller.getOne);
router.post('/', authorize(ADMIN, DOCTOR), validate(schemas.medicalRecord), controller.create);
router.put('/:id', authorize(ADMIN, DOCTOR), validate(schemas.medicalRecordUpdate), controller.update);
router.delete('/:id', authorize(ADMIN), controller.remove);

module.exports = router;
