import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { academicPapersServices } from "../services/academic-papers.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllAcademicPapers = async (req, res) => {
    const result = await academicPapersServices.getAllAcademicPapers(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all academic papers fetched successfully.", result)
}

const getActiveAcademicPapers = async (req, res) => {
    const result = await academicPapersServices.getActiveAcademicPapers(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active academic papers fetched successfully.", result)
}

const getActiveAcademicPapersByGroupId = async (req, res) => {
    const result = await academicPapersServices.getActiveAcademicPapersByGroupId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active academic papers fetched successfully by paper group id.", result)
}

const getAcademicPaperById = async (req, res) => {
    const result = await academicPapersServices.getAcademicPaperById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "academic paper fetched successfully by paper id.", result)
}

const getPaperTypeByPaperId = async (req, res) => {
    const result = await academicPapersServices.getPaperTypeByPaperId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper type fetched successfully by paper id.", result)
}

const getFreeActiveAcademicPapersBySchoolId = async (req, res) => {
    const result = await academicPapersServices.getFreeActiveAcademicPapersBySchoolId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "free active academic papers fetched successfully by school id.", result)
}

const createAcademicPaper = async (req, res) => {
    const result = await academicPapersServices.createAcademicPaper(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "academic paper created successfully.", result)
}

const updateAcademicPaper = async (req, res) => {
    const result = await academicPapersServices.updateAcademicPaper(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "academic paper updated successfully.", result)
}

const deleteAcademicPaper = async (req, res) => {
    const result = await academicPapersServices.deleteAcademicPaper(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "academic paper deleted successfully.", result)
}

const purchaseAcademicPaperByCoin = async (req, res) => {
    const result = await academicPapersServices.purchaseAcademicPaperByCoin(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "academic paper purchased successfully.", result)
}

export const academicPapersControllers = {
    getAllAcademicPapers,
    getActiveAcademicPapers,
    getActiveAcademicPapersByGroupId,
    getAcademicPaperById,
    getPaperTypeByPaperId,
    getFreeActiveAcademicPapersBySchoolId,
    createAcademicPaper,
    updateAcademicPaper,
    deleteAcademicPaper, 
    purchaseAcademicPaperByCoin
}