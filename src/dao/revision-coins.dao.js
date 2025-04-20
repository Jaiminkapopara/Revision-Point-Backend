import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE revision_coins (
//     coin_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NULL,
//     coins INT NOT NULL DEFAULT 0, 

//     CONSTRAINT fk_coin_user FOREIGN KEY (user_id) REFERENCES users(user_id)
// );

const getAllUserCoins = async () => {
    const sql = "SELECT * FROM revision_coins";
    const result = await query(sql);
    return result;
}

const getCoinByUserId = async (userId) => {
    const sql = "SELECT * FROM revision_coins WHERE user_id = ?";
    const result = await query(sql, [userId]);
    return result;
}

const createCoin = async (userId, coins) => {
    if (!userId) throw new Error("userId is required to create coin.");

    const sql = "INSERT INTO revision_coins (coin_id, user_id, coins) VALUES (?, ?, ?)";
    const coinId = uuidv4();
    const result = await query(sql, [coinId, userId, coins]);

    if (result.affectedRows === 0) throw new Error("Error while creating coin.");
    return result;
}

const updateCoin = async (userId, coins) => {
    if (!userId) throw new Error("userId is required to update coin.");
    if (!coins) throw new Error("coins is required to update coin.");

    const sql = "UPDATE revision_coins SET coins = ? WHERE user_id = ?";
    const result = await query(sql, [coins, userId]);

    if (result.affectedRows === 0) throw new Error("Error while updating coin.");
    return result;
}

export const revisionCoinsDao = {
    getAllUserCoins,
    getCoinByUserId,
    createCoin,
    updateCoin
}