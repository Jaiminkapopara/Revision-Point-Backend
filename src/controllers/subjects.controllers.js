import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { subjectServices } from "../services/subjects.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllSubjects = async (req, res) => {
    const result = await  subjectServices.getAllSubjects(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all subjects fetched successfully.", result)   
}

const getActiveSubjects = async (req, res) => {
    const result = await subjectServices.getActiveSubjects(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active subjects fetched successfully.", result)
}

const getSubjectById = async (req, res) => {
    const result = await subjectServices.getSubjectById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "subjects fetched successfully by subject id.", result)
}

const createSubject = async (req, res) => {
    const result = await subjectServices.createSubject(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "subject created successfully", result)
}

const updateSubject = async (req, res) => {
    const result = await subjectServices.updateSubject(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "subject updated successfully", result)
}

const deleteSubject = async (req, res) => {
    const result = await subjectServices.deleteSubject(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "subject deleted successfully", result)
}

export const subjectsControllers = {
    getAllSubjects,
    getActiveSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject
} 
