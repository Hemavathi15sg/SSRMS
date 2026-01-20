/**
 * Validation Middleware
 * Validates request payloads before reaching controllers
 */

const { validateRequestCreate } = require('../utils/validators');
const { ErrorTypes } = require('./errorMiddleware');

/**
 * Middleware to validate request creation data
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
function validateCreateRequest(req, res, next) {
  const validation = validateRequestCreate(req.body);
  
  if (!validation.isValid) {
    return next(ErrorTypes.ValidationError('Request validation failed', validation.errors));
  }
  
  next();
}

/**
 * Middleware to validate request ID parameter
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
function validateRequestId(req, res, next) {
  const { requestId } = req.params;
  
  // Check if requestId matches the expected format: REQ-YYYY-NNN
  const requestIdPattern = /^REQ-\d{4}-\d{3}$/;
  
  if (!requestId || !requestIdPattern.test(requestId)) {
    return next(ErrorTypes.ValidationError(
      'Invalid request ID format. Expected format: REQ-YYYY-NNN (e.g., REQ-2026-001)',
      [{ field: 'requestId', message: 'Invalid format' }]
    ));
  }
  
  next();
}

module.exports = {
  validateCreateRequest,
  validateRequestId,
};
