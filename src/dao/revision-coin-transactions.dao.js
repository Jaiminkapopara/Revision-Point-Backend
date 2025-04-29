import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE revision_coin_transactions (
//     transaction_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NULL,
//     coins INT NOT NULL DEFAULT 0,
//     transaction_type enum('earn', 'spend') NOT NULL,
//     source enum('game','purchase','redeem','bonus') NOT NULL,
//     paper_group_id VARCHAR(255) NULL,

//     CONSTRAINT fk_coin_transaction_paper_group FOREIGN KEY (paper_group_id) REFERENCES paper_groups(paper_group_id),
//     CONSTRAINT fk_coin_transaction_user FOREIGN KEY (user_id) REFERENCES users(user_id)
// );

const getAllRevisionCoinTransactions = async () => {
    const result = await query("SELECT rct.*, paper_groups.paper_group_title FROM revision_coin_transactions rct LEFT JOIN paper_groups ON paper_groups.paper_group_id = rct.paper_group_id");
    return result;
};

const getRevisionCoinTransactionsByUserId = async (userId) => {
    const sql = "SELECT rct.*, paper_groups.paper_group_title FROM revision_coin_transactions rct LEFT JOIN paper_groups ON paper_groups.paper_group_id = rct.paper_group_id WHERE rct.user_id = ? ORDER BY rct.created_at DESC";
    const result = await query(sql, [userId]);
    return result;
}

const createRevisionCoinTransaction = async (transactionData, userId) => {
    if(!userId) throw new Error("userId is required to create coin transaction.");
    if(!transactionData.coins) throw new Error("coins is required to create coin transaction.");
    if(!transactionData.transaction_type) throw new Error("transaction_type is required to create coin transaction.");
    if(!transactionData.source) throw new Error("source is required to create coin transaction.");

    const sql = "INSERT INTO revision_coin_transactions (transaction_id, user_id, coins, transaction_type, source, paper_group_id) VALUES (?, ?, ?, ?, ?, ?)";
    const result = await query(sql, [uuidv4(), userId, transactionData.coins, transactionData.transaction_type, transactionData.source, transactionData.paper_group_id]);

    if(result.affectedRows === 0) throw new Error("Error while creating coin transaction.");
    return result;
}

const updateRevisionCoinTransaction = async (transactionId, transactionData) => {
    if(!transactionId) throw new Error("transactionId is required to update coin transaction.");
    if(!transactionData.coins) throw new Error("coins is required to update coin transaction.");
    if(!transactionData.transaction_type) throw new Error("transaction_type is required to update coin transaction.");
    if(!transactionData.source) throw new Error("source is required to update coin transaction.");
    if(!transactionData.paper_group_id) throw new Error("paper group id is required to update coin transaction.");

    const sql = "UPDATE revision_coin_transactions SET coins = ?, transaction_type = ?, source = ?, paper_group_id = ? WHERE transaction_id = ?";
    const result = await query(sql, [transactionData.coins, transactionData.transaction_type, transactionData.source, transactionData.paper_group_id, transactionId]);

    if(result.affectedRows === 0) throw new Error("Error while updating coin transaction.");
    return result;
}

export const revisionCoinTransactionsDao = {
    getAllRevisionCoinTransactions,
    getRevisionCoinTransactionsByUserId,
    createRevisionCoinTransaction,
    updateRevisionCoinTransaction
} 