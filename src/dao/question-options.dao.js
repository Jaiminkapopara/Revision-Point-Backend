import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE question_options (
//     option_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL, 
//     option_text VARCHAR(255) NULL,
//     option_image VARCHAR(255) NULL,
//     is_correct TINYINT(1) DEFAULT 0,  

//     CONSTRAINT fk_option_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_option_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_option_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

const getOptionsByQuestionId = async (questionId) => {
    const sql = `SELECT * FROM question_options WHERE question_id =?`;
    const result = await query(sql, [questionId]);
    return result;
}

const createOption = async (optionData, userId) => {
    if (!optionData.question_id) throw new Error("questionId is required to create option.")
    if (!optionData.option_text && !optionData.option_image) throw new Error("optionText or image is required to create option.")
    // if (!optionData.is_correct) throw new Error("isCorrect is required to create option.")
    if (!userId) throw new Error("userId is required to create option.")

    const sql = `INSERT INTO question_options (option_id, created_by, question_id, option_text, option_image, is_correct) VALUES (?,?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), userId, optionData.question_id, optionData.option_text, optionData.option_image, optionData.is_correct]);
    return result;
}

export const questionOptionsDao = {
    getOptionsByQuestionId,
    createOption
}
