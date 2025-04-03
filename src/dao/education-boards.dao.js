import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE education_boards (
//     education_board_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,


//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     board_name VARCHAR(50) NOT NULL,
//     board_description TEXT NULL,
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

//     CONSTRAINT uq_board_name UNIQUE (board_name),
//     CONSTRAINT fk_board_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_board_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );


const getAllEducationBoards = async () => {
  const sql = `SELECT * FROM education_boards`;
  const result = await query(sql);
  return result;
};

const getActiveEducationBoards = async () => {
    const sql = `SELECT * FROM education_boards WHERE status = 'active'`;
    const result = await query(sql);
    return result;
}

const getEducationBoardById = async (boardId) => {
    if (!boardId) throw new Error("boardId is required to get getEducationBoardById.");

    const sql = `SELECT * FROM education_boards WHERE education_board_id =?`;
    const result = await query(sql, [boardId]);

    if (!result.length) throw new Error(`board with ${boardId} not found in getEducationBoardById`);

    return result[0];
}

const createEducationBoard = async (boardData, useId) => {
    if (!boardData.board_name) throw new Error("Board name is required to create a new board.");
    if (!useId) throw new Error("Created by user ID is required to create a new board."); 

    const sql = `INSERT INTO education_boards (education_board_id, board_name, board_description, status, created_by) VALUES (?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), boardData.board_name, boardData.board_description, boardData.status, useId]);
    return result;
}

const updateEducationBoard = async (boardId, boardData, useId) => {
    if (!boardId) throw new Error("boardId is required to update board.");
    if (!boardData.board_name) throw new Error("Board name is required to update a board.");
    if (!useId) throw new Error("userId is required to update a board.");
    
    const sql = `UPDATE education_boards SET board_name =?, board_description =?, status =?, updated_by =? WHERE education_board_id =?`;
    const result = await query(sql, [boardData.board_name, boardData.board_description, boardData.status, useId, boardId]);

    if (!result.affectedRows) throw new Error(`board with ${boardId} not found in updateEducationBoard`);

    return result;
}

const deleteEducationBoard = async (boardId, useId) => {
    if (!boardId) throw new Error("Board ID is required in deleteEducationBoard.");
    if (!useId) throw new Error("userId is required to delete a board.");
    
    const sql = `DELETE FROM education_boards WHERE education_board_id =?`;
    const result = await query(sql, [boardId]);

    if (!result.affectedRows) throw new Error(`board with ${boardId} not found in deleteEducationBoard`);

    return result;
}

export const educationBoardsDao = {
  getAllEducationBoards,
  getActiveEducationBoards,
  getEducationBoardById,
  createEducationBoard,
  updateEducationBoard,
  deleteEducationBoard,
};
