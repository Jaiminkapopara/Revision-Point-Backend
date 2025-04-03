import { questionSolutionsDao } from "../dao/question-solutions.dao.js";

const getSolutionByQuestionId =async (req) => {
    const { questionId } = req.params;

    const solution = await questionSolutionsDao.getSolutionByQuestionId(questionId);
    return solution;
}


const createSolution = async (req) => {
    const userId = req.user.user_id;

    const solution = await questionSolutionsDao.createSolution(req.body, userId);
    return solution;
}

const updateSolution = async (req) => {
    const { solutionId } = req.params;
    const userId = req.user.user_id;

    const updatedSolution = await questionSolutionsDao.updateSolution(solutionId, req.body, userId);
    return updatedSolution;
}

const deleteSolution = async (req) => {
    const { solutionId } = req.params;
    const userId = req.user.user_id;

    const deletedSolution = await questionSolutionsDao.deleteSolution(solutionId, userId);
    return deletedSolution;
}

export const questionSolutionsServices = {
    getSolutionByQuestionId,
    createSolution,
    updateSolution,
    deleteSolution,
}