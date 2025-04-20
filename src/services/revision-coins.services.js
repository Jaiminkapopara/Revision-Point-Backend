import { revisionCoinsDao } from "../dao/revision-coins.dao.js";

const getAllUserCoins = async () => {
    return await revisionCoinsDao.getAllUserCoins();
}

const getCoinByUserId = async (req) => {
    const userId = req.user.user_id;

    return await revisionCoinsDao.getCoinByUserId(userId);
}

const createCoin = async (req) => {
    const userId = req.user.user_id;
    const { coins } = req.body;

    return await revisionCoinsDao.createCoin(userId, coins);
}

const updateCoin = async (req) => {
    const userId = req.user.user_id;
    const { coins } = req.body;

    if (!userId) throw new Error("userId is required to update coin.");
    if (!coins) throw new Error("coins is required to update coin.");

    return await revisionCoinsDao.updateCoin(userId, coins);
}

export const revisionCoinsServices = {
    getAllUserCoins,
    getCoinByUserId,
    createCoin,
    updateCoin
}