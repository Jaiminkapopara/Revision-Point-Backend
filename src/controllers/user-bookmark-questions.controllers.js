// export const userBookmarkQuestionsServices = {
//     getAllBookmarkQuestions,
//     getUserBookmarkQuestions,
//     createBookmarkQuestion,
//     updateBookmarkQuestion,
//     deleteBookmarkQuestion,
//  };
import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { userBookmarkQuestionsServices } from "../services/user-bookmark-questions.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllBookmarkQuestions = async (req, res) => {
    const result = await userBookmarkQuestionsServices.getAllBookmarkQuestions(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "bookmarked questions fetched successfully.", result)   
}

const getUserBookmarkQuestions = async (req, res) => {
    const result = await userBookmarkQuestionsServices.getUserBookmarkQuestions(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "user's bookmarked questions fetched successfully.", result)
}

const createBookmarkQuestion = async (req, res) => {
    const result = await userBookmarkQuestionsServices.createBookmarkQuestion(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question bookmarked successfully.", result)
}

const deleteBookmarkQuestion = async (req, res) => {
    const result = await userBookmarkQuestionsServices.deleteBookmarkQuestion(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question bookmark deleted successfully.", result)
}

export const userBookmarkQuestionsControllers = {
    getAllBookmarkQuestions,
    getUserBookmarkQuestions,
    createBookmarkQuestion,
    deleteBookmarkQuestion,
}