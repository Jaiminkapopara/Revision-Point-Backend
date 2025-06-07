import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE user_academic_paper_access (
//     academic_paper_access_id VARCHAR(255) PRIMARY KEY,
//     user_id VARCHAR(255) NOT NULL,
//     paper_id VARCHAR(255) NOT NULL,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     CONSTRAINT fk_uapa_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CONSTRAINT fk_uapa_pg FOREIGN KEY (paper_id) REFERENCES academic_papers(paper_id),
//     UNIQUE(user_id, paper_id)
// );   

const getUserAcademicPaperAccess = async (userId) => {
    const sql = `SELECT 
                    upga.*,
                    academic_papers.*
                FROM user_academic_paper_access upga
                LEFT JOIN academic_papers ON academic_papers.paper_id = upga.paper_id 
                WHERE upga.user_id = ?`;
    const result = await query(sql, [userId]);
    return result;
}

const getUserAcademicPaperAccessByPaperId = async (paperId, userId) => {
    const sql = `SELECT * FROM user_academic_paper_access WHERE paper_id = ? AND user_id = ?`;
    const result = await query(sql, [paperId, userId]);

    if (result.length < 0) throw new Error("paper access not found.");

    return result[0];
}

const getAcademicPaperAccessByUniqueId = async (paperAccessId) => {
    const sql = `SELECT * FROM user_academic_paper_access WHERE academic_paper_access_id = ?`;
    const result = await query(sql, [paperAccessId]);

    if (!result.length) throw new Error("paper access not found.");

    return result;
}

const createAcademicPaperAccess = async (paperData, useId) => {
    if (!paperData.paper_id) throw new Error("standard title is required to create a new paper access.");
    if (!useId) throw new Error("user id is required to create a new paper access.");

    const sql = `INSERT INTO user_academic_paper_access (academic_paper_access_id, paper_id, user_id) VALUES (?,?,?)`;
    const result = await query(sql, [uuidv4(), paperData.paper_id, useId]);
    return result;
}

export const userAcademicPaperAccessDao = {
    getUserAcademicPaperAccess,
    getUserAcademicPaperAccessByPaperId,
    getAcademicPaperAccessByUniqueId,
    createAcademicPaperAccess
}