const os = require('os');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const AppError = require('../../error/AppError');
const { MediaController } = require('./media.controller');

const tempDir = path.join(os.tmpdir(), 'star-engineering-media');
fs.mkdirSync(tempDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, tempDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || file.mimetype.startsWith('image/')) {
      return cb(null, true);
    }
    return cb(new AppError(400, 'Invalid file type. Only image files are allowed.'));
  },
});

const router = Router();

router.get('/', MediaController.getAll);
router.post('/upload', authMiddleware(['administrator']), upload.single('file'), MediaController.upload);
router.delete('/:id', authMiddleware(['administrator']), MediaController.remove);

module.exports = { MediaRoutes: router };
