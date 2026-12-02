const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { Router } = require('express');
const { envConfig } = require('../../config/envConfig');
const authMiddleware = require('../../middleware/authMiddleware');
const { MediaController } = require('./media.controller');

const uploadDir2026 = path.join(envConfig.UPLOADS_DIR, '2026', '11');
fs.mkdirSync(uploadDir2026, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir2026),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({ storage });
const router = Router();

router.get('/', MediaController.getAll);
router.post('/upload', authMiddleware(['administrator']), upload.single('file'), MediaController.upload);
router.delete('/:id', authMiddleware(['administrator']), MediaController.remove);

module.exports = { MediaRoutes: router };
