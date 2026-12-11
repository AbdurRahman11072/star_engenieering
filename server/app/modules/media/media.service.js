const { prisma } = require('../../../lib/prisma');
const AppError = require('../../error/AppError');
const { uploadToCloudinary, deleteFromCloudinary } = require('../../utils/cloudinary');

const MediaService = {
  /** Returns all Media Library assets stored in Neon PostgreSQL. */
  async getAllMedia() {
    return prisma.mediaAsset.findMany({
      orderBy: { uploadedAt: 'desc' },
    });
  },

  /** Uploads an image to Cloudinary and registers its metadata in PostgreSQL. */
  async registerUploadedMedia(file) {
    if (!file) {
      throw new AppError(400, 'No image file provided');
    }

    const uploaded = await uploadToCloudinary(file.path, {
      folder: 'star-engineering/media',
      resourceType: 'image',
    });

    return prisma.mediaAsset.create({
      data: {
        id: 'media_' + Date.now(),
        name: file.originalname,
        url: uploaded.url,
        publicId: uploaded.publicId,
        resourceType: uploaded.resourceType || 'image',
        size: uploaded.bytes || file.size || 0,
        folder: 'star-engineering/media',
      },
    });
  },

  /** Deletes a media record from PostgreSQL and removes it from Cloudinary if cloud-hosted. */
  async deleteMedia(id) {
    const existing = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, 'Media item not found');
    }
    await prisma.mediaAsset.delete({ where: { id } });
    if (existing.publicId || (existing.url && existing.url.includes('cloudinary.com'))) {
      await deleteFromCloudinary(existing.publicId || existing.url, existing.resourceType || 'image');
    }
    return { media: existing };
  },
};

module.exports = { MediaService };
