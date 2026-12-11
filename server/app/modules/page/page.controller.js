const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { PageService } = require('./page.service');

const PageController = {
  getAll: asyncHandler(async (_req, res) => {
    const pages = await PageService.getAllPages();
    sendResponse(res, { message: 'Pages fetched successfully', data: pages });
  }),

  getBySlug: asyncHandler(async (req, res) => {
    const page = await PageService.getPageBySlug(req.params.slug);
    sendResponse(res, { message: 'Page fetched successfully', data: page });
  }),

  update: asyncHandler(async (req, res) => {
    const result = await PageService.updatePage(req.params.slug, req.body);
    sendResponse(res, {
      message: `Page '${req.params.slug}' updated successfully`,
      data: result,
    });
  }),

  updateSection: asyncHandler(async (req, res) => {
    const result = await PageService.updateSection(req.params.slug, req.params.sectionId, req.body);
    sendResponse(res, { message: 'Section updated successfully', data: result });
  }),

  reset: asyncHandler(async (req, res) => {
    const result = await PageService.resetPage(req.params.slug);
    sendResponse(res, {
      message: `Page '${req.params.slug}' reset to factory defaults`,
      data: result,
    });
  }),
};

module.exports = { PageController };
