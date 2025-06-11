import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { paperGroupsServices } from "../services/paper-groups.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllPaperGroups = async (req, res) => {
    const result = await paperGroupsServices.getAllPaperGroups(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all paper group fetched successfully.", result)
}

const getActivePaperGroups = async (req, res) => {
    const result = await paperGroupsServices.getActivePaperGroups(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active paper group fetched successfully.", result)
}

const getPaperGroupById = async (req, res) => {
    const result = await paperGroupsServices.getPaperGroupById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper group fetched successfully by paper group id.", result)
}

const getPaperTypeByGroupId = async (req, res) => {
    const result = await paperGroupsServices.getPaperTypeByGroupId(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper type fetched successfully by paper group id.", result)
}

const createPaperGroup = async (req, res) => {
    const result = await paperGroupsServices.createPaperGroup(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper group created successfully", result)
}

const updatePaperGroup = async (req, res) => {
    const result = await paperGroupsServices.updatePaperGroup(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper group updated successfully", result)
}

const deletePaperGroup = async (req, res) => {
    const result = await paperGroupsServices.deletePaperGroup(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper group deleted successfully", result)
}

const purchasePaperGroupByCoin = async (req, res) => {
    const result = await paperGroupsServices.purchasePaperGroupByCoin(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper group purchased successfully", result)
}

export const paperGroupsControllers = {
    getAllPaperGroups,
    getActivePaperGroups,
    getPaperGroupById,
    getPaperTypeByGroupId,
    createPaperGroup,
    updatePaperGroup,
    deletePaperGroup,
    purchasePaperGroupByCoin
} 
