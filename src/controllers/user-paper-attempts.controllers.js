import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { userPaperAttemptsServices } from "../services/user-paper-attempts.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getUserPaperAttempts = async (req, res) => {
    const result = await userPaperAttemptsServices.getUserPaperAttempts(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user paper attempts fetched successfully.", result)
}

const getUserPaperAttemptsByPaperId = async (req, res) => {
    const result = await userPaperAttemptsServices.getUserPaperAttemptsByPaperId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user paper attempts fetched successfully.", result)
}

const createPaperAttempt = async (req, res) => {
    const result = await userPaperAttemptsServices.createPaperAttempt(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper attempt created successfully.", result)
}

export const userPaperAttemptsControllers = {
    getUserPaperAttempts,
    getUserPaperAttemptsByPaperId,
    createPaperAttempt,
}
