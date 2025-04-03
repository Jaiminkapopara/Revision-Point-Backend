import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { questionTopicsServices } from "../services/question-topics.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllQuestionTopics = async (req, res) => {
    const result = await  questionTopicsServices.getAllQuestionTopics(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "topics fetched successfully.", result)   
}

const getActiveQuestionTopics = async (req, res) => {
    const result = await questionTopicsServices.getActiveQuestionTopics(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active topics fetched successfully.", result)
}

const getQuestionTopicById = async (req, res) => {
    const result = await questionTopicsServices.getQuestionTopicById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "topic fetched successfully by id.", result)
}

const createQuestionTopic = async (req, res) => {
    const result = await questionTopicsServices.createQuestionTopic(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "topic created successfully", result)
}

const updateQuestionTopic = async (req, res) => {
    const result = await questionTopicsServices.updateQuestionTopic(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "topic updated successfully", result)
}

const deleteQuestionTopic = async (req, res) => {
    const result = await questionTopicsServices.deleteQuestionTopic(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "topic deleted successfully", result)
}

export const questionTopicsControllers = {
    getAllQuestionTopics,
    getActiveQuestionTopics,
    getQuestionTopicById,
    createQuestionTopic,
    updateQuestionTopic,
    deleteQuestionTopic,
}