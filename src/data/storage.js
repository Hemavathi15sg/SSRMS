/**
 * In-Memory Data Storage
 * Simulates a database with arrays for demo purposes
 * 
 * WARNING: Data will be lost on server restart
 * This is intended for Phase 1 demo only
 */

const logger = require('../utils/logger');

// Storage containers
const storage = {
  requests: [],
  users: [],
  categories: [],
  comments: [],
  feedback: [],
};

// Counter for generating sequential IDs
let requestCounter = 0;
let commentCounter = 0;
let feedbackCounter = 0;

/**
 * Initialize storage with seed data
 */
function initializeStorage() {
  logger.info('Initializing in-memory storage...');
  
  // Seed categories
  storage.categories = [
    {
      categoryId: 'cat_001',
      name: 'IT',
      description: 'Information Technology requests',
      subCategories: ['Hardware', 'Software', 'Network', 'Access'],
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      categoryId: 'cat_002',
      name: 'HR',
      description: 'Human Resources requests',
      subCategories: ['Onboarding', 'Benefits', 'Payroll', 'Training'],
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      categoryId: 'cat_003',
      name: 'Facilities',
      description: 'Facilities and maintenance requests',
      subCategories: ['Maintenance', 'Cleaning', 'Security', 'Parking'],
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      categoryId: 'cat_004',
      name: 'Operations',
      description: 'Operations and logistics requests',
      subCategories: ['Procurement', 'Shipping', 'Inventory', 'Vendor'],
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
  
  // Seed demo users (for future authentication implementation)
  storage.users = [
    {
      userId: 'usr_001',
      name: 'John Doe',
      email: 'john.doe@company.com',
      role: 'employee',
      department: 'IT',
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      userId: 'usr_002',
      name: 'Jane Smith',
      email: 'jane.smith@company.com',
      role: 'technician',
      department: 'IT',
      skills: ['Hardware', 'Software'],
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      userId: 'usr_003',
      name: 'Bob Manager',
      email: 'bob.manager@company.com',
      role: 'manager',
      department: 'IT',
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
  
  logger.info('Storage initialized with seed data');
  logger.info(`Categories: ${storage.categories.length}`);
  logger.info(`Users: ${storage.users.length}`);
}

// Initialize on module load
initializeStorage();

/**
 * Get next request counter
 */
function getNextRequestCounter() {
  requestCounter++;
  return requestCounter;
}

/**
 * Get next comment counter
 */
function getNextCommentCounter() {
  commentCounter++;
  return commentCounter;
}

/**
 * Get next feedback counter
 */
function getNextFeedbackCounter() {
  feedbackCounter++;
  return feedbackCounter;
}

/**
 * Reset all storage (useful for testing)
 */
function resetStorage() {
  storage.requests = [];
  storage.comments = [];
  storage.feedback = [];
  requestCounter = 0;
  commentCounter = 0;
  feedbackCounter = 0;
  initializeStorage();
  logger.warn('Storage has been reset');
}

/**
 * Get storage statistics
 */
function getStorageStats() {
  return {
    requests: storage.requests.length,
    users: storage.users.length,
    categories: storage.categories.length,
    comments: storage.comments.length,
    feedback: storage.feedback.length,
  };
}

module.exports = {
  storage,
  getNextRequestCounter,
  getNextCommentCounter,
  getNextFeedbackCounter,
  resetStorage,
  getStorageStats,
};
