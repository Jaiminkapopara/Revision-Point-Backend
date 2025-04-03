import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { questionHintsServices } from "../services/question-hints.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getHintByQuestionId = async (req, res) => {
    const result = await  questionHintsServices.getHintByQuestionId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "hint fetched successfully.", result)   
}

const createHint = async (req, res) => {
    const result = await questionHintsServices.createHint(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "hint created successfully.", result)   
}

const updateHint = async (req, res) => {
    const result = await questionHintsServices.updateHint(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "hint updated successfully.", result)   
}

const deleteHint = async (req, res) => {
    const result = await questionHintsServices.deleteHint(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "hint deleted successfully.", result)   
}

export const questionHintsControllers = {
    getHintByQuestionId,
    createHint,
    updateHint,
    deleteHint,
}