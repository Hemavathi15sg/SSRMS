/**
 * Request Service
 * Business logic for service request operations
 */

const requestModel = require('../models/requestModel');
const { generateRequestId } = require('../utils/idGenerator');
const { sanitizeString } = require('../utils/validators');
const config = require('../config/app.config');
const logger = require('../utils/logger');

/**
 * Calculate SLA due date based on priority
 * 
 * @param {string} priority - Request priority
 * @returns {Date} Due date
 */
function calculateDueDate(priority) {
  const days = config.sla[priority] || config.sla.Normal;
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + days);
  return dueDate;
}

/**
 * Create a new service request
 * 
 * @param {Object} requestData - Request data
 * @param {string} userId - User ID creating the request (for future auth)
 * @returns {Object} Created request
 */
function createRequest(requestData, userId = 'usr_001') {
  logger.info(`Creating new request for user: ${userId}`);
  
  // Sanitize input data
  const sanitizedData = {
    title: sanitizeString(requestData.title),
    description: sanitizeString(requestData.description),
    category: requestData.category,
    subCategory: requestData.subCategory || null,
    priority: requestData.priority || config.request.defaultPriority,
    department: requestData.department || 'General',
    customFields: requestData.customFields || {},
  };
  
  // Generate unique request ID
  const requestId = generateRequestId();
  
  // Calculate SLA due date
  const dueDate = calculateDueDate(sanitizedData.priority);
  
  // Build complete request object
  const request = {
    requestId,
    ...sanitizedData,
    status: config.request.defaultStatus,
    createdBy: userId,
    createdByName: 'Demo User', // Will come from auth in future
    createdByEmail: 'demo@company.com', // Will come from auth in future
    assignedTo: null,
    assignedToName: null,
    approvedBy: null,
    dueDate: dueDate.toISOString(),
    resolvedAt: null,
    closedAt: null,
    attachments: [],
    comments: [],
    auditLog: [
      {
        action: 'Created',
        userId,
        userName: 'Demo User',
        details: 'Request created',
        timestamp: new Date().toISOString(),
      },
    ],
  };
  
  // Save to database
  const createdRequest = requestModel.create(request);
  
  logger.info(`Request created successfully: ${requestId}`);
  
  return createdRequest;
}

/**
 * Get all requests with pagination and filters
 * 
 * @param {Object} options - Query options (filters, pagination, sorting)
 * @returns {Object} Paginated requests
 */
function getAllRequests(options = {}) {
  const {
    status,
    priority,
    category,
    assignedTo,
    createdBy,
    page = 1,
    limit = 20,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = options;
  
  // Build filters
  const filters = {
    status,
    priority,
    category,
    assignedTo,
    createdBy,
    sortBy,
    sortOrder,
  };
  
  // Remove undefined filters
  Object.keys(filters).forEach(key => {
    if (filters[key] === undefined) {
      delete filters[key];
    }
  });
  
  // Get all matching requests
  const allRequests = requestModel.findAll(filters);
  
  // Calculate pagination
  const total = allRequests.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  
  // Get paginated results
  const requests = allRequests.slice(startIndex, endIndex);
  
  logger.info(`Retrieved ${requests.length} requests (page ${page} of ${totalPages})`);
  
  return {
    requests,
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

/**
 * Get single request by ID
 * 
 * @param {string} requestId - Request ID
 * @returns {Object|null} Request object or null
 */
function getRequestById(requestId) {
  logger.info(`Retrieving request: ${requestId}`);
  
  const request = requestModel.findById(requestId);
  
  if (!request) {
    logger.warn(`Request not found: ${requestId}`);
    return null;
  }
  
  return request;
}

/**
 * Update request status
 * 
 * @param {string} requestId - Request ID
 * @param {string} newStatus - New status
 * @param {string} userId - User ID performing update
 * @returns {Object|null} Updated request or null
 */
function updateRequestStatus(requestId, newStatus, userId = 'usr_001') {
  logger.info(`Updating request ${requestId} status to: ${newStatus}`);
  
  const request = requestModel.findById(requestId);
  
  if (!request) {
    logger.warn(`Request not found: ${requestId}`);
    return null;
  }
  
  // Validate status transition (basic validation)
  if (!config.request.validStatuses.includes(newStatus)) {
    throw new Error(`Invalid status: ${newStatus}`);
  }
  
  const oldStatus = request.status;
  
  // Update request
  const updateData = {
    status: newStatus,
  };
  
  // Set resolution/close timestamps
  if (newStatus === 'Resolved' && !request.resolvedAt) {
    updateData.resolvedAt = new Date().toISOString();
  }
  
  if (newStatus === 'Closed' && !request.closedAt) {
    updateData.closedAt = new Date().toISOString();
  }
  
  const updatedRequest = requestModel.update(requestId, updateData);
  
  // Add audit log entry
  requestModel.addAuditLog(requestId, {
    action: 'Status Changed',
    userId,
    userName: 'Demo User',
    details: `Status changed from ${oldStatus} to ${newStatus}`,
    changes: {
      before: { status: oldStatus },
      after: { status: newStatus },
    },
  });
  
  logger.info(`Request ${requestId} status updated successfully`);
  
  return updatedRequest;
}

/**
 * Update request details (priority, assignment, etc.)
 * 
 * @param {string} requestId - Request ID
 * @param {Object} updateData - Data to update
 * @param {string} userId - User ID performing update
 * @returns {Object|null} Updated request or null
 */
function updateRequest(requestId, updateData, userId = 'usr_001') {
  logger.info(`Updating request: ${requestId}`);
  
  const request = requestModel.findById(requestId);
  
  if (!request) {
    logger.warn(`Request not found: ${requestId}`);
    return null;
  }
  
  // Build update object (only allowed fields)
  const allowedUpdates = {};
  const changes = { before: {}, after: {} };
  
  if (updateData.status !== undefined) {
    allowedUpdates.status = updateData.status;
    changes.before.status = request.status;
    changes.after.status = updateData.status;
  }
  
  if (updateData.priority !== undefined) {
    allowedUpdates.priority = updateData.priority;
    changes.before.priority = request.priority;
    changes.after.priority = updateData.priority;
  }
  
  if (updateData.assignedTo !== undefined) {
    allowedUpdates.assignedTo = updateData.assignedTo;
    allowedUpdates.assignedToName = 'Demo Technician'; // Will come from user lookup in future
    changes.before.assignedTo = request.assignedTo;
    changes.after.assignedTo = updateData.assignedTo;
  }
  
  // Update request
  const updatedRequest = requestModel.update(requestId, allowedUpdates);
  
  // Add audit log entry
  requestModel.addAuditLog(requestId, {
    action: 'Updated',
    userId,
    userName: 'Demo User',
    details: 'Request details updated',
    changes,
  });
  
  logger.info(`Request ${requestId} updated successfully`);
  
  return updatedRequest;
}

/**
 * Delete request (admin only, draft status only)
 * 
 * @param {string} requestId - Request ID
 * @returns {boolean} True if deleted
 */
function deleteRequest(requestId) {
  logger.info(`Deleting request: ${requestId}`);
  
  const request = requestModel.findById(requestId);
  
  if (!request) {
    logger.warn(`Request not found: ${requestId}`);
    return false;
  }
  
  // Only allow deletion of Draft requests
  if (request.status !== 'Draft') {
    throw new Error('Only Draft requests can be deleted');
  }
  
  const deleted = requestModel.deleteById(requestId);
  
  if (deleted) {
    logger.info(`Request ${requestId} deleted successfully`);
  }
  
  return deleted;
}

module.exports = {
  createRequest,
  getAllRequests,
  getRequestById,
  updateRequestStatus,
  updateRequest,
  deleteRequest,
};
