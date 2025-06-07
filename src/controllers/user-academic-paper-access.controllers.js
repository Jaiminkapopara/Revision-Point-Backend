import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { userAcademicPaperAccessServices } from "../services/user-academic-paper-access.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getUserAcademicPaperAccess = async (req, res) => {
    const result = await userAcademicPaperAccessServices.getUserAcademicPaperAccess(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user's academic paper access fetched successfully.", result)
}

const getUserAcademicPaperAccessByPaperId = async (req, res) => {
    const result = await userAcademicPaperAccessServices.getUserAcademicPaperAccessByPaperId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user's academic paper access fetched successfully by paper id.", result)
}

const getAcademicPaperAccessByUniqueId = async (req, res) => {
    const result = await userAcademicPaperAccessServices.getAcademicPaperAccessByUniqueId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "academic paper access fetched successfully by academic paper access id.", result)
}

const createAcademicPaperAccess = async (req, res) => {
    const result = await userAcademicPaperAccessServices.createAcademicPaperAccess(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "academic paper access created successfully.", result)
}

export const userAcademicPaperAccessControllers = {
    getUserAcademicPaperAccess,
    getUserAcademicPaperAccessByPaperId,
    getAcademicPaperAccessByUniqueId,
    createAcademicPaperAccess
}