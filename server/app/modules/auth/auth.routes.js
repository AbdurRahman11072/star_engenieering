const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const { authLimiter } = require('../../middleware/rateLimiter');
const { AuthController } = require('./auth.controller');

const router = Router();

router.post('/login', authLimiter, AuthController.login);
router.post('/logout', AuthController.logout);
router.get('/me', authMiddleware(['administrator']), AuthController.me);

module.exports = { AuthRoutes: router };
