import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE user_bookmark_question (
//     bookmark_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NOT NULL,
//     question_id VARCHAR(255) NOT NULL,
    
//     CONSTRAINT fk_bookmark_question_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
//     CONSTRAINT fk_bookmark_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

const getAllBookmarkQuestions = async () => {
    const sql = `SELECT * FROM user_bookmark_question`;
    const result = await query(sql);
    return result;
}

const getUserBookmarkQuestions = async (userId) => {    
    if (!userId) throw new Error("userId is required to get bookmark questions.");

    const sql = `SELECT * FROM user_bookmark_question WHERE user_id =?`;
    const result = await query(sql, [userId]);
    return result;
}

const createUserBookmarkQuestion = async (bookmarkData, userId) => {
    if(!bookmarkData.question_id) throw new Error("question_id is required to create bookmark question.");
    if(!userId) throw new Error("userId is required to create bookmark question.");

    const sql = `INSERT INTO user_bookmark_question (bookmark_id, user_id, question_id) VALUES (?,?,?)`;
    const result = await query(sql, [uuidv4(), userId, bookmarkData.question_id]);
    return result;
}

const deleteBookmarkQuestion = async (bookmarkId, userId) => {
    if(!bookmarkId) throw new Error("bookmarkId is required to delete bookmark question.");
    if(!userId) throw new Error("userId is required to delete bookmark question.");

    const sql = `DELETE FROM user_bookmark_question WHERE bookmark_id =? AND user_id =?`;
    const result = await query(sql, [bookmarkId, userId]);

    if (!result.affectedRows) throw new Error(`bookmark with ${bookmarkId} not found in deleteBookmarkQuestion.`);
    
    return result;
}

export const userBookmarkQuestionsDao = {
    getAllBookmarkQuestions,
    getUserBookmarkQuestions,
    createUserBookmarkQuestion,
    deleteBookmarkQuestion,
 };