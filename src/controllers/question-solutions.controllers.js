import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { questionSolutionsServices } from "../services/question-solutions.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getSolutionByQuestionId = async (req, res) => {
    const result = await  questionSolutionsServices.getSolutionByQuestionId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "solution fetched successfully.", result)   
}

const createSolution = async (req, res) => {
    const result = await questionSolutionsServices.createSolution(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "solution created successfully.", result)
}

const updateSolution = async (req, res) => {
    const result = await questionSolutionsServices.updateSolution(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "solution updated successfully.", result)
}

const deleteSolution = async (req, res) => {
    const result = await questionSolutionsServices.deleteSolution(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "solution deleted successfully.", result)
}

export const questionSolutionsControllers = {
    getSolutionByQuestionId,
    createSolution,
    updateSolution,
    deleteSolution,
}