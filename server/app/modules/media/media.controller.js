const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { MediaService } = require('./media.service');

const MediaController = {
  getAll: asyncHandler(async (_req, res) => {
    const media = await MediaService.getAllMedia();
    sendResponse(res, { message: 'Media library fetched', data: media });
  }),

  upload: asyncHandler(async (req, res) => {
    const newMedia = await MediaService.registerUploadedMedia(req.file);
    sendResponse(res, {
      statusCode: 201,
      message: 'Media uploaded successfully',
      data: newMedia,
    });
  }),

  remove: asyncHandler(async (req, res) => {
    const result = await MediaService.deleteMedia(req.params.id);
    sendResponse(res, { message: 'Media removed', data: result });
  }),
};

module.exports = { MediaController };
