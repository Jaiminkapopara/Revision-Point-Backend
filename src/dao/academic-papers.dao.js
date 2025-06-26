import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// todo add school and age

// CREATE TABLE academic_papers (
//     paper_id VARCHAR(255) PRIMARY KEY, 
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     paper_title VARCHAR(50) NOT NULL,
//     paper_description TEXT NULL, 
//     board_id VARCHAR(255) NULL,
//     -- subject_id VARCHAR(255) NOT NULL,
//     paper_year INT NULL,
//     difficulty_level ENUM('easy', 'moderate', 'hard') DEFAULT 'moderate',
//     -- paper_type ENUM('past_paper', 'mock', 'practice') DEFAULT 'past_paper',
//     duration INT NOT NULL,
//     total_marks INT NOT NULL,
//     paper_image_path VARCHAR(255) NULL,
//     is_premium TINYINT(1) DEFAULT 1,  
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
//     paper_group_id VARCHAR(255) NOT NULL,
//     school_id VARCHAR(255) NULL,
//     topics JSON NULL,
//     price DECIMAL(10, 2), 

//     CONSTRAINT fk_paper_board FOREIGN KEY (board_id) REFERENCES education_boards(education_board_id),
//     -- CONSTRAINT fk_paper_subject FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
//     CONSTRAINT fk_paper_group FOREIGN KEY (paper_group_id) REFERENCES paper_groups(paper_group_id),
//     CONSTRAINT fk_paper_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
//     CONSTRAINT fk_paper_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_paper_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );


const getAllAcademicPapers = async () => {
   const sql = `SELECT 
                    ap.*,
                    eb.board_name,
                    pg.paper_group_title,
                    schools.school_name
                 FROM academic_papers ap
                 LEFT JOIN 
                    education_boards eb 
                    ON ap.board_id = eb.education_board_id
                 LEFT JOIN 
                    paper_groups pg
                    ON pg.paper_group_id = ap.paper_group_id
                 LEFT JOIN 
                    schools
                    ON schools.school_id = ap.school_id
                 ORDER BY ap.created_at DESC
                 `;
   const result = await query(sql);
   return result;
}

const getActiveAcademicPapers = async () => {
   const sql = `SELECT 
                    ap.*,
                    eb.board_name,
                    pg.paper_group_title,
                    schools.school_name
                 FROM academic_papers ap
                 LEFT JOIN 
                    education_boards eb 
                    ON ap.board_id = eb.education_board_id
                 LEFT JOIN 
                    paper_groups pg
                    ON pg.paper_group_id = ap.paper_group_id
                 LEFT JOIN 
                    schools
                    ON schools.school_id = ap.school_id
                 WHERE ap.status = 'active'
                 ORDER BY ap.created_at DESC`;
   const result = await query(sql);
   return result;
}

const getActiveAcademicPapersByGroupId = async (paperGroupId) => {
   if (!paperGroupId) throw new Error("paperGroupId is required to get active academic papers.");

   const sql = `SELECT 
                    ap.*,
                    eb.board_name,
                    pg.paper_group_title,
                    schools.school_name
                 FROM academic_papers ap
                 LEFT JOIN 
                    education_boards eb 
                    ON ap.board_id = eb.education_board_id
                 LEFT JOIN 
                    paper_groups pg
                    ON pg.paper_group_id = ap.paper_group_id
                 LEFT JOIN 
                    schools
                    ON schools.school_id = ap.school_id
                 WHERE ap.status = 'active' AND ap.paper_group_id = ?`;
   const result = await query(sql, [paperGroupId]);
   return result;
}

const getAcademicPaperById = async (paperId) => {
   if (!paperId) throw new Error("paperId is required to get getAcademicPaperById.");

   const sql = `SELECT 
                    ap.*,
                    ap.price as academic_paper_price,
                    eb.board_name,
                    pg.paper_group_title,
                    pg.price,
                    schools.school_name
                 FROM academic_papers ap
                 LEFT JOIN 
                    education_boards eb 
                    ON ap.board_id = eb.education_board_id
                 LEFT JOIN 
                    paper_groups pg
                    ON pg.paper_group_id = ap.paper_group_id
                 LEFT JOIN 
                    schools
                    ON schools.school_id = ap.school_id
                 WHERE ap.paper_id =?`;
   const result = await query(sql, [paperId]);

   if (!result.length) throw new Error(`paper with ${paperId} not found in getAcademicPaperById `);

   return result[0];
}

const getPaperTypeByPaperId = async (paperId) => {
   if (!paperId) throw new Error("paperId is required to get paper type.");

   const sql = `SELECT 
                    pc.paper_type 
                FROM academic_papers
                LEFT JOIN paper_groups pg ON pg.paper_group_id = academic_papers.paper_group_id
                LEFT JOIN paper_categories pc ON pc.paper_category_id = pg.paper_category_id
                WHERE academic_papers.paper_id = ?`;
   const result = await query(sql, [paperId]);

   if (!result.length) throw new Error(`paper with ${paperId} not found in getPaperTypeByPaperId`);

   return result[0].paper_type;
}

const getFreeActiveAcademicPapersBySchoolId = async (schoolId) => {
   const sql = `SELECT 
                    ap.*,
                    eb.board_name,
                    pg.paper_group_title,
                    pg.paper_category_id,
                    schools.school_name
                 FROM academic_papers ap
                 LEFT JOIN 
                    education_boards eb 
                    ON ap.board_id = eb.education_board_id
                 LEFT JOIN 
                    paper_groups pg
                    ON pg.paper_group_id = ap.paper_group_id
                 LEFT JOIN 
                    schools
                    ON schools.school_id = ap.school_id
                 WHERE ap.school_id = ? AND ap.is_premium = 0
                 ORDER BY ap.created_at DESC`;
   const result = await query(sql, schoolId);
   return result;
}

const createAcademicPaper = async (academicPaperData, userId) => {
   if (!academicPaperData.paper_title) throw new Error("paper title is required to create a new paper.");
   // if (!academicPaperData.board_id) throw new Error("boardId is required to create a new paper.");
   // if (!academicPaperData.paper_year) throw new Error("paper year is required to create a new paper.");
   if (!academicPaperData.difficulty_level) throw new Error("difficulty level is required to create a new paper.");
   if (!academicPaperData.duration) throw new Error("duration is required to create a new paper.");
   if (!academicPaperData.total_marks) throw new Error("total marks is required to create a new paper.");
   if (!academicPaperData.status) throw new Error("status is required to create a new paper.");
   if (!academicPaperData.is_premium) throw new Error("is_premium is required to create a new paper.")
   if (!academicPaperData.paper_group_id) throw new Error("paper group is required to create a new paper.")
   // if (!academicPaperData.school_id) throw new Error("school is required to create a new paper.")

   const sql = `INSERT INTO academic_papers (paper_id, created_by, paper_title, paper_description, board_id, paper_year, difficulty_level, duration, total_marks, paper_image_path, is_premium, status, paper_group_id, school_id, topics, price) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
   const result = await query(sql, [academicPaperData.paper_id, userId, academicPaperData.paper_title, academicPaperData.paper_description, academicPaperData.board_id || null, academicPaperData.paper_year || null, academicPaperData.difficulty_level, academicPaperData.duration, academicPaperData.total_marks, academicPaperData.paper_image_path, academicPaperData.is_premium, academicPaperData.status, academicPaperData.paper_group_id, academicPaperData.school_id || null, JSON.stringify(academicPaperData.topics), academicPaperData.price]);
   return result;
}

const updateAcademicPaper = async (paperId, academicPaperData, userId) => {
   if (!paperId) throw new Error("paperId is required to update academicPaper.");
   if (!academicPaperData.paper_title) throw new Error("paper title is required to update academicPaper.");
   // if (!academicPaperData.board_id) throw new Error("boardId is required to update academicPaper.");
   // if (!academicPaperData.paper_year) throw new Error("paper year is required to update academicPaper.");
   if (!academicPaperData.difficulty_level) throw new Error("difficulty level is required to update academicPaper.");
   if (!academicPaperData.duration) throw new Error("duration is required to update academicPaper.");
   if (!academicPaperData.total_marks) throw new Error("total marks is required to update academicPaper.");
   if (!academicPaperData.status) throw new Error("status is required to update academicPaper.");
   if (!academicPaperData.is_premium) throw new Error("is_premium is required to update academicPaper.")
   if (!academicPaperData.paper_group_id) throw new Error("paper group is required to update paper.")
   // if (!academicPaperData.school_id) throw new Error("school is required to update paper.")

   const sql = `UPDATE academic_papers SET paper_title =?, paper_description =?, board_id =?, paper_year =?, difficulty_level =?, duration =?, total_marks =?, paper_image_path =?, is_premium =?, status =?, updated_by =?, paper_group_id =?, school_id =?, topics =?, price =? WHERE paper_id =?`;
   const result = await query(sql, [academicPaperData.paper_title, academicPaperData.paper_description, academicPaperData.board_id || null, academicPaperData.paper_year || null, academicPaperData.difficulty_level, academicPaperData.duration, academicPaperData.total_marks, academicPaperData.paper_image_path, academicPaperData.is_premium, academicPaperData.status, userId, academicPaperData.paper_group_id, academicPaperData.school_id || null, JSON.stringify(academicPaperData.topics), academicPaperData.price, paperId]);

   if (!result.affectedRows) throw new Error(`paper with ${paperId} not found in updateAcademicPaper.`);

   return result;
}

// TODO: attachment
const deleteAcademicPaper = async (paperId, userId) => {
   if (!paperId) throw new Error("paperId is required to delete academicPaper.");
   if (!userId) throw new Error("deleted by userId is required to delete a paper.");

   const sql = `DELETE FROM academic_papers WHERE paper_id =?`;
   const result = await query(sql, [paperId, userId]);

   if (!result.affectedRows) throw new Error(`paper with ${paperId} not found in deleteAcademicPaper.`);

   return result;
}

export const academicPapersDao = {
   getAllAcademicPapers,
   getActiveAcademicPapers,
   getActiveAcademicPapersByGroupId,
   getAcademicPaperById,
   getPaperTypeByPaperId,
   getFreeActiveAcademicPapersBySchoolId,
   createAcademicPaper,
   updateAcademicPaper,
   deleteAcademicPaper,
} 