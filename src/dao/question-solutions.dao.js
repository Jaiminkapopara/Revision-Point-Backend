import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE question_solutions (
//     solution_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL, 
//     solution_image VARCHAR(255) NULL,
//     solution_text TEXT NULL,

//     CONSTRAINT fk_solution_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_solution_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_solution_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

const getSolutionByQuestionId = async (questionId) => {
    if (!questionId) throw new Error("questionId is required to get a solution.");

    const sql = `SELECT * FROM question_solutions WHERE question_id =?`;
    const result = await query(sql, [questionId]);

    if (!result.length) throw new Error(`Solution for question ${questionId} not found in getSolutionByQuestionId.`);

    return result;
}

const createSolution = async (solutionData, userId) => {
    if (!solutionData.question_id) throw new Error("questionId is required to create a solution.");
    if (!solutionData.solution_image && !solutionData.solution_text) throw new Error("solution image or solution text is required to create a solution.");
    if (!userId) throw new Error("created by userId is required to create a solution.");

    const sql = `INSERT INTO question_solutions (solution_id, question_id, solution_image, solution_text, created_by) VALUES (?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), solutionData.question_id, solutionData.solution_image, solutionData.solution_text, userId]);
    return result;
}

const updateSolution = async (solutionId, solutionData, userId) => {
    if (!solutionId) throw new Error("solutionId is required to update solution.");
    if (!solutionData.question_id) throw new Error("questionId is required to update a solution.");
    if (!solutionData.solution_image && !solutionData.solution_text) throw new Error("solution image or solution text is required to update a solution.");
    if (!userId) throw new Error("updated by userId is required to update a solution.");

    const sql = `UPDATE question_solutions SET question_id =?, solution_image =?, solution_text =?, updated_by =? WHERE solution_id =?`;
    const result = await query(sql, [solutionData.question_id, solutionData.solution_image, solutionData.solution_text, userId, solutionId]);

    if (!result.affectedRows) throw new Error(`solution with ${solutionId} not found in updateSolution.`);
    
    return result;
}

const deleteSolution = async (solutionId, userId) => {
    if (!solutionId) throw new Error("solutionId is required to delete solution.");
    if (!userId) throw new Error("deleted by userId is required to delete a solution.");

    const sql = `DELETE FROM question_solutions WHERE solution_id =? AND updated_by =?`;
    const result = await query(sql, [solutionId, userId]);

    if (!result.affectedRows) throw new Error(`solution with ${solutionId} not found in deleteSolution.`);
    
    return result;
}

export const questionSolutionsDao = {
    getSolutionByQuestionId,
    createSolution,
    updateSolution,
    deleteSolution,
}