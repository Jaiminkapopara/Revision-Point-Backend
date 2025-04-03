import envKeys from "../config/env.config.js";
import { environment } from "../constant/environments.js";
import { responseMessage } from "../constant/responseMessage.js";

export const errorObject = (req, err, errorStatusCode= 500) => {
    const errorObj = {
        success: false,
        statusCode: errorStatusCode,
        message: err instanceof Error 
            ? err?.message 
            : responseMessage.SOMETHING_WENT_WRONG,
        request: {
            ip: req?.ip,
            method: req?.method,
            url: req?.originalUrl
        },
        trace: {error: err?.stack }
    };

    if (envKeys.ENV === environment.PRODUCTION) {
        delete errorObj?.trace;
    }

    return errorObj;
};

