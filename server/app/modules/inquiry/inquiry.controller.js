const asyncHandler = require('../../utils/asyncHandler');
const sendResponse = require('../../utils/sendResponse');
const { InquiryService } = require('./inquiry.service');

const InquiryController = {
  getAll: asyncHandler(async (_req, res) => {
    const inquiries = await InquiryService.getAllInquiries();
    sendResponse(res, { message: 'Inquiries fetched', data: inquiries });
  }),

  create: asyncHandler(async (req, res) => {
    const result = await InquiryService.createInquiry(req.body);
    sendResponse(res, {
      statusCode: 201,
      message: 'Inquiry submitted successfully',
      data: result,
    });
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const result = await InquiryService.updateInquiryStatus(req.params.id, req.body?.status);
    sendResponse(res, { message: 'Inquiry updated', data: result });
  }),

  remove: asyncHandler(async (req, res) => {
    const result = await InquiryService.deleteInquiry(req.params.id);
    sendResponse(res, { message: 'Inquiry deleted', data: result });
  }),
};

module.exports = { InquiryController };
