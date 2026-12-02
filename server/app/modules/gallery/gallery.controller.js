const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { GalleryService } = require('./gallery.service');

const getGallery = asyncHandler(async (req, res) => {
  const data = GalleryService.getGalleryItems();
  sendResponse(res, { data });
});

const createGalleryItem = asyncHandler(async (req, res) => {
  const data = GalleryService.createGalleryItem(req.body);
  sendResponse(res, { statusCode: 201, message: 'Gallery photo added', data });
});

const deleteGalleryItem = asyncHandler(async (req, res) => {
  const data = GalleryService.deleteGalleryItem(req.params.id);
  sendResponse(res, { message: 'Gallery photo removed', data });
});

const GalleryController = { getGallery, createGalleryItem, deleteGalleryItem };

module.exports = { GalleryController };
