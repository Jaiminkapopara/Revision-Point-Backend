import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { paperCategoriesServices } from "../services/paper-categories.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const getAllPaperCategories = async (req, res) => {
    const result = await paperCategoriesServices.getAllPaperCategories(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "all paper category fetched successfully.", result)
}

const getActivePaperCategories = async (req, res) => {
    const result = await paperCategoriesServices.getActivePaperCategories(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "active paper category fetched successfully.", result)
}

const getPaperCategoryById = async (req, res) => {
    const result = await paperCategoriesServices.getPaperCategoryById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper category fetched successfully by paper category id.", result)
}

const getPaperCategoryByPaperType = async (req, res) => {
    const result = await paperCategoriesServices.getPaperCategoryByPaperType(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper category fetched successfully by paper type.", result)
}

const getPaperCategoryByAgeGroup = async (req, res) => {
    const result = await paperCategoriesServices.getPaperCategoryByAgeGroup(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper category fetched successfully by age group.", result)
}

const getAgeGroupPaperCategoryById = async (req, res) => {
    const result = await paperCategoriesServices.getAgeGroupPaperCategoryById(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper category fetched successfully by age group id.", result)
}

const createPaperCategory = async (req, res) => {
    const result = await paperCategoriesServices.createPaperCategory(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper category created successfully", result)
}

const updatePaperCategory = async (req, res) => {
    const result = await paperCategoriesServices.updatePaperCategory(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper category updated successfully", result)
}

const deletePaperCategory = async (req, res) => {
    const result = await paperCategoriesServices.deletePaperCategory(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "paper category deleted successfully", result)
}

export const paperCategoriesControllers = {
    getAllPaperCategories,
    getActivePaperCategories,
    getPaperCategoryById,
    getPaperCategoryByPaperType,
    getPaperCategoryByAgeGroup,
    getAgeGroupPaperCategoryById,
    createPaperCategory,
    updatePaperCategory,
    deletePaperCategory
} 
