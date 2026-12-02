const path = require('path');
const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { ResourceService } = require('./resource.service');

const ResourceController = {
  getAll: asyncHandler(async (_req, res) => {
    const data = ResourceService.getAllResources();
    sendResponse(res, { message: 'Resources fetched', data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = ResourceService.createResource(req.body, req.file);
    sendResponse(res, {
      statusCode: 201,
      message: `Uploaded "${data.item.title}" to Resources`,
      data,
    });
  }),

  viewInline: asyncHandler(async (req, res) => {
    const { doc, fullPath } = ResourceService.resolveResourceFile(req.params.id);
    if (fullPath) {
      const safeName = (doc.originalName || path.basename(fullPath)).replace(/["\r\n]/g, '');
      const ext = path.extname(fullPath).toLowerCase();
      if (
        ext === '.pdf' ||
        (doc.fileExt || '').toUpperCase() === 'PDF' ||
        doc.mimeType === 'application/pdf'
      ) {
        res.setHeader('Content-Type', 'application/pdf');
      } else if (doc.mimeType) {
        res.setHeader('Content-Type', doc.mimeType);
      }
      res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
      return res.sendFile(fullPath);
    }
    return res.redirect(doc.fileUrl);
  }),

  download: asyncHandler(async (req, res) => {
    const { doc, fullPath } = ResourceService.resolveResourceFile(req.params.id);
    if (fullPath) {
      return res.download(fullPath, doc.originalName || path.basename(fullPath));
    }
    return res.redirect(doc.fileUrl);
  }),

  remove: asyncHandler(async (req, res) => {
    const data = ResourceService.deleteResource(req.params.id);
    sendResponse(res, { message: 'Resource deleted', data });
  }),
};

module.exports = { ResourceController };
