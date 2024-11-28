const winston = require('winston');
const util = require('node:util');

// Create a logger instance
const logger = winston.createLogger({
  level: 'info',
  transports: [
    new winston.transports.Console(),
  ],
});

// Override console methods
console.log = (...args) => logger.info(util.format(...args));
console.error = (...args) => logger.error(util.format(...args));
console.warn = (...args) => logger.warn(util.format(...args));
console.info = (...args) => logger.info(util.format(...args));

process.on('uncaughtException', (err, promise) => {
  logger.error('[CRITICAL] Syntax error:', {message: err.message, code: err.code, stack: err.stack});
  process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
  logger.error('[CRITICAL] Unhandled promise rejection:', {
    message: reason.message,
    code: reason.code,
    stack: reason.stack
  });
  // process.exit(1);
});

module.exports = logger;
