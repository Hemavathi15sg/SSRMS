/**
 * Input Validation Utilities
 * Provides validation functions for API inputs
 */

const config = require('../config/app.config');

/**
 * Validate request creation data
 * 
 * @param {Object} data - Request data to validate
 * @returns {Object} Validation result { isValid, errors }
 */
function validateRequestCreate(data) {
  const errors = [];
  
  // Title validation
  if (!data.title || typeof data.title !== 'string') {
    errors.push({ field: 'title', message: 'Title is required and must be a string' });
  } else if (data.title.trim().length === 0) {
    errors.push({ field: 'title', message: 'Title cannot be empty' });
  } else if (data.title.length > 200) {
    errors.push({ field: 'title', message: 'Title cannot exceed 200 characters' });
  }
  
  // Description validation
  if (!data.description || typeof data.description !== 'string') {
    errors.push({ field: 'description', message: 'Description is required and must be a string' });
  } else if (data.description.trim().length === 0) {
    errors.push({ field: 'description', message: 'Description cannot be empty' });
  } else if (data.description.length > 2000) {
    errors.push({ field: 'description', message: 'Description cannot exceed 2000 characters' });
  }
  
  // Category validation
  if (!data.category || typeof data.category !== 'string') {
    errors.push({ field: 'category', message: 'Category is required and must be a string' });
  } else if (!config.request.validCategories.includes(data.category)) {
    errors.push({ 
      field: 'category', 
      message: `Category must be one of: ${config.request.validCategories.join(', ')}` 
    });
  }
  
  // Priority validation (optional)
  if (data.priority && !config.request.validPriorities.includes(data.priority)) {
    errors.push({ 
      field: 'priority', 
      message: `Priority must be one of: ${config.request.validPriorities.join(', ')}` 
    });
  }
  
  // SubCategory validation (optional)
  if (data.subCategory && typeof data.subCategory !== 'string') {
    errors.push({ field: 'subCategory', message: 'SubCategory must be a string' });
  }
  
  // Department validation (optional)
  if (data.department && typeof data.department !== 'string') {
    errors.push({ field: 'department', message: 'Department must be a string' });
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate request status update
 * 
 * @param {string} status - New status value
 * @returns {Object} Validation result { isValid, errors }
 */
function validateRequestStatus(status) {
  const errors = [];
  
  if (!status || typeof status !== 'string') {
    errors.push({ field: 'status', message: 'Status is required and must be a string' });
  } else if (!config.request.validStatuses.includes(status)) {
    errors.push({ 
      field: 'status', 
      message: `Status must be one of: ${config.request.validStatuses.join(', ')}` 
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate request priority update
 * 
 * @param {string} priority - New priority value
 * @returns {Object} Validation result { isValid, errors }
 */
function validateRequestPriority(priority) {
  const errors = [];
  
  if (!priority || typeof priority !== 'string') {
    errors.push({ field: 'priority', message: 'Priority is required and must be a string' });
  } else if (!config.request.validPriorities.includes(priority)) {
    errors.push({ 
      field: 'priority', 
      message: `Priority must be one of: ${config.request.validPriorities.join(', ')}` 
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate pagination parameters
 * 
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @returns {Object} Validation result { isValid, errors, sanitized }
 */
function validatePagination(page, limit) {
  const errors = [];
  const sanitized = {
    page: parseInt(page) || config.pagination.defaultPage,
    limit: parseInt(limit) || config.pagination.defaultLimit,
  };
  
  // Validate page
  if (sanitized.page < 1) {
    errors.push({ field: 'page', message: 'Page must be greater than 0' });
    sanitized.page = 1;
  }
  
  // Validate limit
  if (sanitized.limit < 1) {
    errors.push({ field: 'limit', message: 'Limit must be greater than 0' });
    sanitized.limit = config.pagination.defaultLimit;
  } else if (sanitized.limit > config.pagination.maxLimit) {
    errors.push({ 
      field: 'limit', 
      message: `Limit cannot exceed ${config.pagination.maxLimit}` 
    });
    sanitized.limit = config.pagination.maxLimit;
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitized,
  };
}

/**
 * Sanitize string input (prevent XSS)
 * 
 * @param {string} input - String to sanitize
 * @returns {string} Sanitized string
 */
function sanitizeString(input) {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
}

module.exports = {
  validateRequestCreate,
  validateRequestStatus,
  validateRequestPriority,
  validatePagination,
  sanitizeString,
};
