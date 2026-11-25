// Doctors: /api/doctors
const router = require('express').Router();
const controller = require('../controllers/doctorController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, HOSPITAL_TEAM } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(HOSPITAL_TEAM), controller.list);
router.get('/:id', authorize(HOSPITAL_TEAM), controller.getOne);
router.post('/', authorize(ADMIN), validate(schemas.doctor), controller.create);
router.put('/:id', authorize(ADMIN), validate(schemas.doctor), controller.update);
router.delete('/:id', authorize(ADMIN), controller.remove);

module.exports = router;
