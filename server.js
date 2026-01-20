/**
 * Server Entry Point
 * Smart Service Request Management System (SSRMS)
 * 
 * This file starts the Express server and handles graceful shutdown
 */

const app = require('./src/app');
const config = require('./src/config/app.config');
const logger = require('./src/utils/logger');

const PORT = config.port || 3000;

// Start server
const server = app.listen(PORT, () => {
  logger.info(`🚀 SSRMS Server running on port ${PORT}`);
  logger.info(`📊 Environment: ${config.nodeEnv}`);
  logger.info(`🌐 API Base URL: http://localhost:${PORT}${config.apiPrefix}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

module.exports = server;
