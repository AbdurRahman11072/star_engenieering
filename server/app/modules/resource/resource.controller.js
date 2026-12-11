const path = require('path');
const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const AppError = require('../../error/AppError');
const { ResourceService } = require('./resource.service');

function resolveInlineContentType(doc, fallbackType = 'application/octet-stream') {
  if ((doc.fileExt || '').toUpperCase() === 'PDF' || doc.mimeType === 'application/pdf') {
    return 'application/pdf';
  }
  return doc.mimeType || fallbackType;
}

const ResourceController = {
  getAll: asyncHandler(async (_req, res) => {
    const data = await ResourceService.getAllResources();
    sendResponse(res, { message: 'Resources fetched', data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = await ResourceService.createResource(req.body, req.file);
    sendResponse(res, {
      statusCode: 201,
      message: `Uploaded "${data.item.title}" to Resources`,
      data,
    });
  }),

  viewInline: asyncHandler(async (req, res) => {
    const { doc, fullPath } = await ResourceService.resolveResourceFile(req.params.id);
    const safeName = (doc.originalName || 'document.pdf').replace(/["\r\n]/g, '');

    if (fullPath) {
      const ext = path.extname(fullPath).toLowerCase();
      if (ext === '.pdf' || resolveInlineContentType(doc) === 'application/pdf') {
        res.setHeader('Content-Type', 'application/pdf');
      } else if (doc.mimeType) {
        res.setHeader('Content-Type', doc.mimeType);
      }
      res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
      return res.sendFile(fullPath);
    }

    // Stream remote Cloudinary/external file inline with explicit Content-Type so PDFs open in new tab
    const upstream = await fetch(doc.fileUrl);
    if (!upstream.ok) {
      throw new AppError(502, `Unable to retrieve document from storage (${upstream.status})`);
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader(
      'Content-Type',
      resolveInlineContentType(doc, upstream.headers.get('content-type') || 'application/octet-stream')
    );
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
    res.setHeader('Content-Length', String(buf.length));
    return res.send(buf);
  }),

  download: asyncHandler(async (req, res) => {
    const { doc, fullPath } = await ResourceService.resolveResourceFile(req.params.id);
    const safeName = (doc.originalName || 'document.pdf').replace(/["\r\n]/g, '');

    if (fullPath) {
      return res.download(fullPath, doc.originalName || path.basename(fullPath));
    }

    const upstream = await fetch(doc.fileUrl);
    if (!upstream.ok) {
      return res.redirect(doc.fileUrl);
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader(
      'Content-Type',
      resolveInlineContentType(doc, upstream.headers.get('content-type') || 'application/octet-stream')
    );
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.setHeader('Content-Length', String(buf.length));
    return res.send(buf);
  }),

  remove: asyncHandler(async (req, res) => {
    const data = await ResourceService.deleteResource(req.params.id);
    sendResponse(res, { message: 'Resource deleted', data });
  }),
};

module.exports = { ResourceController };
