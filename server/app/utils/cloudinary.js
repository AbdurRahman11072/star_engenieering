const fs = require('fs');
const { v2: cloudinary } = require('cloudinary');
const AppError = require('../error/AppError');
const { envConfig } = require('../config/envConfig');

function ensureCloudinaryConfigured() {
  if (!envConfig.CLOUDINARY_CLOUD_NAME || !envConfig.CLOUDINARY_API_KEY || !envConfig.CLOUDINARY_API_SECRET) {
    throw new AppError(
      500,
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.'
    );
  }
  cloudinary.config({
    cloud_name: envConfig.CLOUDINARY_CLOUD_NAME,
    api_key: envConfig.CLOUDINARY_API_KEY,
    api_secret: envConfig.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

function cleanupTempFile(localFilePath) {
  try {
    if (localFilePath && fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
  } catch {
    // non-blocking temp file cleanup
  }
}

/**
 * Uploads an image or raw document (PDF, DOCX, XLSX, CAD, ZIP, etc.) to Cloudinary
 * and cleans up the temporary Multer file afterwards.
 *
 * Documents default to `resource_type: 'raw'` so Cloudinary never blocks PDF delivery
 * with 401 untrusted-PDF restrictions; `/api/v1/resources/:id/view` sets inline headers.
 */
async function uploadToCloudinary(localFilePath, options = {}) {
  ensureCloudinaryConfigured();
  if (!localFilePath || !fs.existsSync(localFilePath)) {
    throw new AppError(400, 'Upload file missing from temporary storage');
  }

  const {
    folder = 'star-engineering/resources',
    resourceType = 'raw',
    publicId,
    useFilename = true,
  } = options;

  try {
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder,
      resource_type: resourceType,
      use_filename: useFilename,
      unique_filename: true,
      ...(publicId ? { public_id: publicId } : {}),
    });

    return {
      url: result.secure_url || result.url,
      publicId: result.public_id,
      resourceType: result.resource_type || resourceType,
      bytes: result.bytes,
      format: result.format,
    };
  } catch (err) {
    throw new AppError(400, err?.message || 'Failed to upload file to Cloudinary');
  } finally {
    cleanupTempFile(localFilePath);
  }
}

function extractPublicIdFromUrl(url) {
  if (!url || typeof url !== 'string' || !url.includes('cloudinary.com')) {
    return null;
  }
  try {
    const parts = url.split('/upload/');
    if (parts.length < 2) return null;
    let rel = parts[1].replace(/^v\d+\//, '');
    // Keep extension for raw assets; strip extension for image/video assets
    if (!url.includes('/raw/upload/')) {
      const lastDot = rel.lastIndexOf('.');
      if (lastDot !== -1) rel = rel.substring(0, lastDot);
    }
    return rel;
  } catch {
    return null;
  }
}

async function deleteFromCloudinary(urlOrPublicId, resourceType = 'image') {
  try {
    if (!envConfig.CLOUDINARY_CLOUD_NAME || !envConfig.CLOUDINARY_API_KEY || !envConfig.CLOUDINARY_API_SECRET) {
      return;
    }
    ensureCloudinaryConfigured();
    if (!urlOrPublicId) return;
    const publicId = urlOrPublicId.includes('cloudinary.com')
      ? extractPublicIdFromUrl(urlOrPublicId)
      : urlOrPublicId;
    if (!publicId) return;

    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.error('[cloudinary] delete warning:', err?.message || err);
  }
}

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
  extractPublicIdFromUrl,
};
