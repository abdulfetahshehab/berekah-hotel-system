// src/middlewares/middleware.js

import { env } from '../config/env.js';

// 404 handler — runs when no route matched the request
export function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}
  
// Global error handler — runs whenever next(err) is called
// or an error is thrown inside a route handler
export function errorHandler(err, req, res, next) {
  console.error('❌ Error:', err.message);

  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    success: false,
    message,
    // Only expose the stack trace in development
    ...(env.nodeEnv === 'development' && { stack: err.stack }),
  });
}