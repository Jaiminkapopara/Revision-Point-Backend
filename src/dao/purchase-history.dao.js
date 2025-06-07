import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE purchase_history (
//     paper_purchase_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NULL,
//     purchase_method enum('money', 'coin') NULL,
//     amount VARCHAR(255) NULL,
//     coins_spent INT NULL,
//     paper_group_id VARCHAR(255) NULL,
//     paper_id VARCHAR(255) NULL,

//     CONSTRAINT fk_purchase_paper_group FOREIGN KEY (paper_group_id) REFERENCES paper_groups(paper_group_id),
//     CONSTRAINT fk_purchase_paper FOREIGN KEY (paper_id) REFERENCES academic_papers(paper_id),
//     CONSTRAINT fk_purchase_coin_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CHECK (
//         (purchase_method='money' AND amount IS NOT NULL AND coins_spent IS NULL)
//         OR
//         (purchase_method='coin'  AND coins_spent   IS NOT NULL AND amount IS NULL)
//     )
// );

const getAllUserPurchasesHistory = async () => {
    const sql = `SELECT * FROM purchase_history`;
    return await query(sql);
}

const getPurchaseHistoryByUserId = async (userId) => {
    const sql = `SELECT ph.*, paper_groups.paper_group_title, academic_papers.paper_title FROM purchase_history ph LEFT JOIN paper_groups ON paper_groups.paper_group_id = ph.paper_group_id LEFT JOIN academic_papers ON academic_papers.paper_id = ph.paper_id WHERE ph.user_id = ?`;
    return await query(sql, [userId]);
}

const createPurchaseHistory = async (historyData, userId) => {
    if (!userId) throw new Error("userId is required to create purchase history.");
    if (!historyData.purchase_method) throw new Error("purchase_method is required to create purchase history.");
    if (!historyData.amount && !historyData.coins_spent) throw new Error("amount or coins spent is required to create purchase history.");
    if (!historyData.paper_group_id && !historyData.paper_id) throw new Error("paper group id or paper id is required to create purchase history.");

    const sql = "INSERT INTO purchase_history (paper_purchase_id, user_id, purchase_method, amount, coins_spent, paper_group_id, paper_id) VALUES (?, ?, ?, ?, ?, ?, ?)";
    const result = await query(sql, [uuidv4(), userId, historyData.purchase_method, historyData.amount, historyData.coins_spent, historyData?.paper_group_id, historyData?.paper_id]);

    if (result.affectedRows === 0) throw new Error("Error while creating purchase history.");
    return result;
}

export const purchaseHistoryDao = {
    getAllUserPurchasesHistory,
    getPurchaseHistoryByUserId,
    createPurchaseHistory
}