const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const { PageController } = require('./page.controller');

const router = Router();

router.get('/', PageController.getAll);
router.post('/:slug/reset', authMiddleware(['administrator']), PageController.reset);
router.put('/:slug/sections/:sectionId', authMiddleware(['administrator']), PageController.updateSection);
router.get('/:slug', PageController.getBySlug);
router.put('/:slug', authMiddleware(['administrator']), PageController.update);

module.exports = { PageRoutes: router };
