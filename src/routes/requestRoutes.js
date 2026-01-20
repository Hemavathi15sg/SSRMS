/**
 * Request Routes
 * Defines API endpoints for service request operations
 */

const express = require('express');
const router = express.Router();

// Import controllers
const requestController = require('../controllers/requestController');

// Import middleware
const { validateCreateRequest, validateRequestId } = require('../middleware/validationMiddleware');

/**
 * @route   POST /api/v1/requests
 * @desc    Create a new service request
 * @access  Public (will be protected with auth later)
 */
router.post('/', validateCreateRequest, requestController.createRequest);

/**
 * @route   GET /api/v1/requests
 * @desc    Get all service requests with filters and pagination
 * @access  Public (will be protected with auth later)
 * @query   status, priority, category, assignedTo, createdBy, page, limit, sortBy, sortOrder
 */
router.get('/', requestController.getAllRequests);

/**
 * @route   GET /api/v1/requests/:requestId
 * @desc    Get single service request by ID
 * @access  Public (will be protected with auth later)
 */
router.get('/:requestId', validateRequestId, requestController.getRequestById);

/**
 * @route   PATCH /api/v1/requests/:requestId
 * @desc    Update service request (status, priority, assignment)
 * @access  Public (will be protected with auth later)
 */
router.patch('/:requestId', validateRequestId, requestController.updateRequest);

/**
 * @route   DELETE /api/v1/requests/:requestId
 * @desc    Delete service request (Draft status only)
 * @access  Admin only (will be protected with auth later)
 */
router.delete('/:requestId', validateRequestId, requestController.deleteRequest);

module.exports = router;
