const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const { inquiryLimiter } = require('../../middleware/rateLimiter');
const { InquiryController } = require('./inquiry.controller');

const router = Router();

router.get('/', authMiddleware(['administrator']), InquiryController.getAll);
router.post('/', inquiryLimiter, InquiryController.create);
router.patch('/:id', authMiddleware(['administrator']), InquiryController.updateStatus);
router.delete('/:id', authMiddleware(['administrator']), InquiryController.remove);

module.exports = { InquiryRoutes: router };
