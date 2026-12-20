// Unknown route -> JSON 404
function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// Central error handler: friendly JSON for known problems, and never leak stack traces.
// (Express 5 forwards errors from async handlers here as well.)
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request body is too large' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON in request body' });
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : 'Invalid file upload';
    return res.status(400).json({ message });
  }
  if (typeof err.message === 'string' && err.message.startsWith('Only image files')) {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid value in request' });

  console.error(err);
  res.status(500).json({ message: 'Server error' });
}

module.exports = { notFound, errorHandler };
