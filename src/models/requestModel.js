/**
 * Request Data Model
 * Defines the structure and operations for service requests
 */

const { storage } = require('../data/storage');
const logger = require('../utils/logger');

/**
 * Create a new request record
 * 
 * @param {Object} requestData - Request data object
 * @returns {Object} Created request
 */
function create(requestData) {
  const request = {
    ...requestData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  storage.requests.push(request);
  logger.debug(`Request created: ${request.requestId}`);
  
  return request;
}

/**
 * Find all requests with optional filters
 * 
 * @param {Object} filters - Filter criteria
 * @returns {Array} Array of requests
 */
function findAll(filters = {}) {
  let requests = [...storage.requests];
  
  // Apply filters
  if (filters.status) {
    requests = requests.filter(r => r.status === filters.status);
  }
  
  if (filters.priority) {
    requests = requests.filter(r => r.priority === filters.priority);
  }
  
  if (filters.category) {
    requests = requests.filter(r => r.category === filters.category);
  }
  
  if (filters.assignedTo) {
    requests = requests.filter(r => r.assignedTo === filters.assignedTo);
  }
  
  if (filters.createdBy) {
    requests = requests.filter(r => r.createdBy === filters.createdBy);
  }
  
  // Apply sorting
  const sortBy = filters.sortBy || 'createdAt';
  const sortOrder = filters.sortOrder || 'desc';
  
  requests.sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });
  
  return requests;
}

/**
 * Find request by ID
 * 
 * @param {string} requestId - Request ID
 * @returns {Object|null} Request object or null if not found
 */
function findById(requestId) {
  const request = storage.requests.find(r => r.requestId === requestId);
  return request || null;
}

/**
 * Update request by ID
 * 
 * @param {string} requestId - Request ID
 * @param {Object} updateData - Data to update
 * @returns {Object|null} Updated request or null if not found
 */
function update(requestId, updateData) {
  const index = storage.requests.findIndex(r => r.requestId === requestId);
  
  if (index === -1) {
    return null;
  }
  
  // Merge update data with existing request
  storage.requests[index] = {
    ...storage.requests[index],
    ...updateData,
    updatedAt: new Date().toISOString(),
  };
  
  logger.debug(`Request updated: ${requestId}`);
  
  return storage.requests[index];
}

/**
 * Delete request by ID
 * 
 * @param {string} requestId - Request ID
 * @returns {boolean} True if deleted, false if not found
 */
function deleteById(requestId) {
  const index = storage.requests.findIndex(r => r.requestId === requestId);
  
  if (index === -1) {
    return false;
  }
  
  storage.requests.splice(index, 1);
  logger.debug(`Request deleted: ${requestId}`);
  
  return true;
}

/**
 * Count total requests
 * 
 * @param {Object} filters - Filter criteria
 * @returns {number} Total count
 */
function count(filters = {}) {
  return findAll(filters).length;
}

/**
 * Add audit log entry to request
 * 
 * @param {string} requestId - Request ID
 * @param {Object} logEntry - Audit log entry
 * @returns {boolean} True if added, false if request not found
 */
function addAuditLog(requestId, logEntry) {
  const request = findById(requestId);
  
  if (!request) {
    return false;
  }
  
  if (!request.auditLog) {
    request.auditLog = [];
  }
  
  request.auditLog.push({
    ...logEntry,
    timestamp: new Date().toISOString(),
  });
  
  return true;
}

module.exports = {
  create,
  findAll,
  findById,
  update,
  deleteById,
  count,
  addAuditLog,
};
