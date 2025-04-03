import { questionHintsDao } from "../dao/question-hints.dao.js";

const getHintByQuestionId = async (req) => {
    const { questionId } = req.params;

    const hint = await questionHintsDao.getHintByQuestionId(questionId);
    return hint;
}

const createHint = async (req) => {
    const userId = req.user.user_id;

    const createdHint = await questionHintsDao.createHint(req.body, userId);
    return createdHint;
}

const updateHint = async (req) => {
    const userId = req.user.user_id;
    const { hintId } = req.params;

    const updatedHint = await questionHintsDao.updateHint(hintId, req.body, userId);
    return updatedHint;
}

const deleteHint = async (req) => {
    const userId = req.user.user_id;
    const { hintId } = req.params;

    const deletedHint = await questionHintsDao.deleteHint(hintId, userId);
    return deletedHint;
}

export const questionHintsServices = {
    getHintByQuestionId,
    createHint,
    updateHint,
    deleteHint,
}