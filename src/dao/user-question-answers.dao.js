import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE user_question_answers (
//     answer_id VARCHAR(255) PRIMARY KEY, 
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 

//     user_id VARCHAR(255) NOT NULL,
//     attempt_id VARCHAR(255) NOT NULL,
//     question_id VARCHAR(255) NOT NULL, 
//     option_id VARCHAR(255) NULL,
//     fill_in_blank_answer VARCHAR(255) NULL,
//     is_correct TINYINT(1) DEFAULT 0,
//     time_taken INT NULL,

//     CONSTRAINT fk_answer_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CONSTRAINT fk_answer_attempt FOREIGN KEY (attempt_id) REFERENCES user_paper_attempts(attempt_id),
//     CONSTRAINT fk_user_answer_question FOREIGN KEY (question_id) REFERENCES questions(question_id), 
//     CONSTRAINT fk_answer_option FOREIGN KEY (option_id) REFERENCES question_options(option_id)
// );

const getUserQuestionAnswers = async (userId) => {
    if (!userId) throw new Error("userId is required to get user question answers");

    const sql = `SELECT * FROM user_question_answers WHERE user_id = ?`;
    const result = await query(sql, [userId]);
    return result;
}

const getUserQuestionAnswersByAttemptId = async (attemptId, userId) => {
    if (!attemptId) throw new Error("attemptId is required to get user question answers");
    if (!userId) throw new Error("userId is required to get user question answers");

    const sql = `SELECT * FROM user_question_answers WHERE attempt_id = ? AND user_id = ?`;
    const result = await query(sql, [attemptId, userId]);
    return result;
}

const createUserQuestionAnswer = async (questionAnswerData, userId) => {
    if (!questionAnswerData.attempt_id) throw new Error("attemptId is required to create a new question answer.");
    if (!questionAnswerData.question_id) throw new Error("questionId is required to create a new question answer.");
    if (!questionAnswerData.option_id && !questionAnswerData.fill_in_blank_answer) throw new Error("optionId or fillInBlankAnswer is required to create a new question answer.");
    if (questionAnswerData.is_correct === 0 && questionAnswerData.is_correct === 1) throw new Error("isCorrect is required to create a new question answer.");
    if (!questionAnswerData.time_taken) throw new Error("timeTaken is required to create a new question answer.");
    if (!userId) throw new Error("user id is required to create a new question answer.");

    const sql = `INSERT INTO user_question_answers (answer_id, user_id, attempt_id, question_id, option_id, fill_in_blank_answer, is_correct, time_taken) VALUES (?,?,?,?,?,?,?,?)`;
    const result = await query(sql, [uuidv4(), userId, questionAnswerData.attempt_id, questionAnswerData.question_id, questionAnswerData.option_id, questionAnswerData.fill_in_blank_answer, questionAnswerData.is_correct, questionAnswerData.time_taken]);
    return result;
}

export const userQuestionAnswersDao = {
    getUserQuestionAnswers,
    getUserQuestionAnswersByAttemptId,
    createUserQuestionAnswer,
}