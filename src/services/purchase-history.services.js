import { purchaseHistoryDao  } from "../dao/purchase-history.dao.js";

const getAllUserPurchasesHistory = async () => {
    return await purchaseHistoryDao.getAllUserPurchasesHistory();
}

const getPurchaseHistoryByUserId = async (req) => {
    const userId = req.user.user_id;

    return await purchaseHistoryDao.getPurchaseHistoryByUserId(userId);
}

const createPurchaseHistory = async (req) => {
    const userId = req.user.user_id;
    const historyData = req.body;

    return await purchaseHistoryDao.createPurchaseHistory(historyData, userId);
}

export const purchaseHistoryServices = {
    getAllUserPurchasesHistory,
    getPurchaseHistoryByUserId,
    createPurchaseHistory
};