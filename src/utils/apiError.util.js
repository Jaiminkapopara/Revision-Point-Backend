class ApiError extends Error {
  /**
   * Custom API Error class
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code (default: 500)
   * @param {object} [details] - Optional additional error details
   */
  constructor(message, statusCode = 500, details = null) {
      super(message);
      this.statusCode = statusCode;
      this.details = details;
      
      // Capture the stack trace properly
      Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
