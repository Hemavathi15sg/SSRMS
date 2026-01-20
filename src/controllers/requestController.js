/**
 * Request Controller
 * Handles HTTP requests for service request operations
 */

const requestService = require('../services/requestService');
const { validatePagination, validateRequestStatus } = require('../utils/validators');
const { ErrorTypes } = require('../middleware/errorMiddleware');
const logger = require('../utils/logger');

/**
 * Create a new service request
 * POST /api/v1/requests
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
async function createRequest(req, res, next) {
  try {
    logger.info('POST /api/v1/requests - Creating new request');
    
    // Create request
    const request = requestService.createRequest(req.body);
    
    // Send success response
    res.status(201).json({
      success: true,
      data: request,
      message: 'Request created successfully',
    });
  } catch (error) {
    logger.error('Error creating request:', error.message);
    next(error);
  }
}

/**
 * Get all service requests with filters and pagination
 * GET /api/v1/requests
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
async function getAllRequests(req, res, next) {
  try {
    logger.info('GET /api/v1/requests - Fetching requests');
    
    // Extract query parameters
    const {
      status,
      priority,
      category,
      assignedTo,
      createdBy,
      page,
      limit,
      sortBy,
      sortOrder,
    } = req.query;
    
    // Validate pagination
    const paginationValidation = validatePagination(page, limit);
    
    // Get requests
    const result = requestService.getAllRequests({
      status,
      priority,
      category,
      assignedTo,
      createdBy,
      page: paginationValidation.sanitized.page,
      limit: paginationValidation.sanitized.limit,
      sortBy,
      sortOrder,
    });
    
    // Send success response
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Error fetching requests:', error.message);
    next(error);
  }
}

/**
 * Get single service request by ID
 * GET /api/v1/requests/:requestId
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
async function getRequestById(req, res, next) {
  try {
    const { requestId } = req.params;
    logger.info(`GET /api/v1/requests/${requestId} - Fetching request`);
    
    // Get request
    const request = requestService.getRequestById(requestId);
    
    if (!request) {
      return next(ErrorTypes.NotFoundError(`Request not found: ${requestId}`));
    }
    
    // Send success response
    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    logger.error('Error fetching request:', error.message);
    next(error);
  }
}

/**
 * Update service request (status, priority, assignment)
 * PATCH /api/v1/requests/:requestId
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
async function updateRequest(req, res, next) {
  try {
    const { requestId } = req.params;
    logger.info(`PATCH /api/v1/requests/${requestId} - Updating request`);
    
    // Validate status if provided
    if (req.body.status) {
      const statusValidation = validateRequestStatus(req.body.status);
      if (!statusValidation.isValid) {
        return next(ErrorTypes.ValidationError('Invalid status', statusValidation.errors));
      }
    }
    
    // Update request
    const updatedRequest = requestService.updateRequest(requestId, req.body);
    
    if (!updatedRequest) {
      return next(ErrorTypes.NotFoundError(`Request not found: ${requestId}`));
    }
    
    // Send success response
    res.status(200).json({
      success: true,
      data: updatedRequest,
      message: 'Request updated successfully',
    });
  } catch (error) {
    logger.error('Error updating request:', error.message);
    
    // Handle specific business logic errors
    if (error.message.includes('Invalid status')) {
      return next(ErrorTypes.ValidationError(error.message));
    }
    
    next(error);
  }
}

/**
 * Delete service request (Draft only)
 * DELETE /api/v1/requests/:requestId
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
async function deleteRequest(req, res, next) {
  try {
    const { requestId } = req.params;
    logger.info(`DELETE /api/v1/requests/${requestId} - Deleting request`);
    
    // Delete request
    const deleted = requestService.deleteRequest(requestId);
    
    if (!deleted) {
      return next(ErrorTypes.NotFoundError(`Request not found: ${requestId}`));
    }
    
    // Send success response
    res.status(200).json({
      success: true,
      message: 'Request deleted successfully',
    });
  } catch (error) {
    logger.error('Error deleting request:', error.message);
    
    // Handle specific business logic errors
    if (error.message.includes('Only Draft requests')) {
      return next(ErrorTypes.ValidationError(error.message));
    }
    
    next(error);
  }
}

module.exports = {
  createRequest,
  getAllRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
};
