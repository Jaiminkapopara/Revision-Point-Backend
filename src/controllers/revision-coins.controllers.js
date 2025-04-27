import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { httpResponse } from "../utils/httpResponse.util.js"
import { revisionCoinsServices } from "../services/revision-coins.services.js"

const getAllUserCoins = async (req, res) => {
    const result = await revisionCoinsServices.getAllUserCoins();
    return httpResponse(req, res, HTTPStatusCode.Ok, "Coins fetched successfully", result);
}

const getCoinByUserId = async (req, res) => {
    const result = await revisionCoinsServices.getCoinByUserId(req);
    return httpResponse(req, res, HTTPStatusCode.Ok, "Coins fetched successfully", result);
}

const createCoin = async (req, res) => {
    const result = await revisionCoinsServices.createCoin(req);
    return httpResponse(req, res, HTTPStatusCode.Ok, "Coins created successfully", result);
}

const updateCoin = async (req, res) => {
    const result = await revisionCoinsServices.updateCoin(req);
    return httpResponse(req, res, HTTPStatusCode.Ok, "Coins updated successfully", result);
}   

const updateCoinsHistory = async (req, res) => {
    const result = await revisionCoinsServices.updateCoinsHistory(req);
    return httpResponse(req, res, HTTPStatusCode.Ok, "Coins history updated successfully", result);
}

export const revisionCoinsControllers = {
    getAllUserCoins,
    getCoinByUserId,
    createCoin,
    updateCoin,
    updateCoinsHistory
}