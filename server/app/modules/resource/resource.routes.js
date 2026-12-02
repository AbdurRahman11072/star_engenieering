const multer = require('multer');
const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const { ResourceService } = require('./resource.service');
const { ResourceController } = require('./resource.controller');

const resourceStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, ResourceService.RESOURCES_DIR),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const resourceUpload = multer({
  storage: resourceStorage,
  limits: { fileSize: 50 * 1024 * 1024 },
});

const router = Router();

router.get('/', ResourceController.getAll);
router.post('/', authMiddleware(['administrator']), resourceUpload.single('file'), ResourceController.create);
router.get('/:id/view', ResourceController.viewInline);
router.get('/:id/download', ResourceController.download);
router.delete('/:id', authMiddleware(['administrator']), ResourceController.remove);

module.exports = { ResourceRoutes: router };
