import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { userServices } from "../services/user.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getUserById = async (req, res) => {
    const result = await userServices.getUserById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user fetched successfully.", result)   
}

export const userControllers = {
    getUserById
}