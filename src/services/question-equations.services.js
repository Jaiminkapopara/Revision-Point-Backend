import { questionEquationsDao } from "../dao/question-equations.dao.js";
// export const questionEquationsDao = {
//     getEquationsByQuestionId,
//     createEquations,
//     updateEquations,
//     deleteEquations,
// } 


const getEquationsByQuestionId = async (req) => {
    const { questionId } = req.params;

    const equations = await questionEquationsDao.getEquationsByQuestionId(questionId);
    return equations;
}

const createEquations = async (req) => {
    const userId = req.user.user_id;
    
    const createdEquations = await questionEquationsDao.createEquations(req.body, userId);
    return createdEquations;
}

const updateEquations = async (req) => {
    const userId = req.user.user_id;
    const { equationId } = req.params;

    const updatedEquations = await questionEquationsDao.updateEquations(equationId, req.body, userId);
    return updatedEquations;
}

const deleteEquations = async (req) => {
    const userId = req.user.user_id;
    const { equationId } = req.params;

    const deletedEquations = await questionEquationsDao.deleteEquations(equationId, userId);
    return deletedEquations;
}

export const questionEquationsServices = {
    getEquationsByQuestionId,
    createEquations,
    updateEquations,
    deleteEquations,
}