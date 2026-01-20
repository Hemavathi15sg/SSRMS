/**
 * Error Handling Middleware
 * Centralized error handler for the application
 */

const logger = require('../utils/logger');

/**
 * Error handler middleware
 * Catches all errors and sends standardized error responses
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
function errorMiddleware(err, req, res, next) {
  // Log the error
  logger.error(`Error: ${err.message}`);
  if (err.stack) {
    logger.debug(err.stack);
  }
  
  // Determine status code
  const statusCode = err.statusCode || 500;
  
  // Determine error code
  const errorCode = err.code || 'SERVER_ERROR';
  
  // Build error response
  const errorResponse = {
    success: false,
    error: {
      code: errorCode,
      message: err.message || 'An unexpected error occurred',
    },
    timestamp: new Date().toISOString(),
    path: req.path,
  };
  
  // Add details if available
  if (err.details) {
    errorResponse.error.details = err.details;
  }
  
  // Add stack trace in development mode
  if (process.env.NODE_ENV === 'development' && err.stack) {
    errorResponse.error.stack = err.stack;
  }
  
  // Send error response
  res.status(statusCode).json(errorResponse);
}

/**
 * Create a custom error class
 */
class AppError extends Error {
  constructor(message, statusCode = 500, code = 'SERVER_ERROR', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Common error creators
 */
const ErrorTypes = {
  ValidationError: (message, details) => 
    new AppError(message, 400, 'VALIDATION_ERROR', details),
  
  NotFoundError: (message) => 
    new AppError(message, 404, 'NOT_FOUND'),
  
  UnauthorizedError: (message) => 
    new AppError(message, 401, 'UNAUTHORIZED'),
  
  ForbiddenError: (message) => 
    new AppError(message, 403, 'FORBIDDEN'),
  
  ConflictError: (message) => 
    new AppError(message, 409, 'CONFLICT'),
  
  ServerError: (message) => 
    new AppError(message, 500, 'SERVER_ERROR'),
};

module.exports = errorMiddleware;
module.exports.AppError = AppError;
module.exports.ErrorTypes = ErrorTypes;
