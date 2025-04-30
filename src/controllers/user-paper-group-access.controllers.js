import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { userPaperGroupAccessServices } from "../services/user-paper-group-access.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getUserPaperGroupAccess = async (req, res) => {
    const result = await userPaperGroupAccessServices.getUserPaperGroupAccess(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user's paper group access fetched successfully.", result)
}

const getUserPaperGroupAccessByPaperGroupId = async (req, res) => {
    const result = await userPaperGroupAccessServices.getUserPaperGroupAccessByPaperGroupId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user's paper group access fetched successfully by paper group id.", result)
}

const getPaperAccessByUniqueId = async (req, res) => {
    const result = await userPaperGroupAccessServices.getPaperAccessByUniqueId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper group access fetched successfully by paper group access id.", result)
}

const createPaperGroupAccess = async (req, res) => {
    const result = await userPaperGroupAccessServices.createPaperGroupAccess(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper group access created successfully.", result)
}

export const userPaperGroupAccessControllers = {
    getUserPaperGroupAccess,
    getUserPaperGroupAccessByPaperGroupId,
    getPaperAccessByUniqueId,
    createPaperGroupAccess
}