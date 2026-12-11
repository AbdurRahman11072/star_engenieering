const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { SiteService } = require('./site.service');

const SiteController = {
  get: asyncHandler(async (_req, res) => {
    const siteSettings = await SiteService.getSiteSettings();
    sendResponse(res, { message: 'Site settings retrieved successfully', data: siteSettings });
  }),

  update: asyncHandler(async (req, res) => {
    const siteSettings = await SiteService.updateSiteSettings(req.body);
    sendResponse(res, {
      message: 'Site settings updated successfully',
      data: { siteSettings },
    });
  }),
};

module.exports = { SiteController };
