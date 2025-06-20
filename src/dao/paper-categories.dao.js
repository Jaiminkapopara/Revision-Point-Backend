import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE paper_categories (
//     paper_category_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     paper_category_title VARCHAR(50) NOT NULL,
//     paper_category_description TEXT NULL, 
//     paper_type ENUM('past_paper', 'mock', 'assessment') DEFAULT 'past_paper',
//     age_group VARCHAR(255) NOT NULL,
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

//     CONSTRAINT uq_paper_category_title UNIQUE (paper_category_title), 
//     CONSTRAINT fk_paper_category_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_paper_category_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );

const getAllPaperCategories = async () => {
    const sql = `SELECT * FROM paper_categories`;
    const result = await query(sql);
    return result;
};

const getActivePaperCategories = async () => {
    const sql = `SELECT * FROM paper_categories WHERE status = 'active'`;
    const result = await query(sql);
    return result;
}

const getPaperCategoryById = async (paperCategoryId) => {
    if (!paperCategoryId) throw new Error('paperCategoryId is required to get getPaperCategoryById')

    const sql = `SELECT * FROM paper_categories WHERE paper_category_id = ?`;
    const result = await query(sql, [paperCategoryId]);

    if (!result.length) throw new Error(`paper category with ${paperCategoryId} not found in getPaperCategoryById`);

    return result[0];
};

const getPaperCategoryByPaperType = async (paperType) => {
    if (!paperType) throw new Error('paperType is required to get getPaperCategoryByPaperType')

    const sql = `SELECT * FROM paper_categories WHERE paper_type = ? AND status = 'active'`;
    const result = await query(sql, [paperType]);

    return result;
}

const getPaperCategoryByAgeGroup = async (ageGroup, paperType) => {
    if (!ageGroup) throw new Error('ageGroup is required to get getPaperCategoryByAgeGroup')

    let sql = `SELECT * FROM paper_categories WHERE age_group = ? AND status = 'active'`;
    if (paperType) sql += ` AND paper_type = ?`;
    const params = [ageGroup];
    if (paperType) params.push(paperType);
    const result = await query(sql, params);

    return result;
}

const createPaperCategory = async (categoryData, useId) => {
    if (!categoryData.paper_category_title) throw new Error("paper category title is required to create a new paper category.");
    if (!categoryData.paper_type) throw new Error("paper type is required to create a new paper category.");
    if (!categoryData.age_group) throw new Error("age group is required to create a new paper category.");
    if (!useId) throw new Error("created by user id is required to create a new paper category.");

    const sql = `INSERT INTO paper_categories (paper_category_id, paper_category_title, paper_category_description, paper_type, age_group, status, created_by) VALUES (?,?,?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), categoryData.paper_category_title, categoryData.paper_category_description, categoryData.paper_type, categoryData.age_group, categoryData.status, useId]);
    return result;
}

const updatePaperCategory = async (paperCategoryId, categoryData, useId) => {
    if (!paperCategoryId) throw new Error("paperCategoryId is required to update paper category.");
    if (!categoryData.paper_category_title) throw new Error("paper category title is required to update a paper category.");
    if (!categoryData.paper_type) throw new Error("paper type is required to update a paper category.");
    if (!categoryData.age_group) throw new Error("age group is required to update a paper category.");
    if (!useId) throw new Error("userId is required to update a board.");

    const sql = `UPDATE paper_categories SET paper_category_title =?, paper_category_description =?, paper_type =?, age_group =?, updated_by =?, status =? WHERE paper_category_id =?`;
    const result = await query(sql, [categoryData.paper_category_title, categoryData.paper_category_description, categoryData.paper_type, categoryData.age_group, useId, categoryData.status, paperCategoryId]);

    if (!result.affectedRows) throw new Error(`paper category with ${paperCategoryId} not found in updatePaperCategory`);
    return result;
}

const deletePaperCategory = async (paperCategoryId, useId) => {
    if (!paperCategoryId) throw new Error("paperCategoryId is required to delete a paper category.");
    if (!useId) throw new Error("userId is required to delete a paper category.");

    const sql = `DELETE FROM paper_categories WHERE paper_category_id =?`;
    const result = await query(sql, [paperCategoryId]);

    if (!result.affectedRows) throw new Error(`paper category with ${paperCategoryId} not found in deletePaperCategory`);
    return result;
}

export const paperCategoriesDao = {
    getAllPaperCategories,
    getActivePaperCategories,
    getPaperCategoryById,
    getPaperCategoryByPaperType,
    getPaperCategoryByAgeGroup,
    createPaperCategory,
    updatePaperCategory,
    deletePaperCategory,
};