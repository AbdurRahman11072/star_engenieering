const { readDb, writeDb } = require('../../../lib/db');
const AppError = require('../../error/AppError');

const MediaService = {
  /** Returns all catalogued Media Library assets. */
  getAllMedia() {
    const db = readDb();
    return db.media || [];
  },

  /** Registers an uploaded image asset inside cms-db.json. */
  registerUploadedMedia(file) {
    if (!file) {
      throw new AppError(400, 'No image file provided');
    }
    const relUrl = `/uploads/2026/11/${file.filename}`;
    const db = readDb();
    const newMedia = {
      id: 'media_' + Date.now(),
      name: file.originalname,
      url: relUrl,
      size: file.size,
      folder: '2026/11',
      uploadedAt: new Date().toISOString(),
    };
    db.media = [newMedia, ...(db.media || [])];
    writeDb(db);
    return newMedia;
  },

  /** Removes a media item record by id. */
  deleteMedia(id) {
    const db = readDb();
    const idx = (db.media || []).findIndex((m) => m.id === id);
    if (idx === -1) {
      throw new AppError(404, 'Media item not found');
    }
    const removed = db.media.splice(idx, 1)[0];
    writeDb(db);
    return { media: removed };
  },
};

module.exports = { MediaService };
