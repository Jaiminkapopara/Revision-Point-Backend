import { revisionCoinTransactionsDao } from "../dao/revision-coin-transactions.dao.js";

const getAllRevisionCoinTransactions = async () => {
    return await revisionCoinTransactionsDao.getAllRevisionCoinTransactions();
}

const getRevisionCoinTransactionsByUserId = async (req) => {
    const userId = req.user.user_id;

    return await revisionCoinTransactionsDao.getRevisionCoinTransactionsByUserId(userId);
}


const createRevisionCoinTransaction = async (req) => {
    const userId = req.user.user_id;
    const transactionData = req.body;

    return await revisionCoinTransactionsDao.createRevisionCoinTransaction(transactionData, userId);
}

const updateRevisionCoinTransaction = async (req) => {
    const userId = req.user.user_id;
    const { transactionId } = req.params;
    const transactionData = req.body;

    return await revisionCoinTransactionsDao.updateRevisionCoinTransaction(transactionId, transactionData, userId);
}

export const revisionCoinTransactionsServices = {
    getAllRevisionCoinTransactions,
    getRevisionCoinTransactionsByUserId,
    createRevisionCoinTransaction,
    updateRevisionCoinTransaction
}