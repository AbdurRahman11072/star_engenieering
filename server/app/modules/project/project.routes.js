const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const { ProjectController } = require('./project.controller');

const router = Router();

router.get('/', ProjectController.getProjects);
router.post('/', authMiddleware(['administrator']), ProjectController.createProject);
router.put('/:id', authMiddleware(['administrator']), ProjectController.updateProject);
router.patch('/:id', authMiddleware(['administrator']), ProjectController.updateProject);
router.delete('/:id', authMiddleware(['administrator']), ProjectController.deleteProject);

module.exports = { ProjectRoutes: router };
