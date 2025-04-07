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
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

//     CONSTRAINT uq_school_name UNIQUE (school_name), 
//     CONSTRAINT fk_school_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_school_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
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
    if(!schoolId) throw new Error('schoolId is required to get getSchoolById')

    const sql = `SELECT * FROM schools WHERE school_id = ?`;
    const result = await query(sql, [schoolId]);

    if (!result.length) throw new Error(`school with ${schoolId} not found in getSchoolById`);

    return result[0];
};

const createSchool = async (schoolData, useId) => {
    if (!schoolData.school_name) throw new Error("school name is required to create a new school.");
    if (!useId) throw new Error("created by user id is required to create a new school."); 

    const sql = `INSERT INTO schools (school_id, school_name, school_description, status, created_by) VALUES (?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), schoolData.school_name, schoolData.school_description, schoolData.status, useId]);
    return result;
}

const updateSchool = async (schoolId, schoolData, useId) => {
    if (!schoolId) throw new Error("schoolId is required to update school.");
    if (!schoolData.school_name) throw new Error("school name is required to update a school.");
    if (!useId) throw new Error("userId is required to update a board.");
    
    const sql = `UPDATE schools SET school_name =?, school_description =?, updated_by =?, status =? WHERE school_id =?`;
    const result = await query(sql, [schoolData.school_name, schoolData.school_description, useId, schoolData.status, schoolId]);

    if (!result.affectedRows) throw new Error(`school with ${schoolId} not found in updateSchool`);
    return result;
}

const deleteSchool = async (schoolId, useId) => {
    if (!schoolId) throw new Error("schoolId is required to delete a school.");
    if (!useId) throw new Error("userId is required to delete a school.");
    
    const sql = `DELETE FROM schools WHERE school_id =?`;
    const result = await query(sql, [schoolId]);

    if (!result.affectedRows) throw new Error(`school with ${schoolId} not found in deleteSchool`);
    return result;
}

export const schoolDao = {
    getAllSchools,
    getActiveSchools,
    getSchoolById,
    createSchool,
    updateSchool,
    deleteSchool,
 };