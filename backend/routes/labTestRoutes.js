// Lab test catalogue: /api/lab-tests
const router = require('express').Router();
const controller = require('../controllers/labTestController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN, STAFF, HOSPITAL_TEAM } = require('../config/roles');

router.use(authenticate);

router.get('/', authorize(HOSPITAL_TEAM), controller.list);
router.get('/:id', authorize(HOSPITAL_TEAM), controller.getOne);
router.post('/', authorize(ADMIN, STAFF), validate(schemas.labTest), controller.create);
router.put('/:id', authorize(ADMIN, STAFF), validate(schemas.labTest), controller.update);
router.delete('/:id', authorize(ADMIN), controller.remove);

module.exports = router;
