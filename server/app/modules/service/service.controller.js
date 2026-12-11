const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { ServiceService } = require('./service.service');

const ServiceController = {
  getAll: asyncHandler(async (_req, res) => {
    const data = await ServiceService.getAllServices();
    sendResponse(res, { message: 'Services fetched', data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = await ServiceService.createService(req.body);
    sendResponse(res, {
      statusCode: 201,
      message: `Service "${data.service.title}" published at ${data.service.route}`,
      data,
    });
  }),

  update: asyncHandler(async (req, res) => {
    const data = await ServiceService.updateService(req.params.slug, req.body);
    sendResponse(res, {
      message: `Service "${data.service.title}" updated`,
      data,
    });
  }),

  remove: asyncHandler(async (req, res) => {
    const data = await ServiceService.deleteService(req.params.slug);
    sendResponse(res, { message: 'Service removed', data });
  }),
};

module.exports = { ServiceController };
