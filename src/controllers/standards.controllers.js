import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { standardServices } from "../services/standards.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllStandards = async (req, res) => {
    const result = await  standardServices.getAllStandards(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all standard fetched successfully.", result)   
}

const getActiveStandards = async (req, res) => {
    const result = await standardServices.getActiveStandards(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active standard fetched successfully.", result)
}

const getStandardById = async (req, res) => {
    const result = await standardServices.getStandardById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "standard fetched successfully by standard id.", result)
}

const createStandard = async (req, res) => {
    const result = await standardServices.createStandard(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "standard created successfully", result)
}

const updateStandard = async (req, res) => {
    const result = await standardServices.updateStandard(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "standard updated successfully", result)
}

const deleteStandard = async (req, res) => {
    const result = await standardServices.deleteStandard(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "standard deleted successfully", result)
}

export const standardsControllers = {
    getAllStandards,
    getActiveStandards,
    getStandardById,
    createStandard,
    updateStandard,
    deleteStandard
} 
