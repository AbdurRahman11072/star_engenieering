const fs = require('fs');
const path = require('path');
const { prisma } = require('../../../lib/prisma');
const { envConfig } = require('../../config/envConfig');
const AppError = require('../../error/AppError');
const { ServiceService } = require('../service/service.service');
const { uploadToCloudinary, deleteFromCloudinary } = require('../../utils/cloudinary');

const ResourceService = {
  /** Lists all published engineering resource documents from Neon PostgreSQL. */
  async getAllResources() {
    const items = await prisma.resourceDocument.findMany({
      orderBy: { uploadedAt: 'desc' },
    });
    return { items };
  },

  /** Uploads a document to Cloudinary (or accepts external URL) and persists metadata in PostgreSQL. */
  async createResource(body, file) {
    const { title, category, badge, version, description, externalUrl } = body || {};

    if (!file && !externalUrl) {
      throw new AppError(400, 'Please select a document file to upload');
    }
    if (!title || !String(title).trim()) {
      throw new AppError(400, 'Document title is required');
    }

    const catBadges = {
      corporate: 'Corporate Profile',
      civil: 'Civil & Structural',
      hvac: 'HVAC & Cleanrooms',
      panels: 'Panels & Glazing',
    };
    const cleanCat = ['corporate', 'civil', 'hvac', 'panels'].includes(category) ? category : 'corporate';

    let fileUrl = externalUrl ? String(externalUrl).trim() : '';
    let publicId = null;
    let resourceType = 'raw';
    let originalName = 'document.pdf';
    let fileExt = 'DOC';
    let mimeType = 'application/octet-stream';
    let fileSize = 0;

    if (file) {
      originalName = file.originalname;
      const ext = path.extname(file.originalname).replace('.', '').toUpperCase();
      fileExt = ext || 'FILE';
      mimeType = file.mimetype || (fileExt === 'PDF' ? 'application/pdf' : 'application/octet-stream');
      fileSize = file.size || 0;

      // Upload all customer documents as `raw` on Cloudinary so PDFs/CAD/Office files
      // are never blocked by Cloudinary's free-tier PDF delivery restriction; `/view` sets inline headers.
      const uploaded = await uploadToCloudinary(file.path, {
        folder: 'star-engineering/resources',
        resourceType: 'raw',
      });
      fileUrl = uploaded.url;
      publicId = uploaded.publicId;
      resourceType = uploaded.resourceType || 'raw';
      fileSize = uploaded.bytes || fileSize;
    } else {
      const ext = path.extname(fileUrl.split('?')[0]).replace('.', '').toUpperCase();
      fileExt = ext || 'PDF';
      if (fileExt === 'PDF') mimeType = 'application/pdf';
      originalName =
        path.basename(fileUrl.split('?')[0]) ||
        `${ServiceService.slugifyService(title)}.${fileExt.toLowerCase()}`;
    }

    const newDoc = await prisma.resourceDocument.create({
      data: {
        id: 'res_' + Date.now(),
        title: String(title).trim(),
        category: cleanCat,
        badge: (badge && String(badge).trim()) || catBadges[cleanCat] || 'Technical Document',
        version: (version && String(version).trim()) || 'Latest Release',
        description: description ? String(description).trim() : '',
        fileUrl,
        publicId,
        resourceType,
        originalName,
        fileExt,
        mimeType,
        fileSize,
      },
    });

    await prisma.cmsPage
      .update({
        where: { slug: 'resources' },
        data: { updatedAt: new Date() },
      })
      .catch(() => {});

    const items = await prisma.resourceDocument.findMany({ orderBy: { uploadedAt: 'desc' } });
    return { item: newDoc, items };
  },

  /** Finds a resource document and resolves local disk path if statically seeded. */
  async resolveResourceFile(id) {
    const doc = await prisma.resourceDocument.findUnique({ where: { id } });
    if (!doc) {
      throw new AppError(404, 'Resource document not found');
    }
    if (doc.fileUrl && doc.fileUrl.startsWith('/uploads/')) {
      const rel = doc.fileUrl.replace(/^\/uploads[/\\]/, '');
      const fullPath = path.join(envConfig.UPLOADS_DIR, rel);
      if (fs.existsSync(fullPath)) {
        return { doc, fullPath };
      }
    }
    return { doc, fullPath: null };
  },

  /** Deletes a resource row from PostgreSQL and removes Cloudinary object if hosted there. */
  async deleteResource(id) {
    const target = await prisma.resourceDocument.findUnique({ where: { id } });
    if (!target) {
      throw new AppError(404, 'Resource not found');
    }
    await prisma.resourceDocument.delete({ where: { id } });

    if (target.publicId || (target.fileUrl && target.fileUrl.includes('cloudinary.com'))) {
      await deleteFromCloudinary(target.publicId || target.fileUrl, target.resourceType || 'raw');
    }

    const items = await prisma.resourceDocument.findMany({ orderBy: { uploadedAt: 'desc' } });
    return { items };
  },
};

module.exports = { ResourceService };
