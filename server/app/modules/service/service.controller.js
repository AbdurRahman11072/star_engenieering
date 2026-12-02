const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { ServiceService } = require('./service.service');

const ServiceController = {
  getAll: asyncHandler(async (_req, res) => {
    const data = ServiceService.getAllServices();
    sendResponse(res, { message: 'Services fetched', data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = ServiceService.createService(req.body);
    sendResponse(res, {
      statusCode: 201,
      message: `Service "${data.service.title}" published at ${data.service.route}`,
      data,
    });
  }),

  remove: asyncHandler(async (req, res) => {
    const data = ServiceService.deleteService(req.params.slug);
    sendResponse(res, { message: 'Service removed', data });
  }),
};

module.exports = { ServiceController };
