import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { educationBoardsServices } from "../services/education-boards.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllEducationBoards = async (req, res) => {
    const result = await  educationBoardsServices.getAllEducationBoards(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all education boards fetched successfully.", result)   
}

const getActiveEducationBoards = async (req, res) => {
    const result = await educationBoardsServices.getActiveEducationBoards(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active education boards fetched successfully.", result)
}

const getEducationBoardById = async (req, res) => {
    const result = await educationBoardsServices.getEducationBoardById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "education board fetched successfully by board id.", result)
}

const createEducationBoard = async (req, res) => {
    const result = await educationBoardsServices.createEducationBoard(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "education board created successfully", result)
}

const updateEducationBoard = async (req, res) => {
    const result = await educationBoardsServices.updateEducationBoard(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "education board updated successfully", result)
}

const deleteEducationBoard = async (req, res) => {
    const result = await educationBoardsServices.deleteEducationBoard(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "education board deleted successfully", result)
}

export const educationBoardsControllers = {
    getAllEducationBoards,
    getActiveEducationBoards,
    getEducationBoardById,
    createEducationBoard,
    updateEducationBoard,
    deleteEducationBoard, 
}
