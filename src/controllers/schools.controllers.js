import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { schoolsServices } from "../services/schools.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllSchools = async (req, res) => {
    const result = await  schoolsServices.getAllSchools(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all school fetched successfully.", result)   
}

const getActiveSchools = async (req, res) => {
    const result = await schoolsServices.getActiveSchools(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active school fetched successfully.", result)
}

const getSchoolById = async (req, res) => {
    const result = await schoolsServices.getSchoolById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school fetched successfully by school id.", result)
}

const createSchool = async (req, res) => {
    const result = await schoolsServices.createSchool(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school created successfully", result)
}

const updateSchool = async (req, res) => {
    const result = await schoolsServices.updateSchool(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school updated successfully", result)
}

const deleteSchool = async (req, res) => {
    const result = await schoolsServices.deleteSchool(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "school deleted successfully", result)
}

export const schoolsControllers = {
    getAllSchools,
    getActiveSchools,
    getSchoolById,
    createSchool,
    updateSchool,
    deleteSchool
} 
