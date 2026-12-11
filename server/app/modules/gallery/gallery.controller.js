const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { GalleryService } = require('./gallery.service');

const getGallery = asyncHandler(async (_req, res) => {
  const data = await GalleryService.getGalleryItems();
  sendResponse(res, { data });
});

const createGalleryItem = asyncHandler(async (req, res) => {
  const data = await GalleryService.createGalleryItem(req.body);
  sendResponse(res, { statusCode: 201, message: 'Gallery photo added', data });
});

const updateGalleryItem = asyncHandler(async (req, res) => {
  const data = await GalleryService.updateGalleryItem(req.params.id, req.body);
  sendResponse(res, { message: 'Gallery photo updated', data });
});

const deleteGalleryItem = asyncHandler(async (req, res) => {
  const data = await GalleryService.deleteGalleryItem(req.params.id);
  sendResponse(res, { message: 'Gallery photo removed', data });
});

const GalleryController = { getGallery, createGalleryItem, updateGalleryItem, deleteGalleryItem };

module.exports = { GalleryController };
