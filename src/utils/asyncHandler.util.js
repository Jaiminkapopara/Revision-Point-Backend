import ApiError from "./apiError.util.js"
import { httpError } from "./httpError.util.js";
import logger from "./logger.util.js"

/**
 * Middleware to handle async errors in Express routes.
 * @param {Function} fn - The async route handler function.
 * @returns {Function} - Express middleware with error handling.
 */
export const asyncHandler = (fn) => {
    return async (req, res, next) => {
        try {
            await fn(req, res, next);
        } catch (error) {
            // Log the error
            logger.error('Unhandled Async Error', {
                message: error.message,
                stack: error.stack,
                route: req.originalUrl,
                method: req.method,
                ip: req.ip,
                userAgent: req.headers['user-agent'],
            });

            // Convert unknown errors to ApiError
            // if (!(error instanceof ApiError)) {
            //     error = new ApiError('Internal Server Error', 500);
            // }

            httpError(next, error, req, error?.statusCode) // Pass to global error handler
        }
    };
};


