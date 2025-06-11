import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from "uuid";

// CREATE TABLE paper_groups (
//     paper_group_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     paper_category_id VARCHAR(255) NOT NULL,
//     paper_group_title VARCHAR(50) NOT NULL,
//     price DECIMAL(10, 2), 
//     paper_group_description TEXT NULL,
//     paper_group_image_path VARCHAR(255) NULL,
//     subject_id VARCHAR(255) NOT NULL, 
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

//     CONSTRAINT fk_paper_category_group FOREIGN KEY (paper_category_id) REFERENCES paper_categories(paper_category_id),
//     CONSTRAINT fk_paper_group_subject_id FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
//     CONSTRAINT uq_paper_group_title UNIQUE (paper_group_title),
//     CONSTRAINT fk_paper_group_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_paper_group_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );

const getAllPaperGroups = async () => {
  const sql = `SELECT 
                    pg.*, 
                    pc.paper_category_title,
                    s.subject_name
                 FROM paper_groups pg 
                 LEFT JOIN paper_categories pc ON pc.paper_category_id = pg.paper_category_id
                 LEFT JOIN subjects s ON s.subject_id = pg.subject_id`;
  const result = await query(sql);
  return result;
};

const getActivePaperGroups = async () => {
  const sql = `SELECT 
                    pg.*, 
                    pc.paper_category_title,
                    s.subject_name
                 FROM paper_groups pg 
                 LEFT JOIN paper_categories pc ON pc.paper_category_id = pg.paper_category_id
                 LEFT JOIN subjects s ON s.subject_id = pg.subject_id
                 WHERE pg.status = 'active'`;
  const result = await query(sql);
  return result;
};

const getPaperGroupById = async (paperGroupId) => {
  if (!paperGroupId)
    throw new Error("paperGroupId is required to get getPaperGroupById");

  const sql = `SELECT 
                    pg.*, 
                    pc.paper_category_title,
                    s.subject_name
                 FROM paper_groups pg 
                 LEFT JOIN paper_categories pc ON pc.paper_category_id = pg.paper_category_id
                 LEFT JOIN subjects s ON s.subject_id = pg.subject_id
                 WHERE pg.paper_group_id = ?`;
  const result = await query(sql, [paperGroupId]);

  if (!result.length)
    throw new Error(`paper group with ${paperGroupId} not found in getPaperGroupById`);

  return result[0];
};

const getPaperTypeByGroupId = async (paperGroupId) => {
  if (!paperGroupId)
    throw new Error("paperGroupId is required to get getPaperTypeByGroupId");

  const sql = `SELECT 
                    pc.paper_type
                 FROM paper_groups pg
                 LEFT JOIN paper_categories pc ON pc.paper_category_id = pg.paper_category_id
                 WHERE pg.paper_group_id = ?`;
  const result = await query(sql, [paperGroupId]);

  if (!result.length)
    throw new Error(`paper group with ${paperGroupId} not found in getPaperTypeByGroupId`);

  return result[0].paper_type;
};

const createPaperGroup = async (groupData, useId) => {
  if (!groupData.paper_category_id)
    throw new Error("paper category is required to create a new paper group.");
  if (!groupData.paper_group_title)
    throw new Error("paper group title is required to create a new paper group.");
  if (!useId)
    throw new Error("created by user id is required to create a new paper group.");
  if (!groupData.subject_id)
    throw new Error("subject_id is required to create a new paper group.");

  const sql = `INSERT INTO paper_groups (paper_group_id, paper_group_title, paper_group_description, paper_category_id, status, created_by, paper_group_image_path, price, subject_id) VALUES (?,?,?,?,?,?,?,?,?)`;
  const result = await query(sql, [
    uuidv4(),
    groupData.paper_group_title,
    groupData.paper_group_description,
    groupData.paper_category_id,
    groupData.status,
    useId,
    groupData.paper_group_image_path,
    groupData.price,
    groupData.subject_id
  ]);
  return result;
};

const updatePaperGroup = async (paperGroupId, groupData, useId) => {
  if (!paperGroupId)
    throw new Error("paperGroupId is required to update paper group.");
  if (!groupData.paper_category_id)
    throw new Error("paper category is required to update a paper group.");
  if (!groupData.paper_group_title)
    throw new Error("paper group title is required to update a paper group.");
  if (!useId) throw new Error("userId is required to update a board.");
  if (!groupData.subject_id)
    throw new Error("subject_id is required to update a paper group.");

  const sql = `UPDATE paper_groups SET paper_group_title =?, paper_group_description =?, paper_category_id =?, updated_by =?, status =?, paper_group_image_path =?, price =?, subject_id =? WHERE paper_group_id =?`;
  const result = await query(sql, [
    groupData.paper_group_title,
    groupData.paper_group_description,
    groupData.paper_category_id,
    useId,
    groupData.status,
    groupData.paper_group_image_path,
    groupData.price,
    groupData.subject_id,
    paperGroupId,
  ]);

  if (!result.affectedRows)
    throw new Error(
      `paper group with ${paperGroupId} not found in updatePaperGroup`
    );
  return result;
};

const deletePaperGroup = async (paperGroupId, useId) => {
  if (!paperGroupId)
    throw new Error("paperGroupId is required to delete a paper group.");
  if (!useId) throw new Error("userId is required to delete a paper group.");

  const sql = `DELETE FROM paper_groups WHERE paper_group_id =?`;
  const result = await query(sql, [paperGroupId]);

  if (!result.affectedRows)
    throw new Error(
      `paper group with ${paperGroupId} not found in deletePaperGroup`
    );
  return result;
};

export const paperGroupDao = {
  getAllPaperGroups,
  getActivePaperGroups,
  getPaperGroupById,
  getPaperTypeByGroupId,
  createPaperGroup,
  updatePaperGroup,
  deletePaperGroup,
};
