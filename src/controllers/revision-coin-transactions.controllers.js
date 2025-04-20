import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { httpResponse } from "../utils/httpResponse.util.js"
import { revisionCoinTransactionsServices } from "../services/revision-coin-transactions.services.js"

const getAllRevisionCoinTransactions = async (req, res) => {
    const result = await revisionCoinTransactionsServices.getAllRevisionCoinTransactions();
    return httpResponse(req, res, HTTPStatusCode.Ok, "Revision coin transactions fetched successfully", result);
}

const getRevisionCoinTransactionsByUserId = async (req, res) => {
    const result = await revisionCoinTransactionsServices.getRevisionCoinTransactionsByUserId(req);
    return httpResponse(req, res, HTTPStatusCode.Ok, "Revision coin transactions fetched successfully", result);
}

const createRevisionCoinTransaction = async (req, res) => {
    const result = await revisionCoinTransactionsServices.createRevisionCoinTransaction(req);
    return httpResponse(req, res, HTTPStatusCode.Ok, "Revision coin transaction created successfully", result);
}

const updateRevisionCoinTransaction = async (req, res) => {
    const result = await revisionCoinTransactionsServices.updateRevisionCoinTransaction(req);
    return httpResponse(req, res, HTTPStatusCode.Ok, "Revision coin transaction updated successfully", result);
}

export const revisionCoinTransactionsControllers = {
    getAllRevisionCoinTransactions,
    getRevisionCoinTransactionsByUserId,
    createRevisionCoinTransaction,
    updateRevisionCoinTransaction
}