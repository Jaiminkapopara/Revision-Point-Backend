import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE user_paper_attempts (
//     attempt_id VARCHAR(255) PRIMARY KEY, 
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 

//     user_id VARCHAR(255) NOT NULL,
//     paper_id VARCHAR(255) NOT NULL, 
    
//     CONSTRAINT fk_paper_attempt_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CONSTRAINT fk_attempt_paper FOREIGN KEY (paper_id) REFERENCES academic_papers(paper_id), 
// );

const getUserPaperAttempts = async (userId) => {
    if (!userId) throw new Error("userId is required to get user paper attempts");

    const sql = `SELECT * FROM user_paper_attempts WHERE user_id = ?`;
    const result = await query(sql, [userId]);
    return result;
}

const getUserPaperAttemptsByPaperId = async (paperId, userId) => {
    if (!paperId) throw new Error("paperId is required to get user paper attempts");
    if (!userId) throw new Error("userId is required to get user paper attempts");

    const sql = `SELECT * FROM user_paper_attempts WHERE paper_id = ? AND user_id = ?`;
    const result = await query(sql, [paperId, userId]);
    return result;
}

const createPaperAttempt = async (paperData, userId) => {
    if (!paperData.paper_id) throw new Error("paperId is required to create a new paper attempt.");
    if (!userId) throw new Error("user id is required to create a new paper attempt.");

    const sql = `INSERT INTO user_paper_attempts (attempt_id, user_id, paper_id) VALUES (?,?,?)`;
    const result = await query(sql, [uuidv4(), userId, paperData.paper_id]);
    return result;
}

export const userPaperAttemptsDao = {
    getUserPaperAttempts,
    getUserPaperAttemptsByPaperId,
    createPaperAttempt,
}