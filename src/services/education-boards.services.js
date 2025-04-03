import { educationBoardsDao } from "../dao/education-boards.dao.js";

const getAllEducationBoards = async (req) => {
    const educationBoards = await educationBoardsDao.getAllEducationBoards();
    return educationBoards;
}

const getActiveEducationBoards = async (req) => {
    const activeEducationBoards = await educationBoardsDao.getActiveEducationBoards();
    return activeEducationBoards;
}

const getEducationBoardById = async (req) => {
    const { boardId } = req.params;
    
    if(!boardId){
        throw new Error("please provide a boardId to get education board by id")
    }

    const educationBoard = await educationBoardsDao.getEducationBoardById(boardId);
    return educationBoard;
}

const createEducationBoard = async (req) => {
    const userId = req.user.user_id;
    const { board_name, board_description, status } = req.body;

    if (!board_name || !status) {
        throw new Error("board name, and status are required to create a new board");
    }

    const boardData = { board_name, board_description, status };
    const createdEducationBoard = await educationBoardsDao.createEducationBoard(boardData, userId);
    return createdEducationBoard;
}

const updateEducationBoard = async (req) => {
    const userId = req.user.user_id;
    const { boardId } = req.params;
    const { board_name, board_description, status } = req.body;

    if (!boardId || !board_name || !status || !userId) {
        throw new Error("board id, board name, status and user id are required to update a board");
    }

    const boardData = { board_name, board_description, status };

    const updatedEducationBoard = await educationBoardsDao.updateEducationBoard(boardId, boardData, userId);
    return updatedEducationBoard;
}

const deleteEducationBoard = async (req) => {
    const userId = req.user.user_id;
    const { boardId } = req.params;

    if (!boardId || !userId) {
        throw new Error("board id and user id are required to delete a board");
    }

    const deletedEducationBoard = await educationBoardsDao.deleteEducationBoard(boardId, userId);
    return deletedEducationBoard;
}

export const educationBoardsServices = {
    getAllEducationBoards,
    getActiveEducationBoards,
    getEducationBoardById,
    createEducationBoard,
    updateEducationBoard,
    deleteEducationBoard
}