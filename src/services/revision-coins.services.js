import { revisionCoinTransactionsDao } from "../dao/revision-coin-transactions.dao.js";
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

const updateCoinsHistory = async (req) => {
    const userId = req.user.user_id;
    const { coins, transaction_type, source, paper_group_id } = req.body;

    const existingCoins = await revisionCoinsDao.getCoinByUserId(userId);

    if (existingCoins.length === 0) throw new Error("No coins found for the user.");

    const totalCoins = Number(existingCoins[0].coins) + Number(coins);
    if (typeof totalCoins !== "number") throw new Error("Error while calculating total coins.");

    await revisionCoinsDao.updateCoin(userId, totalCoins);
    await revisionCoinTransactionsDao.createRevisionCoinTransaction({ transaction_type, source, paper_group_id, coins }, userId);

    return
}

export const revisionCoinsServices = {
    getAllUserCoins,
    getCoinByUserId,
    createCoin,
    updateCoin,
    updateCoinsHistory
}