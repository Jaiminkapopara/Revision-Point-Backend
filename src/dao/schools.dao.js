import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE schools (
//     school_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     school_name VARCHAR(50) NOT NULL,
//     school_description TEXT NULL, 
//     logo_path VARCHAR(255) NULL,
//     website_url VARCHAR(255) NULL,
//     contact_number VARCHAR(255) NULL,
//     contact_email VARCHAR(255) NULL,
//     location VARCHAR(255) NULL,
//     year_of_establishment INT NULL,
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

//     CONSTRAINT uq_school_name UNIQUE (school_name), 
//     CONSTRAINT fk_school_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_school_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );

// CREATE TABLE  school_exams (
//     school_exam_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     school_id VARCHAR(255) NOT NULL,
//     exam_name VARCHAR(255),         
//     exam_date DATE,
//     exam_board VARCHAR(255),                  
//     syllabus TEXT,

//     CONSTRAINT uq_exam_name UNIQUE (exam_name), 
//     CONSTRAINT fk_exam_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_exam_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),
//     CONSTRAINT fk_exam_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
//     CONSTRAINT fk_exam_exam_board FOREIGN KEY (exam_board) REFERENCES education_boards(education_board_id)
// );

// CREATE TABLE school_interview_tips (
//     school_interview_tip_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     school_id VARCHAR(255) NOT NULL,
//     tip_title VARCHAR(255),
//     tip_content TEXT,

//     CONSTRAINT fk_tip_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
//     CONSTRAINT fk_tip_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_tip_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );

// CREATE TABLE school_faqs (
//     school_faq_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     school_id VARCHAR(255) NOT NULL,
//     question TEXT NOT NULL,
//     answer TEXT,

//     CONSTRAINT fk_faq_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
//     CONSTRAINT fk_faq_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_faq_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );


const getAllSchools = async () => {
    const sql = `SELECT * FROM schools`;
    const result = await query(sql);
    return result;
};

const getActiveSchools = async () => {
    const sql = `SELECT * FROM schools WHERE status = 'active'`;
    const result = await query(sql);
    return result;
}

const getSchoolById = async (schoolId) => {
    if (!schoolId) throw new Error('schoolId is required to get getSchoolById')

    const sql = `SELECT * FROM schools WHERE school_id = ?`;
    const result = await query(sql, [schoolId]);

    if (!result.length) throw new Error(`school with ${schoolId} not found in getSchoolById`);

    return result[0];
};

const createSchool = async (schoolData, userId) => {
    if (!schoolData.school_name) throw new Error("school name is required to create a new school.");
    if (!userId) throw new Error("created by user id is required to create a new school.");

    const sql = `INSERT INTO schools (school_id, school_name, school_description, logo_path, website_url, contact_number, contact_email, location, year_of_establishment, status, created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), schoolData.school_name, schoolData.school_description, schoolData.logo_path, schoolData.website_url, schoolData.contact_number, schoolData.contact_email, schoolData.location, schoolData.year_of_establishment, schoolData.status, userId]);
    return result;
}

const updateSchool = async (schoolId, schoolData, userId) => {
    if (!schoolId) throw new Error("schoolId is required to update school.");
    if (!schoolData.school_name) throw new Error("school name is required to update a school.");
    if (!userId) throw new Error("userId is required to update a board.");

    const sql = `UPDATE schools SET school_name =?, school_description =?, logo_path =?, website_url =?, contact_number =?, contact_email =?, location =?, year_of_establishment =?, updated_by =?, status =? WHERE school_id =?`;
    const result = await query(sql, [schoolData.school_name, schoolData.school_description, schoolData.logo_path, schoolData.website_url, schoolData.contact_number, schoolData.contact_email, schoolData.location, schoolData.year_of_establishment, userId, schoolData.status, schoolId]);

    if (!result.affectedRows) throw new Error(`school with ${schoolId} not found in updateSchool`);
    return result;
}

const deleteSchool = async (schoolId, userId) => {
    if (!schoolId) throw new Error("schoolId is required to delete a school.");
    if (!userId) throw new Error("userId is required to delete a school.");

    const sql = `DELETE FROM schools WHERE school_id =?`;
    const result = await query(sql, [schoolId]);

    if (!result.affectedRows) throw new Error(`school with ${schoolId} not found in deleteSchool`);
    return result;
}

/*--------------------------------------------------*/
/*                    SCHOOL EXAMS                  */
/*--------------------------------------------------*/
const createSchoolExam = async (schoolExamData, userId) => {
    if (!schoolExamData.exam_name) throw new Error("exam name is required to create a new exam.");
    if (!schoolExamData.school_id) throw new Error("school id is required to create a new exam.");
    if (!userId) throw new Error("created by user id is required to create a new exam.");

    const sql = `INSERT INTO school_exams (school_exam_id, school_id, exam_name, exam_date, exam_board, syllabus, created_by) VALUES (?,?,?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), schoolExamData.school_id, schoolExamData.exam_name, schoolExamData.exam_date, schoolExamData.exam_board, schoolExamData.syllabus, userId]);
    return result;
}

const updateSchoolExam = async (schoolExamId, schoolExamData, userId) => {
    if (!schoolExamId) throw new Error("schoolExamId is required to update exam.");
    if (!schoolExamData.exam_name) throw new Error("exam name is required to update a exam.");
    if (!schoolExamData.school_id) throw new Error("school id is required to update a exam.");
    if (!userId) throw new Error("userId is required to update a exam.");

    const sql = `UPDATE school_exams SET exam_name =?, exam_date =?, exam_board =?, syllabus =?, updated_by =? WHERE school_exam_id =?`;
    const result = await query(sql, [schoolExamData.exam_name, schoolExamData.exam_date, schoolExamData.exam_board, schoolExamData.syllabus, userId, schoolExamId]);

    return result;
}

const getSchoolExamById = async (schoolExamId) => {
    if (!schoolExamId) throw new Error("schoolExamId is required to get school exam.");

    const sql = `SELECT * FROM school_exams WHERE school_exam_id =?`;
    const result = await query(sql, [schoolExamId]);
    return result[0];
}

const getSchoolExamsBySchoolId = async (schoolId) => {
    if (!schoolId) throw new Error("schoolId is required to get school exams.");

    const sql = `SELECT school_exams.*, education_boards.board_name FROM school_exams LEFT JOIN education_boards ON school_exams.exam_board = education_boards.education_board_id WHERE school_id =?`;
    const result = await query(sql, [schoolId]);
    return result;
}

const deleteSchoolExam = async (schoolExamId, userId) => {
    if (!schoolExamId) throw new Error("schoolExamId is required to delete a exam.");
    if (!userId) throw new Error("userId is required to delete a exam.");

    const sql = `DELETE FROM school_exams WHERE school_exam_id =?`;
    const result = await query(sql, [schoolExamId]);

    if (!result.affectedRows) throw new Error(`exam with ${schoolExamId} not found in deleteSchoolExam`);
    return result;
}

/*--------------------------------------------------*/
/*               SCHOOL INTERVIEW TIPS              */
/*--------------------------------------------------*/
const createSchoolInterviewTip = async (schoolInterviewTipData, userId) => {
    if (!schoolInterviewTipData.tip_title) throw new Error("tip title is required to create a new tip.");
    if (!schoolInterviewTipData.school_id) throw new Error("school id is required to create a new tip.");
    if (!userId) throw new Error("created by user id is required to create a new tip.");

    const sql = `INSERT INTO school_interview_tips (school_interview_tip_id, school_id, tip_title, tip_content, created_by) VALUES (?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), schoolInterviewTipData.school_id, schoolInterviewTipData.tip_title, schoolInterviewTipData.tip_content, userId]);
    return result;
}

const updateSchoolInterviewTip = async (schoolInterviewTipId, schoolInterviewTipData, userId) => {
    if (!schoolInterviewTipId) throw new Error("schoolInterviewTipId is required to update tip.");
    if (!schoolInterviewTipData.tip_title) throw new Error("tip title is required to update a tip.");
    if (!userId) throw new Error("userId is required to update a tip.");

    const sql = `UPDATE school_interview_tips SET tip_title =?, tip_content =?, updated_by =? WHERE school_interview_tip_id =?`;
    const result = await query(sql, [schoolInterviewTipData.tip_title, schoolInterviewTipData.tip_content, userId, schoolInterviewTipId]);

    return result;
}

const getSchoolInterviewTipById = async (schoolInterviewTipId) => {
    if (!schoolInterviewTipId) throw new Error("schoolInterviewTipId is required to get school interview tip.");

    const sql = `SELECT * FROM school_interview_tips WHERE school_interview_tip_id =?`;
    const result = await query(sql, [schoolInterviewTipId]);
    return result[0];
}

const getSchoolInterviewTipsBySchoolId = async (schoolId) => {
    if (!schoolId) throw new Error("schoolId is required to get school interview tips.");

    const sql = `SELECT * FROM school_interview_tips WHERE school_id =?`;
    const result = await query(sql, [schoolId]);
    return result;
}

const deleteSchoolInterviewTip = async (schoolInterviewTipId, userId) => {
    if (!schoolInterviewTipId) throw new Error("schoolInterviewTipId is required to delete a tip.");
    if (!userId) throw new Error("userId is required to delete a tip.");

    const sql = `DELETE FROM school_interview_tips WHERE school_interview_tip_id =?`;
    const result = await query(sql, [schoolInterviewTipId]);

    return result;
}


/*--------------------------------------------------*/
/*                   SCHOOL FAQ                     */
/*--------------------------------------------------*/

const createSchoolFaq = async (schoolFaqData, userId) => {
    if (!schoolFaqData.question) throw new Error("faq question is required to create a new faq.");
    if (!schoolFaqData.school_id) throw new Error("school id is required to create a new faq.");
    if (!userId) throw new Error("created by user id is required to create a new faq.");

    const sql = `INSERT INTO school_faqs (school_faq_id, school_id, question, answer, created_by) VALUES (?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), schoolFaqData.school_id, schoolFaqData.question, schoolFaqData.answer, userId]);
    return result;
}

const updateSchoolFaq = async (schoolFaqId, schoolFaqData, userId) => {
    if (!schoolFaqId) throw new Error("schoolFaqId is required to update faq.");
    if (!schoolFaqData.question) throw new Error("faq question is required to update a faq.");
    if (!userId) throw new Error("userId is required to update a faq.");

    const sql = `UPDATE school_faqs SET question =?, answer =?, updated_by =? WHERE school_faq_id =?`;
    const result = await query(sql, [schoolFaqData.question, schoolFaqData.answer, userId, schoolFaqId]);

    return result;
}

const getSchoolFaqById = async (schoolFaqId) => {
    if (!schoolFaqId) throw new Error("schoolFaqId is required to get school faq.");

    const sql = `SELECT * FROM school_faqs WHERE school_faq_id =?`;
    const result = await query(sql, [schoolFaqId]);
    return result[0];
}

const getSchoolFaqsBySchoolId = async (schoolId) => {
    if (!schoolId) throw new Error("schoolId is required to get school faqs.");

    const sql = `SELECT * FROM school_faqs WHERE school_id =?`;
    const result = await query(sql, [schoolId]);
    return result;
}

const deleteSchoolFaq = async (schoolFaqId, userId) => {
    if (!schoolFaqId) throw new Error("schoolFaqId is required to delete a faq.");
    if (!userId) throw new Error("userId is required to delete a faq.");

    const sql = `DELETE FROM school_faqs WHERE school_faq_id =?`;
    const result = await query(sql, [schoolFaqId]);

    return result;
}

export const schoolDao = {
    getAllSchools,
    getActiveSchools,
    getSchoolById,
    createSchool,
    updateSchool,
    deleteSchool,
    createSchoolExam,
    updateSchoolExam,
    getSchoolExamById,
    getSchoolExamsBySchoolId,
    deleteSchoolExam,
    createSchoolInterviewTip,
    updateSchoolInterviewTip,
    getSchoolInterviewTipById,
    getSchoolInterviewTipsBySchoolId,
    deleteSchoolInterviewTip,
    createSchoolFaq,
    updateSchoolFaq,
    getSchoolFaqById,
    getSchoolFaqsBySchoolId,
    deleteSchoolFaq,
};