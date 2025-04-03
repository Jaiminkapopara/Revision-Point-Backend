import { errorObject } from "./errorObject.util.js";

export const httpError = (nextFunc, err, req, errorStatusCode = 500) => {
    const errorObj = errorObject(req, err, errorStatusCode)
    return nextFunc(errorObj)
};