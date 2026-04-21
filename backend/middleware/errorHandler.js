// ── 404 handler ───────────────────────────────────────────────────────────
const notFound = (req, res, next) => {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  err.status = 404
  next(err)
}

// ── Global error handler ──────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const statusCode = err.status || err.statusCode || 500

  // In production, hide internal details
  const isProd = process.env.NODE_ENV === 'production'

  console.error(`[${new Date().toISOString()}] ${statusCode} — ${err.message}`)
  if (!isProd) console.error(err.stack)

  res.status(statusCode).json({
    error:  err.message || 'Internal Server Error',
    ...(isProd ? {} : { stack: err.stack }),
  })
}

module.exports = { notFound, errorHandler }
