const { Router } = require('express');
const authMiddleware = require('../../middleware/authMiddleware');
const { GalleryController } = require('./gallery.controller');

const router = Router();

router.get('/', GalleryController.getGallery);
router.post('/', authMiddleware(['administrator']), GalleryController.createGalleryItem);
router.put('/:id', authMiddleware(['administrator']), GalleryController.updateGalleryItem);
router.patch('/:id', authMiddleware(['administrator']), GalleryController.updateGalleryItem);
router.delete('/:id', authMiddleware(['administrator']), GalleryController.deleteGalleryItem);

module.exports = { GalleryRoutes: router };
