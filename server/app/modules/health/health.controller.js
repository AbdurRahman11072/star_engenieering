const { readDb } = require('../../../lib/db');
const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');

const HealthController = {
  check: asyncHandler(async (_req, res) => {
    const db = readDb();
    sendResponse(res, {
      message: 'Service healthy',
      data: {
        status: 'ok',
        service: 'Star Engineering Corporation Hybrid Express + Next.js API',
        pagesCount: Object.keys(db.pages || {}).length,
        mediaCount: (db.media || []).length,
        inquiriesCount: (db.inquiries || []).length,
        resourcesCount: (db.resources || []).length,
        timestamp: new Date().toISOString(),
      },
    });
  }),
};

module.exports = { HealthController };
