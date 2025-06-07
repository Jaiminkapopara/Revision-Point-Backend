import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { userQuestionAnswersServices } from "../services/user-question-answers.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getUserQuestionAnswers = async (req, res) => {
    const result = await userQuestionAnswersServices.getUserQuestionAnswers(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user question answers fetched successfully.", result)
}

const getUserQuestionAnswersByAttemptId = async (req, res) => {
    const result = await userQuestionAnswersServices.getUserQuestionAnswersByAttemptId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user question answers fetched successfully.", result)
}

const createUserQuestionAnswer = async (req, res) => {
    const result = await userQuestionAnswersServices.createUserQuestionAnswer(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question answer created successfully.", result)
}

export const userQuestionAnswersControllers = {
    getUserQuestionAnswers,
    getUserQuestionAnswersByAttemptId,
    createUserQuestionAnswer,
}
