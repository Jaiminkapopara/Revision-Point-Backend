import envKeys from "../config/env.config.js"
import { environment } from "../constant/environments.js"

export const httpResponse = (req, res, responseStatusCode, responseMessage, data = null) => {
    const response = {
        success: true,
        statusCode: responseStatusCode,
        request: {
            ip: req?.ip || null,
            method: req?.method,
            url: req?.originalUrl
        },
        message: responseMessage,
        result: data
    }

    if(envKeys.ENV === environment.PRODUCTION){
        delete response?.request?.ip
    }

    return res.status(responseStatusCode).json(response)
}