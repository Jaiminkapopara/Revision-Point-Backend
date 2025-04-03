import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE fill_in_blank_answers (
//     answer_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL, 
//     answer_text VARCHAR(255) NULL,
//     sequence_number INT NOT NULL,

//     CONSTRAINT fk_answer_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_answer_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_answer_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

const getFillInBlankByQuestionId = async (questionId) => {
    const sql = `SELECT * FROM fill_in_blank_answers WHERE question_id =?`;
    const result = await query(sql, [questionId]);
    return result;
}

const createFillInBlank = async (fillData, userId) => {
    if (!fillData.question_id) throw new Error("questionId is required to create option.")
    if (!fillData.answer_text) throw new Error("FillInBlankText  is required to create option.")
    if (!fillData.sequence_number) throw new Error("sequenceNumber is required to create option.")
    if (!userId) throw new Error("userId is required to create option.")

    const sql = `INSERT INTO fill_in_blank_answers (answer_id, created_by, question_id, answer_text, sequence_number) VALUES (?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), userId, fillData.question_id, fillData.answer_text, fillData.sequence_number]);
    return result;
}

export const fillInBlankDao = {
    getFillInBlankByQuestionId,
    createFillInBlank
}