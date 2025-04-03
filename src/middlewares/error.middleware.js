import envKeys from '../config/env.config.js';
import { environment } from '../constant/environments.js';
import ApiError from '../utils/apiError.util.js';
import logger from '../utils/logger.util.js';

/**
 * Global Error Handling Middleware
 */
const errorMiddleware = (err, req, res, next) => {
    const statusCode = err.status || 500; //TODO: check what come in status and in statuscode
    const message = err.message || 'Internal Server Error';

    console.log("message", message)

     // If it's not an instance of ApiError, convert it to a generic 500 error
     if (!(err instanceof ApiError)) {
        err = new ApiError(err.message || 'Internal Server Error', 500);
    }

    // 🔥 Log the error details
        logger.error(err);

    // 🔥 Stack trace (only in development)
    if (envKeys.ENV === environment.DEVELOPMENT) {
        console.error(err.stack);
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(envKeys.ENV === environment.DEVELOPMENT && { stack: err.stack })
    });
};

export default errorMiddleware;
