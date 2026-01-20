/**
 * ID Generator Utility
 * Generates unique IDs for various entities
 */

const { getNextRequestCounter } = require('../data/storage');

/**
 * Generate a unique request ID
 * Format: REQ-YYYY-NNN (e.g., REQ-2026-001)
 * 
 * @returns {string} Unique request ID
 */
function generateRequestId() {
  const year = new Date().getFullYear();
  const counter = getNextRequestCounter();
  const paddedCounter = String(counter).padStart(3, '0');
  return `REQ-${year}-${paddedCounter}`;
}

/**
 * Generate a unique comment ID
 * Format: cmt_NNN
 * 
 * @returns {string} Unique comment ID
 */
function generateCommentId() {
  const { getNextCommentCounter } = require('../data/storage');
  const counter = getNextCommentCounter();
  const paddedCounter = String(counter).padStart(3, '0');
  return `cmt_${paddedCounter}`;
}

/**
 * Generate a unique feedback ID
 * Format: fb_NNN
 * 
 * @returns {string} Unique feedback ID
 */
function generateFeedbackId() {
  const { getNextFeedbackCounter } = require('../data/storage');
  const counter = getNextFeedbackCounter();
  const paddedCounter = String(counter).padStart(3, '0');
  return `fb_${paddedCounter}`;
}

/**
 * Generate a unique user ID
 * Format: usr_NNN
 * 
 * @param {number} counter - User counter
 * @returns {string} Unique user ID
 */
function generateUserId(counter) {
  const paddedCounter = String(counter).padStart(3, '0');
  return `usr_${paddedCounter}`;
}

/**
 * Generate a unique category ID
 * Format: cat_NNN
 * 
 * @param {number} counter - Category counter
 * @returns {string} Unique category ID
 */
function generateCategoryId(counter) {
  const paddedCounter = String(counter).padStart(3, '0');
  return `cat_${paddedCounter}`;
}

module.exports = {
  generateRequestId,
  generateCommentId,
  generateFeedbackId,
  generateUserId,
  generateCategoryId,
};
