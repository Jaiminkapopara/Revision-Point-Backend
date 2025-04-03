import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { questionEquationsServices } from "../services/question-equations.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getEquationsByQuestionId = async (req, res) => {
    const result = await  questionEquationsServices.getEquationsByQuestionId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question equation fetched successfully.", result)   
}

const createEquations = async (req, res) => {
    const result = await questionEquationsServices.createEquations(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question equation created successfully.", result)   
}

const updateEquations = async (req, res) => {
    const result = await questionEquationsServices.updateEquations(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question equation updated successfully.", result)   
}

const deleteEquations = async (req, res) => {
    const result = await questionEquationsServices.deleteEquations(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "question equation deleted successfully.", result)   
}

export const getEquationsControllers = {
    getEquationsByQuestionId,
    createEquations,
    updateEquations,
    deleteEquations,
}