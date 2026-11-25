// Authentication: /api/auth
const router = require('express').Router();
const controller = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/login', controller.login);
router.get('/me', authenticate, controller.me);
router.put('/change-password', authenticate, controller.changePassword);

module.exports = router;
