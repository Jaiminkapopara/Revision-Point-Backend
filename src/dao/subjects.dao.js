import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE subjects (
//     subject_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     subject_name VARCHAR(50) NOT NULL,
//     subject_description TEXT NULL, 
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

//     CONSTRAINT uq_subject_name UNIQUE (subject_name), 
//     CONSTRAINT fk_subject_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_subject_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );

const getAllSubjects = async () => {
    const sql = `SELECT * FROM subjects`;
    const result = await query(sql);
    return result;
};

const getActiveSubjects = async () => {
    const sql = `SELECT * FROM subjects WHERE status = 'active'`;
    const result = await query(sql);
    return result;
}

const getSubjectById = async (subjectId) => {
    if(!subjectId) throw new Error('subjectId is required to get getSubjectById')

    const sql = `SELECT * FROM subjects WHERE subject_id = ?`;
    const result = await query(sql, [subjectId]);

    if (!result.length) throw new Error(`subject with ${subjectId} not found in getSubjectById`);

    return result[0];
};

const createSubject = async (subjectData, useId) => {
    if (!subjectData.subject_name) throw new Error("subject name is required to create a new subject.");
    if (!useId) throw new Error("created by user id is required to create a new subject."); 

    const sql = `INSERT INTO subjects (subject_id, subject_name, subject_description, status, created_by) VALUES (?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), subjectData.subject_name, subjectData.subject_description, subjectData.status, useId]);
    return result;
}

const updateSubject = async (subjectId, subjectData, useId) => {
    if (!subjectId) throw new Error("subjectId is required to update subject.");
    if (!subjectData.subject_name) throw new Error("subject name is required to update a subject.");
    if (!useId) throw new Error("userId is required to update a board.");
    
    const sql = `UPDATE subjects SET subject_name =?, subject_description =?, updated_by =?, status =? WHERE subject_id =?`;
    const result = await query(sql, [subjectData.subject_name, subjectData.subject_description, useId, subjectData.status, subjectId]);

    if (!result.affectedRows) throw new Error(`subject with ${subjectId} not found in updateSubject`);
    return result;
}

const deleteSubject = async (subjectId, useId) => {
    if (!subjectId) throw new Error("subjectId is required to delete a subject.");
    if (!useId) throw new Error("userId is required to delete a subject.");
    
    const sql = `DELETE FROM subjects WHERE subject_id =?`;
    const result = await query(sql, [subjectId]);

    if (!result.affectedRows) throw new Error(`subject with ${subjectId} not found in deleteSubject`);
    return result;
}

export const subjectDao = {
    getAllSubjects,
    getActiveSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject,
 };