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

export const userPaperAttemptsServices = {
    getUserPaperAttempts,
    getUserPaperAttemptsByPaperId,
    createPaperAttempt,
    getPaperAttemptAnalyticsByAttemptId,
}