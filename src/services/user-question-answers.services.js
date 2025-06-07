import { userQuestionAnswersDao } from "../dao/user-question-answers.dao.js";

const getUserQuestionAnswers = async (req) => {
    const userId = req.user.user_id;

    const userQuestionAnswers = await userQuestionAnswersDao.getUserQuestionAnswers(userId);
    return userQuestionAnswers;
}

const getUserQuestionAnswersByAttemptId = async (req) => {
    const userId = req.user.user_id;
    const { attemptId } = req.params;

    const userQuestionAnswers = await userQuestionAnswersDao.getUserQuestionAnswersByAttemptId(attemptId, userId);
    return userQuestionAnswers;
}

const createUserQuestionAnswer = async (req) => {
    const userId = req.user.user_id;
    const { attempt_id, question_id, option_id, fill_in_blank_answer, is_correct, time_taken } = req.body;

    const questionAnswerData = { attempt_id, question_id, option_id, fill_in_blank_answer, is_correct, time_taken };
    const userQuestionAnswers = await userQuestionAnswersDao.createUserQuestionAnswer(questionAnswerData, userId);
    return userQuestionAnswers;
}

export const userQuestionAnswersServices = {
    getUserQuestionAnswers,
    getUserQuestionAnswersByAttemptId,
    createUserQuestionAnswer,
}
