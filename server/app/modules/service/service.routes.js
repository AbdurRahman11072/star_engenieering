const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const { ServiceController } = require('./service.controller');

const router = Router();

router.get('/', ServiceController.getAll);
router.post('/', authMiddleware(['administrator']), ServiceController.create);
router.delete('/:slug', authMiddleware(['administrator']), ServiceController.remove);

module.exports = { ServiceRoutes: router };
