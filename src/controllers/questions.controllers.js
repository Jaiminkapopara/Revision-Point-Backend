import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { questionsServices } from "../services/questions.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllQuestionsByPaperId = async (req, res) => {
    const result = await questionsServices.getAllQuestionsByPaperId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all question fetched successfully.", result)
}

const getActiveQuestionsByPaperId = async (req, res) => {
    const result = await questionsServices.getActiveQuestionsByPaperId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active question fetched successfully.", result)
}

const getAllQuestionsWithDetailsByPaperId = async (req, res) => {
    const result = await questionsServices.getAllQuestionsWithDetailsByPaperId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all paper question fetched successfully.", result)
}

const getQuestionById = async (req, res) => {
    const result = await questionsServices.getQuestionById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question fetched successfully by id.", result)
}

const getLastQuestion = async (req, res) => {
    const result = await questionsServices.getLastQuestion(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "last question fetched successfully.", result)
}

const createQuestion = async (req, res) => {
    const result = await questionsServices.createQuestion(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question created successfully", result)
}

const updateQuestion = async (req, res) => {
    const result = await questionsServices.updateQuestion(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question updated successfully", result)
}

const deleteQuestion = async (req, res) => {
    const result = await questionsServices.deleteQuestion(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question deleted successfully", result)
}

const updateQuestionStatus = async (req, res) => {
    const result = await questionsServices.updateQuestionStatus(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question status updated successfully", result)
}

export const questionsControllers = {
    getAllQuestionsByPaperId,
    getActiveQuestionsByPaperId,
    getAllQuestionsWithDetailsByPaperId,
    getQuestionById,
    getLastQuestion,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    updateQuestionStatus
}