import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { httpResponse } from "../utils/httpResponse.util.js"
import { purchaseHistoryServices } from "../services/purchase-history.services.js"

export const getAllUserPurchasesHistory = async (req, res) => {
    const result = await purchaseHistoryServices.getAllUserPurchasesHistory();
    return httpResponse(req, res, HTTPStatusCode.Ok, "Purchase history fetched successfully", result);
}

export const getPurchaseHistoryByUserId = async (req, res) => {
    const result = await purchaseHistoryServices.getPurchaseHistoryByUserId(req);
    return httpResponse(req, res, HTTPStatusCode.Ok, "Purchase history fetched successfully", result);    
}

export const createPurchaseHistory = async (req, res) => {
    const result = await purchaseHistoryServices.createPurchaseHistory(req);
    return httpResponse(req, res, HTTPStatusCode.Ok, "Purchase history created successfully", result);
}

export const purchaseHistoryControllers = {
    getAllUserPurchasesHistory,
    getPurchaseHistoryByUserId,
    createPurchaseHistory
}