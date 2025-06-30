import { userPaperAttemptsDao } from "../dao/user-paper-attempts.dao.js";

const getUserPaperAttempts = async (req) => {
    const userId = req.user.user_id;

    const userPaperAttempts = await userPaperAttemptsDao.getUserPaperAttempts(userId);
    return userPaperAttempts;
}

const getUserPaperAttemptsByPaperId = async (req) => {
    const userId = req.user.user_id;
    const { paperId } = req.params;

    const userPaperAttempts = await userPaperAttemptsDao.getUserPaperAttemptsByPaperId(paperId, userId);
    return userPaperAttempts;
}

const createPaperAttempt = async (req) => {
    const userId = req.user.user_id;
    const { paperId } = req.params;

    const userPaperAttempts = await userPaperAttemptsDao.createPaperAttempt(paperId, userId);
    return userPaperAttempts;
}

const getPaperAttemptAnalyticsByAttemptId = async (req) => {
    const { attemptId } = req.params;

    const userPaperAttempts = await userPaperAttemptsDao.getPaperAttemptAnalyticsByAttemptId(attemptId);
    return userPaperAttempts;
}

const getLeaderBoard = async (req) => {
    const { paperId } = req.params;

    const userPaperAttempts = await userPaperAttemptsDao.getLeaderBoard(paperId);
    return userPaperAttempts;
}

const checkUserAlreadyAttemptedPaper = async (req) => {
    const { paperId } = req.params;
    const userId = req.user.user_id;

    const userPaperAttempts = await userPaperAttemptsDao.checkUserAlreadyAttemptedPaper(paperId, userId);
    return userPaperAttempts;
}

export const userPaperAttemptsServices = {
    getUserPaperAttempts,
    getUserPaperAttemptsByPaperId,
    createPaperAttempt,
    getPaperAttemptAnalyticsByAttemptId,
    getLeaderBoard,
    checkUserAlreadyAttemptedPaper
}