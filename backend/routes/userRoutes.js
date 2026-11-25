// User accounts: /api/users  (administrator only)
const router = require('express').Router();
const controller = require('../controllers/userController');
const schemas = require('../utils/validationSchemas');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ADMIN } = require('../config/roles');

router.use(authenticate, authorize(ADMIN));

router.get('/', controller.list);
router.get('/:id', controller.getOne);
router.post('/', validate(schemas.user), controller.create);
router.put('/:id', validate(schemas.user, { isUpdate: true }), controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
