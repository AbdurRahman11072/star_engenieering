const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const { SiteController } = require('./site.controller');

const router = Router();

router.get('/', SiteController.get);
router.put('/', authMiddleware(['administrator']), SiteController.update);

module.exports = { SiteRoutes: router };
