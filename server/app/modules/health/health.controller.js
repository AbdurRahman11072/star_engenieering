const { prisma } = require('../../../lib/prisma');
const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');

const HealthController = {
  check: asyncHandler(async (_req, res) => {
    const [pagesCount, mediaCount, inquiriesCount, resourcesCount] = await Promise.all([
      prisma.cmsPage.count(),
      prisma.mediaAsset.count(),
      prisma.inquiry.count(),
      prisma.resourceDocument.count(),
    ]);

    sendResponse(res, {
      message: 'Service healthy',
      data: {
        status: 'ok',
        database: 'neon-postgresql',
        storage: 'cloudinary',
        service: 'Star Engineering Corporation Hybrid Express + Next.js API',
        pagesCount,
        mediaCount,
        inquiriesCount,
        resourcesCount,
        timestamp: new Date().toISOString(),
      },
    });
  }),
};

module.exports = { HealthController };
