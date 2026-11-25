// Departments: /api/departments
const router = require('express').Router();
const controller = require('../controllers/departmentController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, HOSPITAL_TEAM } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(HOSPITAL_TEAM), controller.list);
router.get('/:id', authorize(HOSPITAL_TEAM), controller.getOne);
router.post('/', authorize(ADMIN), validate(schemas.department), controller.create);
router.put('/:id', authorize(ADMIN), validate(schemas.department), controller.update);
router.delete('/:id', authorize(ADMIN), controller.remove);

module.exports = router;
