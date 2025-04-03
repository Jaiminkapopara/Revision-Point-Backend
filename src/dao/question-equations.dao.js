import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE question_equations (
//     equation_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL,
//     equation_image VARCHAR(255) NOT NULL,
    
//     CONSTRAINT fk_equation_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_equation_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_equation_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

const getEquationsByQuestionId = async (questionId) => {
    if (!questionId) throw new Error("questionId is required to get equations.");

    const sql = `SELECT * FROM question_equations WHERE question_id =?`;
    const result = await query(sql, [questionId])
    return result
}

const createEquations = async (equationData, userId) => {
    if(!equationData.question_id) throw new Error("questionId is required to create equations.");
    if(!equationData.equation_image) throw new Error("equationImage is required to create equations.")
    if(!userId) throw new Error("userId is required to create equations.");

    const sql = `INSERT INTO question_equations (equation_id, created_by, question_id, equation_image) VALUES (?,?,?,?)`;
    const result = await query(sql, [uuidv4(), userId, equationData.question_id, equationData.equation_image]);
    return result;
}

const updateEquations = async (equationId, equationData, userId) => {
    if(!equationId) throw new Error("equationId is required to update equations.");
    if(!equationData.question_id) throw new Error("questionId is required to update equations.");
    if(!equationData.equation_image) throw new Error("equationImage is required to update equations.");
    if(!userId) throw new Error("userId is required to update equations.");

    const sql = `UPDATE question_equations SET question_id =?, equation_image =?, updated_by =? WHERE equation_id =?`;
    const result = await query(sql, [equationData.question_id, equationData.equation_image, userId, equationId]);

    if (!result.affectedRows) throw new Error(`equation with ${equationId} not found in updateEquations.`);
    
    return result;
}

const deleteEquations = async (equationId, userId) => {
    if(!equationId) throw new Error("equationId is required to delete equations.");
    if(!userId) throw new Error("userId is required to delete equations.");

    const sql = `DELETE FROM question_equations WHERE equation_id =?`;
    const result = await query(sql, [equationId]);

    if (!result.affectedRows) throw new Error(`equation with ${equationId} not found in deleteEquations.`);

    return result;
}

export const questionEquationsDao = {
    getEquationsByQuestionId,
    createEquations,
    updateEquations,
    deleteEquations,
} 