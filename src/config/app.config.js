/**
 * Application Configuration
 * Centralized configuration for the SSRMS application
 */

// Load environment variables
require('dotenv').config();

module.exports = {
  // Server configuration
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // API configuration
  apiPrefix: '/api/v1',
  
  // Pagination defaults
  pagination: {
    defaultPage: 1,
    defaultLimit: 20,
    maxLimit: 100,
  },
  
  // Request configuration
  request: {
    validStatuses: ['Draft', 'Submitted', 'Assigned', 'In-Progress', 'Resolved', 'Closed', 'Rejected'],
    validPriorities: ['Low', 'Normal', 'High', 'Critical'],
    validCategories: ['IT', 'HR', 'Facilities', 'Operations'],
    defaultStatus: 'Submitted',
    defaultPriority: 'Normal',
  },
  
  // SLA configuration (in days)
  sla: {
    Low: 7,
    Normal: 5,
    High: 3,
    Critical: 1,
  },
  
  // Logging configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};
