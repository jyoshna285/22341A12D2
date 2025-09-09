/**
 * Reusable Logging Middleware for Frontend Applications
 * 
 * This middleware provides centralized logging functionality that sends
 * log entries to a remote logging service via HTTP POST requests.
 * 
 * Usage: Log(stack, level, package, message)
 * 
 * @param {string} stack - Application stack ("frontend" for client-side)
 * @param {string} level - Log level (debug, info, warn, error, fatal)
 * @param {string} pkg - Package/module name (api, component, hook, page, state, style, auth, config, middleware, utils)
 * @param {string} message - Descriptive log message
 */

import axios from 'axios';

// Configuration
const LOG_API_ENDPOINT = 'http://20.244.56.144/evaluation-service/logs';
const REQUEST_TIMEOUT = 5000; // 5 seconds

// Valid values for validation
const VALID_STACKS = ['frontend', 'backend'];
const VALID_LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'];
const VALID_PACKAGES = ['api', 'component', 'hook', 'page', 'state', 'style', 'auth', 'config', 'middleware', 'utils'];

/**
 * Main logging function
 * @param {string} stack - Application stack identifier
 * @param {string} level - Severity level of the log
 * @param {string} pkg - Package/module identifier
 * @param {string} message - Log message content
 * @param {string} authToken - Optional authorization token
 */
export const Log = async (stack, level, pkg, message, authToken = null) => {
  // Input validation
  if (!VALID_STACKS.includes(stack)) {
    console.warn(`Invalid stack: ${stack}. Must be one of: ${VALID_STACKS.join(', ')}`);
    return;
  }

  if (!VALID_LEVELS.includes(level)) {
    console.warn(`Invalid level: ${level}. Must be one of: ${VALID_LEVELS.join(', ')}`);
    return;
  }

  if (!VALID_PACKAGES.includes(pkg)) {
    console.warn(`Invalid package: ${pkg}. Must be one of: ${VALID_PACKAGES.join(', ')}`);
    return;
  }

  if (!message || typeof message !== 'string') {
    console.warn('Message must be a non-empty string');
    return;
  }

  // Prepare request payload
  const payload = {
    stack,
    level,
    package: pkg,
    message
  };

  // Prepare request headers
  const headers = {
    'Content-Type': 'application/json',
  };

  // Add authorization header if token is provided
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    // Send log entry to remote service
    const response = await axios.post(LOG_API_ENDPOINT, payload, {
      headers,
      timeout: REQUEST_TIMEOUT,
    });

    // Optional: Log successful transmission for debugging
    if (process.env.NODE_ENV === 'development') {
      console.debug(`Log sent successfully: ${level} - ${message}`);
    }

    return response.data;
  } catch (error) {
    // Handle network errors gracefully without crashing the application
    if (error.response) {
      // Server responded with error status
      console.warn(`Logging service error (${error.response.status}):`, error.response.data);
    } else if (error.request) {
      // Network error - request was made but no response received
      console.warn('Logging service unavailable - network error');
    } else {
      // Configuration error
      console.warn('Logging configuration error:', error.message);
    }

    // Fallback: Show user-friendly notification for critical errors
    if (level === 'error' || level === 'fatal') {
      // Could implement a toast notification system here
      console.error(`Critical error logged: ${message}`);
    }
  }
};

/**
 * Convenience methods for different log levels
 */
export const logDebug = (pkg, message, authToken) => Log('frontend', 'debug', pkg, message, authToken);
export const logInfo = (pkg, message, authToken) => Log('frontend', 'info', pkg, message, authToken);
export const logWarn = (pkg, message, authToken) => Log('frontend', 'warn', pkg, message, authToken);
export const logError = (pkg, message, authToken) => Log('frontend', 'error', pkg, message, authToken);
export const logFatal = (pkg, message, authToken) => Log('frontend', 'fatal', pkg, message, authToken);

export default Log;