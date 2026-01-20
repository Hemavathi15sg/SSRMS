/**
 * Logger Utility
 * Simple logging utility for the application
 * In production, consider using Winston or Bunyan
 */

const config = require('../config/app.config');

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const currentLogLevel = LOG_LEVELS[config.logging.level] || LOG_LEVELS.info;

/**
 * Format log message with timestamp
 * 
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @returns {string} Formatted log message
 */
function formatMessage(level, message) {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
}

/**
 * Log error message
 * 
 * @param {...any} args - Arguments to log
 */
function error(...args) {
  if (currentLogLevel >= LOG_LEVELS.error) {
    console.error(formatMessage('error', args.join(' ')));
  }
}

/**
 * Log warning message
 * 
 * @param {...any} args - Arguments to log
 */
function warn(...args) {
  if (currentLogLevel >= LOG_LEVELS.warn) {
    console.warn(formatMessage('warn', args.join(' ')));
  }
}

/**
 * Log info message
 * 
 * @param {...any} args - Arguments to log
 */
function info(...args) {
  if (currentLogLevel >= LOG_LEVELS.info) {
    console.log(formatMessage('info', args.join(' ')));
  }
}

/**
 * Log debug message
 * 
 * @param {...any} args - Arguments to log
 */
function debug(...args) {
  if (currentLogLevel >= LOG_LEVELS.debug) {
    console.log(formatMessage('debug', args.join(' ')));
  }
}

module.exports = {
  error,
  warn,
  info,
  debug,
};
