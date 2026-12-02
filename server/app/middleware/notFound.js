/** JSON 404 for unknown /api routes (so they never fall through to the Next.js HTML 404). */
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
    data: null,
  });
};

module.exports = notFound;
