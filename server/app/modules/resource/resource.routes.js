const os = require('os');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const { ResourceController } = require('./resource.controller');

const resourceTempDir = path.join(os.tmpdir(), 'star-engineering-resources');
fs.mkdirSync(resourceTempDir, { recursive: true });

const resourceStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, resourceTempDir),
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
