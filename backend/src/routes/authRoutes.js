const express = require('express');
const authController = require('../controllers/authController');
const {
  validateRegister,
  validateLogin,
  handleValidationErrors,
} = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimiter');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  authLimiter,
  validateRegister,
  handleValidationErrors,
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validateLogin,
  handleValidationErrors,
  authController.login
);

router.get('/me', authenticateToken, authController.getCurrentUser);

module.exports = router;
