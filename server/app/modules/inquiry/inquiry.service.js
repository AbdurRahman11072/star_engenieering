const { prisma } = require('../../../lib/prisma');
const AppError = require('../../error/AppError');

const VALID_STATUSES = ['new', 'reviewed', 'contacted', 'archived'];

const InquiryService = {
  /** Returns all submitted client inquiries and tender leads ordered newest first. */
  async getAllInquiries() {
    return prisma.inquiry.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },

  /** Creates a new client tender / contact inquiry in Neon PostgreSQL. */
  async createInquiry(body) {
    const { name, company, phone, email, discipline, sector, message } = body || {};
    if (!name && !phone && !message) {
      throw new AppError(400, 'Please provide contact details or project description');
    }
    const newInquiry = await prisma.inquiry.create({
      data: {
        id: 'inq_' + Date.now(),
        name: name || 'Prospective Client',
        company: company || '',
        phone: phone || '',
        email: email || '',
        discipline: discipline || 'General Inquiry',
        sector: sector || '',
        message: message || '',
        status: 'new',
      },
    });
    return { inquiry: newInquiry };
  },

  /** Updates workflow status on a specific inquiry. */
  async updateInquiryStatus(id, status) {
    const existing = await prisma.inquiry.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, 'Inquiry not found');
    }
    const nextStatus = VALID_STATUSES.includes(status) ? status : existing.status;
    const updated = await prisma.inquiry.update({
      where: { id },
      data: { status: nextStatus },
    });
    return { inquiry: updated };
  },

  /** Deletes a client inquiry by id. */
  async deleteInquiry(id) {
    const existing = await prisma.inquiry.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, 'Inquiry not found');
    }
    await prisma.inquiry.delete({ where: { id } });
    return null;
  },
};

module.exports = { InquiryService };
