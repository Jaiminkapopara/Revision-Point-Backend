import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE question_hints (
//     hint_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL,
//     hint_text VARCHAR(255) NOT NULL,
    
//     CONSTRAINT fk_hint_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_hint_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_hint_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

const getHintByQuestionId =  async (questionId) => {
    if (!questionId) throw new Error("questionId is required to get hint.");

    const sql = `SELECT * FROM question_hints WHERE question_id =?`;
    const result = await query(sql, [questionId]);
    return result;
}

const createHint = async (hintData, userId) => {
    if(!hintData.question_id) throw new Error("questionId is required to create hint.");
    if(!hintData.hint_text) throw new Error("hintText is required to create hint.");
    if(!userId) throw new Error("createdBy userId is required to create hint.");

    const sql = `INSERT INTO question_hints (hint_id, created_by, question_id, hint_text) VALUES(?,?,?,?)`;
    const result = await query(sql, [uuidv4(), userId, hintData.question_id, hintData.hint_text]);
    return result;
}

const updateHint = async (hintId, hintData, userId) => {
    if(!hintId) throw new Error("hintId is required to update hint.");
    if(!hintData.question_id) throw new Error("questionId is required to create hint.");
    if(!hintData.hint_text) throw new Error("hintText is required to update hint.");
    if(!userId) throw new Error("updatedBy userId is required to update hint.");

    const sql = `UPDATE question_hints SET updated_by =?, question_id =?, hint_text =? WHERE hint_id =?`;
    const result = await query(sql, [userId, hintData.question_id, hintData.hint_text, hintId]);

    if (!result.affectedRows) throw new Error(`hint with ${hintId} not found in updateHint`);

    return result;
}

const deleteHint = async (hintId, userId) => {
    if(!hintId) throw new Error("hintId is required to delete hint.");
    if(!userId) throw new Error("deletedBy userId is required to delete hint.");

    const sql = `DELETE FROM question_hints WHERE hint_id =?`;
    const result = await query(sql, [hintId]);

    if (!result.affectedRows) throw new Error(`hint with ${hintId} not found in deleteHint.`);

    return result;
}

export const questionHintsDao = {
    getHintByQuestionId,
    createHint,
    updateHint,
    deleteHint,
}