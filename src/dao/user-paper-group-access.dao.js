import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE user_paper_group_access (
//     paper_group_access_id VARCHAR(255) PRIMARY KEY,
//     user_id VARCHAR(255) NOT NULL,
//     paper_group_id VARCHAR(255) NOT NULL,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     CONSTRAINT fk_upga_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CONSTRAINT fk_upga_pg FOREIGN KEY (paper_group_id) REFERENCES paper_groups(paper_group_id),
//     UNIQUE(user_id, paper_group_id)
// );

const getUserPaperGroupAccess = async (userId) => {
    const sql = `SELECT * FROM user_paper_group_access WHERE user_id = ?`;
    const result = await query(sql, [userId]);
    return result;
}

const getPaperAccessByUniqueId = async (paperAccessId) => {
    const sql = `SELECT * FROM user_paper_group_access WHERE paper_group_access_id = ?`;
    const result = await query(sql, [paperAccessId]);

    if(!result.length) throw new Error("paper group access not found.");

    return result;
}

const createPaperGroupAccess = async (paperGroupData, useId) => {
    if (!paperGroupData.paper_group_id) throw new Error("standard title is required to create a new paper group access.");
    if (!useId) throw new Error("user id is required to create a new paper group access."); 

    const sql = `INSERT INTO user_paper_group_access (paper_group_access_id, paper_group_id, user_id) VALUES (?,?,?)`;
    const result = await query(sql, [uuidv4(), paperGroupData.paper_group_id, useId]);
    return result;
}

export const userPaperGroupAccessDao = {
    getUserPaperGroupAccess,
    getPaperAccessByUniqueId,
    createPaperGroupAccess
}