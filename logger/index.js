const winston = require('winston');
const util = require('node:util');

function ToBoolean(value) {
  if (typeof (value) === 'string') {
    value = value.trim().toLowerCase();
  }
  switch (value) {
    case true:
    case "true":
    case 1:
    case "1":
    case "on":
    case "yes":
      return true;
    default:
      return false;
  }
}

// Create a logger instance
const logger = winston.createLogger({
  level: 'info',
  transports: [
    new winston.transports.Console(),
  ],
});
if (process.env.NODE_ENV !== 'development' && ToBoolean(process.env.LOGS_PLAINTEXT) !== true) {
  // Override console methods
  console.log = (...args) => logger.info(util.format(...args));
  console.error = (...args) => logger.error(util.format(...args));
  console.warn = (...args) => logger.warn(util.format(...args));
  console.info = (...args) => logger.info(util.format(...args));
}

process.on('uncaughtException', (err, promise) => {
  logger.error(util.format('[CRITICAL] Syntax error:', {message: err.message, code: err.code, stack: err.stack}));
  process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
  logger.error(util.format('[CRITICAL] Unhandled promise rejection:', {
    message: reason.message,
    code: reason.code,
    stack: reason.stack
  }));
  // process.exit(1);
});
module.exports = logger;
