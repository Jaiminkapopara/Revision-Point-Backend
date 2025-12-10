import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';
import { generateSignedUrl } from "../services/aws/s3.service.js";
import envKeys from "../config/env.config.js";

// CREATE TABLE user_bookmark_question (
//     bookmark_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NOT NULL,
//     question_id VARCHAR(255) NOT NULL,
    
//     CONSTRAINT fk_bookmark_question_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
//     CONSTRAINT fk_bookmark_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

const getAllBookmarkQuestions = async () => {
    const sql = `SELECT * FROM user_bookmark_question`;
    const result = await query(sql);
    return result;
}

const getUserBookmarkQuestions = async (userId) => {    
    if (!userId) throw new Error("userId is required to get bookmark questions.");

    const bookmarkSql = `SELECT * FROM user_bookmark_question WHERE user_id =?`;
    const bookmarkResult = await query(bookmarkSql, [userId]);

    const sql = `SELECT 
                         q.*,
                         qs.solution_image,
                         qs.solution_text,
                         qe.equation_image,
                         qh.hint_text,
                         
                         -- Subquery for Options JSON Array
                         COALESCE((
                             SELECT JSON_ARRAYAGG(
                                 JSON_OBJECT(
                                     'option_id', qo.option_id,
                                     'option_text', qo.option_text,
                                     'option_image', qo.option_image,
                                     'is_correct', qo.is_correct
                                 )
                             ) 
                             FROM question_options qo 
                             WHERE qo.question_id = q.question_id
                         ), null) AS options,
                         
                         -- Subquery for Blanks JSON Array
                         COALESCE((
                             SELECT JSON_ARRAYAGG(
                                 JSON_OBJECT(
                                     'answer_id', qb.answer_id,
                                     'answer_text', qb.answer_text,
                                     'sequence_number', qb.sequence_number
                                 )
                             ) 
                             FROM fill_in_blank_answers qb 
                             WHERE qb.question_id = q.question_id
                         ), null) AS blanks
                     
                     FROM questions q
                     LEFT JOIN question_solutions qs ON qs.question_id = q.question_id
                     LEFT JOIN question_equations qe ON qe.question_id = q.question_id
                     LEFT JOIN question_hints qh ON qh.question_id = q.question_id
                     WHERE q.question_id IN (?)
                        `
        const result = await query(sql, [bookmarkResult.map(bookmark => bookmark.question_id).length > 0 ? bookmarkResult.map(bookmark => bookmark.question_id) : null]);
    
        const finalResult = []
        
        for (const question of result) {
            const questionObject = {}
            
            questionObject.questionId = question?.question_id
            questionObject.questionText = question?.question_text
            questionObject.questionImage = question?.question_image
            questionObject.questionType = question?.question_type
            questionObject.questionFormat = 'text'
            questionObject.questionLevel = question?.difficulty_level
            questionObject.timeLimit = question?.time_limit
            questionObject.paperId = question?.paper_id
            questionObject.topics = question?.topic_ids
            questionObject.status = question?.status
            questionObject.solutionImage = question?.solution_image
            questionObject.solutionText = question?.solution_text            
            questionObject.equation = question?.equation_image
            questionObject.hint = question?.hint_text
            questionObject.options = question?.options
            questionObject.blanks = question?.blanks
    
            if (question?.question_image) {
                questionObject.questionImage = await generateSignedUrl(envKeys.S3_BUCKET_NAME, question.question_image)
                questionObject.questionFormat = 'image'
            }
    
            if (question?.solution_image) {
                questionObject.solutionImage = await generateSignedUrl(envKeys.S3_BUCKET_NAME, question.solution_image)
            }
    
            if (question?.equation_image) {
                questionObject.equation = await generateSignedUrl(envKeys.S3_BUCKET_NAME, question.equation_image)
            }
    
            if (question?.options?.length > 0) {
                await Promise.all(question.options.map(async (option) => {
                    if (option.option_image) {
                        option.image = await generateSignedUrl(envKeys.S3_BUCKET_NAME, option.option_image)
                        option.format = 'image'
                    } else {
                        option.text = option.option_text
                        option.format = 'text'
                        option.isCorrect = option.is_correct
                    }
                    option.optionId = option.option_id
                }))
            }
    
            if (question?.blanks?.length > 0) {
                await Promise.all(question.blanks.map(async (blank) => {
                    blank.answerText = blank.answer_text
                    blank.sequenceNumber = blank.sequence_number
                    blank.answerId = blank.answer_id
                }))
            }
    
            questionObject.isBookmarked = true
    
            finalResult.push(questionObject)
        }

    return finalResult;
}

const createUserBookmarkQuestion = async (bookmarkData, userId) => {
    if(!bookmarkData.question_id) throw new Error("question_id is required to create bookmark question.");
    if(!userId) throw new Error("userId is required to create bookmark question.");

    const sql = `INSERT INTO user_bookmark_question (bookmark_id, user_id, question_id) VALUES (?,?,?)`;
    const result = await query(sql, [uuidv4(), userId, bookmarkData.question_id]);
    return result;
}

const deleteBookmarkQuestion = async (questionId, userId) => {
    if(!questionId) throw new Error("questionId is required to delete bookmark question.");
    if(!userId) throw new Error("userId is required to delete bookmark question.");

    const sql = `DELETE FROM user_bookmark_question WHERE question_id =? AND user_id =?`;
    const result = await query(sql, [questionId, userId]);

    if (!result.affectedRows) throw new Error(`bookmark with ${questionId} not found in deleteBookmarkQuestion.`);
    
    return result;
}

export const userBookmarkQuestionsDao = {
    getAllBookmarkQuestions,
    getUserBookmarkQuestions,
    createUserBookmarkQuestion,
    deleteBookmarkQuestion,
 };