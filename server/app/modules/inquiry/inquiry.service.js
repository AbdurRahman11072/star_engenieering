const { readDb, writeDb } = require('../../../lib/db');
const AppError = require('../../error/AppError');

const InquiryService = {
  /** Returns all submitted client inquiries and tender leads. */
  getAllInquiries() {
    const db = readDb();
    return db.inquiries || [];
  },

  /** Creates a new client tender / contact inquiry. */
  createInquiry(body) {
    const { name, company, phone, email, discipline, sector, message } = body || {};
    if (!name && !phone && !message) {
      throw new AppError(400, 'Please provide contact details or project description');
    }
    const db = readDb();
    const newInquiry = {
      id: 'inq_' + Date.now(),
      name: name || 'Prospective Client',
      company: company || '',
      phone: phone || '',
      email: email || '',
      discipline: discipline || 'General Inquiry',
      sector: sector || '',
      message: message || '',
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    db.inquiries = [newInquiry, ...(db.inquiries || [])];
    writeDb(db);
    return { inquiry: newInquiry };
  },

  /** Updates workflow status on a specific inquiry. */
  updateInquiryStatus(id, status) {
    const db = readDb();
    const item = (db.inquiries || []).find((i) => i.id === id);
    if (!item) {
      throw new AppError(404, 'Inquiry not found');
    }
    if (status) item.status = status;
    writeDb(db);
    return { inquiry: item };
  },

  /** Deletes a client inquiry by id. */
  deleteInquiry(id) {
    const db = readDb();
    const idx = (db.inquiries || []).findIndex((i) => i.id === id);
    if (idx === -1) {
      throw new AppError(404, 'Inquiry not found');
    }
    db.inquiries.splice(idx, 1);
    writeDb(db);
    return null;
  },
};

module.exports = { InquiryService };
