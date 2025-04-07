import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE standards (
//     standard_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     standard_title VARCHAR(50) NOT NULL,
//     standard_description TEXT NULL, 
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

//     CONSTRAINT uq_standard_name UNIQUE (standard_title), 
//     CONSTRAINT fk_standard_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_standard_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );

const getAllStandards = async () => {
    const sql = `SELECT * FROM standards`;
    const result = await query(sql);
    return result;
};

const getActiveStandards = async () => {
    const sql = `SELECT * FROM standards WHERE status = 'active'`;
    const result = await query(sql);
    return result;
}

const getStandardById = async (standardId) => {
    if(!standardId) throw new Error('standardId is required to get getStandardById')

    const sql = `SELECT * FROM standards WHERE standard_id = ?`;
    const result = await query(sql, [standardId]);

    if (!result.length) throw new Error(`standard with ${standardId} not found in getStandardById`);

    return result[0];
};

const createStandard = async (standardData, useId) => {
    if (!standardData.standard_title) throw new Error("standard title is required to create a new standard.");
    if (!useId) throw new Error("created by user id is required to create a new standard."); 

    const sql = `INSERT INTO standards (standard_id, standard_title, standard_description, status, created_by) VALUES (?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), standardData.standard_title, standardData.standard_description, standardData.status, useId]);
    return result;
}

const updateStandard = async (standardId, standardData, useId) => {
    if (!standardId) throw new Error("standardId is required to update standard.");
    if (!standardData.standard_title) throw new Error("standard title is required to update a standard.");
    if (!useId) throw new Error("userId is required to update a board.");
    
    const sql = `UPDATE standards SET standard_title =?, standard_description =?, updated_by =?, status =? WHERE standard_id =?`;
    const result = await query(sql, [standardData.standard_title, standardData.standard_description, useId, standardData.status, standardId]);

    if (!result.affectedRows) throw new Error(`standard with ${standardId} not found in updateStandard`);
    return result;
}

const deleteStandard = async (standardId, useId) => {
    if (!standardId) throw new Error("standardId is required to delete a standard.");
    if (!useId) throw new Error("userId is required to delete a standard.");
    
    const sql = `DELETE FROM standards WHERE standard_id =?`;
    const result = await query(sql, [standardId]);

    if (!result.affectedRows) throw new Error(`standard with ${standardId} not found in deleteStandard`);
    return result;
}

export const standardDao = {
    getAllStandards,
    getActiveStandards,
    getStandardById,
    createStandard,
    updateStandard,
    deleteStandard,
 };