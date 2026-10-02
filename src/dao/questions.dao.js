import query, { withTransaction } from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';
import { generateSignedUrl } from "../services/aws/s3.service.js";
import envKeys from "../config/env.config.js";
import { userBookmarkQuestionsDao } from "./user-bookmark-questions.dao.js";
import { DAILY_QUESTIONS } from "../constant/applicationConstants.js";

// CREATE TABLE questions (
//     question_id VARCHAR(255) PRIMARY KEY,  
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_text VARCHAR(255) NULL,
//     question_image VARCHAR(255) NULL,
//     question_type ENUM('mcq', 'fill_in_blank') NOT NULL,
//     difficulty_level ENUM('easy', 'moderate', 'hard') NOT NULL DEFAULT 'moderate',
//     marks INT NULL,
//     time_limit INT NULL,
//     paper_id VARCHAR(255) NOT NULL,
//     topic_ids JSON,

//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',  

//     CONSTRAINT fk_question_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_question_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_question_paper FOREIGN KEY (paper_id) REFERENCES academic_papers(paper_id)
// );


const getAllQuestionsByPaperId = async (paperId) => {
    if (!paperId) throw new Error("paperId is required to get all questions in getAllQuestionsByPaperId");

    const sql = `SELECT * FROM questions WHERE paper_id =? ORDER BY created_at DESC`;
    const result = await query(sql, [paperId]);
    return result;
}

const getAllQuestionsWithDetailsByPaperId = async (paperId, userId) => {
    if (!userId) throw new Error("userId is required to get all questions in getAllQuestionsWithDetailsByPaperId")
    if (!paperId) throw new Error("paperId is required to get all questions in getAllQuestionsWithDetailsByPaperId");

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
                 WHERE paper_id = ?
                 ORDER BY q.created_at DESC
                    `
    const result = await query(sql, [paperId]);

    const questionBookmarks = await userBookmarkQuestionsDao.getUserBookmarkQuestions(userId)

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
        questionObject.marks = question?.marks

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
                }
                // isCorrect must be set for BOTH text and image options, otherwise
                // a correct image option is treated as wrong by review/grading.
                option.isCorrect = option.is_correct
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

        questionObject.isBookmarked = questionBookmarks.find(bookmark => bookmark.question_id === question.question_id)?.bookmark_id ? true : false

        finalResult.push(questionObject)
    }

    return finalResult;
}

const getActiveQuestionsByPaperId = async (paperId, userId) => {
    if (!paperId) throw new Error("paperId is required to get active questions in getActiveQuestionsByPaperId");
    if (!userId) throw new Error("userId is required to get active questions in getActiveQuestionsByPaperId");

    // const sql = `SELECT * FROM questions WHERE paper_id =? AND status = 'active'`;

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
                 WHERE paper_id = ? AND status = 'active'
                 ORDER BY q.created_at ASC
                    `
    const result = await query(sql, [paperId]);

    const questionBookmarks = await userBookmarkQuestionsDao.getUserBookmarkQuestions(userId)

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
        questionObject.marks = question?.marks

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
                }
                // isCorrect must be set for BOTH text and image options, otherwise
                // a correct image option is treated as wrong by review/grading.
                option.isCorrect = option.is_correct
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

        questionObject.isBookmarked = questionBookmarks.find(bookmark => bookmark.question_id === question.question_id)?.bookmark_id ? true : false

        finalResult.push(questionObject)
    }

    return finalResult;
}

const getQuestionById = async (questionId) => {
    if (!questionId) throw new Error("questionId is required to get question in getQuestionById.");

    const sql = `SELECT * FROM questions WHERE question_id =?`;
    const result = await query(sql, [questionId]);

    if (!result.length) throw new Error(`question with ${questionId} not found in getQuestionById.`);

    return result[0];
}

// Shared column list for the "one question with everything attached" queries.
// Kept in one place so getLastQuestion and getDailyQuestions cannot drift apart.
const QUESTION_DETAIL_COLUMNS = `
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
                     ), null) AS blanks`

const QUESTION_DETAIL_JOINS = `
                 LEFT JOIN question_solutions qs ON qs.question_id = q.question_id
                 LEFT JOIN question_equations qe ON qe.question_id = q.question_id
                 LEFT JOIN question_hints qh ON qh.question_id = q.question_id`

// Turns a detail row (question + solution/equation/hint + options/blanks JSON)
// into the camelCase shape the question card expects, signing every S3 key.
const toQuestionResponse = async (question) => {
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
    questionObject.marks = question?.marks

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
            }
            // isCorrect must be set for BOTH text and image options, otherwise
            // a correct image option is treated as wrong by review/grading.
            option.isCorrect = option.is_correct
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

    return questionObject
}

const getLastQuestion = async () => {

    const sql = `SELECT ${QUESTION_DETAIL_COLUMNS}
                 FROM questions q
                 ${QUESTION_DETAIL_JOINS}
                 ORDER BY q.created_at DESC
                 LIMIT 1
                    `
    const result = await query(sql);

    if (!result.length) throw new Error("No questions available in getLastQuestion.");

    const finalResult = []

    for (const question of result) {
        finalResult.push(await toQuestionResponse(question))
    }

    return finalResult;
}

// topic_ids is a JSON column. mysql2 usually hands it back already parsed, but
// legacy rows can still arrive as a JSON string (or plain text), so normalise.
const parseTopicIds = (topicIds) => {
    if (Array.isArray(topicIds)) return topicIds
    if (typeof topicIds !== "string") return []

    try {
        const parsed = JSON.parse(topicIds)
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

// Papers are the reliable grouping in practice: academic_papers.subject_id is
// nullable and is currently left empty, so falling back to the paper keeps the
// daily set spread out instead of pulling everything from the one paper that
// happens to hold most of the question bank.
const getSubjectKey = (candidate) => candidate?.subject_id || `paper:${candidate?.paper_id}`

// Picks `count` questions out of an already day-shuffled candidate list, biased
// towards variety. Each pass relaxes one requirement, so a rich question bank
// gets five different subjects and topics while a small one still comes back
// with a full set rather than a short one.
const pickDiverseQuestions = (candidates, count) => {
    const pickedIds = []
    const takenIds = new Set()
    const usedSubjects = new Set()
    const usedTopics = new Set()

    const take = (candidate) => {
        pickedIds.push(candidate.question_id)
        takenIds.add(candidate.question_id)
        usedSubjects.add(getSubjectKey(candidate))
        parseTopicIds(candidate.topic_ids).forEach(topicId => usedTopics.add(topicId))
    }

    const collect = (isEligible) => {
        for (const candidate of candidates) {
            if (pickedIds.length >= count) return
            if (takenIds.has(candidate.question_id)) continue
            if (isEligible(candidate)) take(candidate)
        }
    }

    const isNewSubject = (candidate) => !usedSubjects.has(getSubjectKey(candidate))
    const isNewTopic = (candidate) => {
        const topicIds = parseTopicIds(candidate.topic_ids)
        // A question with no topics can't clash with anything already picked.
        return !topicIds.some(topicId => usedTopics.has(topicId))
    }

    collect(candidate => isNewSubject(candidate) && isNewTopic(candidate))
    collect(isNewSubject)
    collect(isNewTopic)
    collect(() => true)

    return pickedIds
}

// The home page shows a fresh set of questions every day. `dateKey` (YYYY-MM-DD)
// is mixed into the sort hash, so the order is random-looking but identical for
// every visitor on the same day and completely different the next day — no cron
// job and no extra table needed.
const getDailyQuestions = async (dateKey, count = DAILY_QUESTIONS.COUNT) => {
    if (!dateKey) throw new Error("dateKey is required to get daily questions.");

    const poolSize = Number.parseInt(DAILY_QUESTIONS.POOL_SIZE, 10) || 200

    // Only questions that are actually answerable are eligible: an mcq without a
    // correct option or a fill-in-the-blank without answers would render as an
    // empty card on the public home page.
    const candidateSql = `SELECT
                              q.question_id,
                              q.topic_ids,
                              q.paper_id,
                              ap.subject_id
                          FROM questions q
                          INNER JOIN academic_papers ap ON ap.paper_id = q.paper_id
                          WHERE q.status = 'active'
                            AND ap.status = 'active'
                            AND (
                                  (q.question_type = 'mcq' AND EXISTS (
                                      SELECT 1 FROM question_options qo
                                      WHERE qo.question_id = q.question_id AND qo.is_correct = 1
                                  ))
                               OR (q.question_type = 'fill_in_blank' AND EXISTS (
                                      SELECT 1 FROM fill_in_blank_answers fb
                                      WHERE fb.question_id = q.question_id
                                  ))
                            )
                          ORDER BY MD5(CONCAT(q.question_id, ?))
                          LIMIT ${poolSize}`

    const candidates = await query(candidateSql, [dateKey]);

    if (!candidates.length) return [];

    const questionIds = pickDiverseQuestions(candidates, count)

    if (!questionIds.length) return [];

    const detailSql = `SELECT ${QUESTION_DETAIL_COLUMNS},
                           ap.paper_title,
                           ap.is_premium,
                           s.subject_name
                       FROM questions q
                       ${QUESTION_DETAIL_JOINS}
                       INNER JOIN academic_papers ap ON ap.paper_id = q.paper_id
                       LEFT JOIN subjects s ON s.subject_id = ap.subject_id
                       WHERE q.question_id IN (?)`

    const rows = await query(detailSql, [questionIds]);

    const rowsById = new Map(rows.map(row => [row.question_id, row]))

    const finalResult = []

    // Keep the order the picker produced so the carousel is stable for the day.
    for (const questionId of questionIds) {
        const row = rowsById.get(questionId)
        if (!row) continue

        const questionObject = await toQuestionResponse(row)
        questionObject.subjectName = row?.subject_name
        questionObject.paperTitle = row?.paper_title
        questionObject.isPremium = row?.is_premium === 1

        finalResult.push(questionObject)
    }

    return finalResult;
}

const createQuestion = async (questionData, userId) => {
    if (!questionData.questionId) throw new Error("questionId is required to create question")
    if (!questionData.question_text && !questionData.question_image) throw new Error("question text or image is required to create a new question");
    if (!questionData.paper_id) throw new Error("paperId is required to create a new")
    if (!questionData.question_type) throw new Error("question type is required to create a new question");
    if (!questionData.difficulty_level) throw new Error("difficulty level is required to create a new question");
    if (!questionData.topic_ids) throw new Error("topic id is required to create a new question");
    if (!questionData.status) throw new Error("status is required to create a new question");
    if (!questionData.marks) throw new Error("marks is required to create a new question");
    if (!userId) throw new Error("userId is required to create a new question.");

    const sql = `INSERT INTO questions (question_id, created_by, question_text, question_image, question_type, difficulty_level, time_limit, paper_id, topic_ids, status, marks) VALUES (?,?,?,?,?,?,?,?,?,?,?)`;
    const result = await query(sql, [questionData.questionId, userId, questionData.question_text, questionData.question_image, questionData.question_type, questionData.difficulty_level, questionData.time_limit, questionData.paper_id, questionData.topic_ids, questionData.status, questionData.marks]);
    return result;
}

const updateQuestion = async (questionId, questionData, userId) => {
    if (!questionId) throw new Error("questionId is required to update question");
    if (!questionData.paper_id) throw new Error("paperId is required to create a new")
    if (!questionData.question_text && !questionData.question_image) throw new Error("question text or image is required to update question");
    if (!questionData.question_type) throw new Error("question type is required to update question");
    if (!questionData.difficulty_level) throw new Error("difficulty level is required to update question");
    if (!questionData.topic_ids) throw new Error("topic id is required to update question");
    if (!questionData.status) throw new Error("status is required to update question.");
    if (!questionData.marks) throw new Error("marks is required to update question.");
    if (!userId) throw new Error("userId is required to update question.");

    const sql = `UPDATE questions SET question_text =?, question_image =?, question_type =?, difficulty_level =?, time_limit =?, topic_ids =?, updated_by =?, status =?, marks =? WHERE question_id =?`;
    const result = await query(sql, [questionData.question_text, questionData.question_image, questionData.question_type, questionData.difficulty_level, questionData.time_limit, JSON.stringify(questionData.topic_ids), userId, questionData.status, questionData.marks, questionId]);

    if (!result.affectedRows) throw new Error(`Question with ID ${questionId} not found`);

    return result;
}

const deleteQuestion = async (questionId, userId) => {
    if (!questionId) throw new Error("questionId is required to delete question");
    if (!userId) throw new Error("userId is required to delete question.");

    const sql = `DELETE FROM questions WHERE question_id =?`;
    const result = await query(sql, [questionId])

    if (!result.affectedRows) throw new Error(`question with ${questionId} not found in deleteQuestion`);

    return result;
}

const updateQuestionStatus = async (questionId, status, userId) => {
    if (!questionId) throw new Error("questionId is required to update question status.");
    if (!status) throw new Error("status is required to update question status.");
    if (!userId) throw new Error("userId is required to update question status.");

    const sql = `UPDATE questions SET status =?, updated_by =? WHERE question_id =?`;
    const result = await query(sql, [status, userId, questionId]);

    if (!result.affectedRows) throw new Error(`question with ${questionId} not found in updateQuestionStatus`);

    return result;
}

/**
 * Transactionally update a question and reconcile every one of its child rows.
 *
 * Referential safety is the whole point of this function:
 *   - `user_question_answers.option_id` and `user_question_attempts.selected_option_id`
 *     are RESTRICT foreign keys onto `question_options`. So options are reconciled
 *     BY option_id — existing options are UPDATED in place (their id, and therefore
 *     every answer/attempt that points at it, survives), brand-new options are
 *     INSERTED, and a removed option is DELETED only if nothing references it. A
 *     removed-but-referenced option aborts the whole update with a clear message.
 *   - Blanks have no external references, so they are replaced wholesale.
 *   - Solution and hint are single optional rows: upserted, or deleted when cleared.
 *   - The base `questions` row is only ever UPDATED, never deleted, so the question_id
 *     (referenced by answers/attempts) is stable.
 *
 * Images are already resolved to their final S3 keys by the service BEFORE this runs;
 * this function only writes those keys and never talks to S3. Either the whole update
 * commits or nothing does.
 *
 * @param {string} questionId
 * @param {object} data - { question, options[], blanks[], solution|null, hint|null }
 * @param {string} userId
 * @returns {Promise<{ ok: true }>}
 */
const updateQuestionWithDetails = async (questionId, data, userId) => {
    if (!questionId) throw new Error("questionId is required to update question");
    if (!userId) throw new Error("userId is required to update question.");

    const q = data?.question;
    if (!q) throw new Error("question data is required to update question.");
    if (!q.paper_id) throw new Error("paperId is required to update question.");
    if (!q.question_text && !q.question_image) throw new Error("question text or image is required to update question.");
    if (!q.question_type) throw new Error("question type is required to update question.");
    if (!q.difficulty_level) throw new Error("difficulty level is required to update question.");
    if (!q.topic_ids) throw new Error("topic ids are required to update question.");
    if (!q.status) throw new Error("status is required to update question.");
    if (q.marks === undefined || q.marks === null || q.marks === "") throw new Error("marks are required to update question.");

    return withTransaction(async (connection) => {
        // Lock the question row and confirm it exists before touching anything.
        const [existingRows] = await connection.query(`SELECT question_id FROM questions WHERE question_id = ? FOR UPDATE`, [questionId]);
        if (!existingRows.length) throw new Error(`Question with ID ${questionId} not found`);

        // 1) Base question row.
        await connection.query(
            `UPDATE questions SET question_text = ?, question_image = ?, question_type = ?, difficulty_level = ?, time_limit = ?, topic_ids = ?, updated_by = ?, status = ?, marks = ? WHERE question_id = ?`,
            [q.question_text || null, q.question_image || null, q.question_type, q.difficulty_level, q.time_limit ?? null, q.topic_ids, userId, q.status, q.marks, questionId]
        );

        // 2) Options — reconcile by option_id so referenced rows are never deleted.
        const [existingOptionRows] = await connection.query(`SELECT option_id FROM question_options WHERE question_id = ?`, [questionId]);
        const existingOptionIds = new Set(existingOptionRows.map((row) => row.option_id));
        const incomingOptions = Array.isArray(data.options) ? data.options : [];
        const keptIds = new Set(incomingOptions.map((option) => option.option_id).filter((id) => id && existingOptionIds.has(id)));
        const removedIds = [...existingOptionIds].filter((id) => !keptIds.has(id));

        if (removedIds.length) {
            const placeholders = removedIds.map(() => "?").join(",");
            const [answerRefs] = await connection.query(`SELECT DISTINCT option_id AS id FROM user_question_answers WHERE option_id IN (${placeholders})`, removedIds);
            const [attemptRefs] = await connection.query(`SELECT DISTINCT selected_option_id AS id FROM user_question_attempts WHERE selected_option_id IN (${placeholders})`, removedIds);
            if (answerRefs.length || attemptRefs.length) {
                throw new Error("An option can't be deleted because students have already answered it. You can edit its text/image or mark it incorrect, but options that have been answered can't be removed.");
            }
            await connection.query(`DELETE FROM question_options WHERE option_id IN (${placeholders})`, removedIds);
        }

        for (const option of incomingOptions) {
            const isCorrect = option.is_correct ? 1 : 0;
            if (option.option_id && existingOptionIds.has(option.option_id)) {
                await connection.query(
                    `UPDATE question_options SET option_text = ?, option_image = ?, is_correct = ?, updated_by = ? WHERE option_id = ?`,
                    [option.option_text || null, option.option_image || null, isCorrect, userId, option.option_id]
                );
            } else {
                await connection.query(
                    `INSERT INTO question_options (option_id, created_by, question_id, option_text, option_image, is_correct) VALUES (?,?,?,?,?,?)`,
                    [uuidv4(), userId, questionId, option.option_text || null, option.option_image || null, isCorrect]
                );
            }
        }

        // 3) Blanks — nothing references these, so replace them wholesale.
        await connection.query(`DELETE FROM fill_in_blank_answers WHERE question_id = ?`, [questionId]);
        for (const blank of (Array.isArray(data.blanks) ? data.blanks : [])) {
            await connection.query(
                `INSERT INTO fill_in_blank_answers (answer_id, created_by, question_id, answer_text, sequence_number) VALUES (?,?,?,?,?)`,
                [uuidv4(), userId, questionId, blank.answer_text, blank.sequence_number]
            );
        }

        // 4) Solution — one optional row: upsert, or delete when cleared.
        const [existingSolution] = await connection.query(`SELECT solution_id FROM question_solutions WHERE question_id = ?`, [questionId]);
        const wantSolution = data.solution && (data.solution.solution_text || data.solution.solution_image);
        if (wantSolution) {
            if (existingSolution.length) {
                await connection.query(
                    `UPDATE question_solutions SET solution_image = ?, solution_text = ?, updated_by = ? WHERE solution_id = ?`,
                    [data.solution.solution_image || null, data.solution.solution_text || null, userId, existingSolution[0].solution_id]
                );
            } else {
                await connection.query(
                    `INSERT INTO question_solutions (solution_id, question_id, solution_image, solution_text, created_by) VALUES (?,?,?,?,?)`,
                    [uuidv4(), questionId, data.solution.solution_image || null, data.solution.solution_text || null, userId]
                );
            }
        } else if (existingSolution.length) {
            await connection.query(`DELETE FROM question_solutions WHERE solution_id = ?`, [existingSolution[0].solution_id]);
        }

        // 5) Hint — one optional row: upsert, or delete when cleared.
        const [existingHint] = await connection.query(`SELECT hint_id FROM question_hints WHERE question_id = ?`, [questionId]);
        if (data.hint) {
            if (existingHint.length) {
                await connection.query(`UPDATE question_hints SET hint_text = ?, updated_by = ? WHERE hint_id = ?`, [data.hint, userId, existingHint[0].hint_id]);
            } else {
                await connection.query(`INSERT INTO question_hints (hint_id, created_by, question_id, hint_text) VALUES (?,?,?,?)`, [uuidv4(), userId, questionId, data.hint]);
            }
        } else if (existingHint.length) {
            await connection.query(`DELETE FROM question_hints WHERE hint_id = ?`, [existingHint[0].hint_id]);
        }

        return { ok: true };
    });
};

/**
 * Insert many fully-validated questions (with their options / blanks / solution / hint)
 * for a single paper inside one transaction. Either every question is created or none is.
 *
 * @param {string} paperId
 * @param {Array<object>} questions - normalized question objects produced by the service layer
 * @param {string} userId
 * @returns {Promise<{ inserted: number, questionIds: string[] }>}
 */
const bulkInsertQuestions = async (paperId, questions, userId) => {
    if (!paperId) throw new Error("paperId is required to bulk insert questions.");
    if (!Array.isArray(questions) || questions.length === 0) throw new Error("questions are required to bulk insert questions.");
    if (!userId) throw new Error("userId is required to bulk insert questions.");
    // The service assigns and pre-uploads images against these ids, so they must
    // exist before we open the transaction (otherwise S3 keys and DB rows diverge).
    for (const question of questions) {
        if (!question.question_id) throw new Error("every question must have a question_id before bulk insert.");
    }

    return withTransaction(async (connection) => {
        const questionIds = [];

        for (const question of questions) {
            const questionId = question.question_id;

            await connection.query(
                `INSERT INTO questions (question_id, created_by, created_at, question_text, question_image, question_type, difficulty_level, time_limit, paper_id, topic_ids, status, marks) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
                [
                    questionId,
                    userId,
                    question.created_at,
                    question.question_text || null,
                    question.question_image || null,
                    question.question_type,
                    question.difficulty_level,
                    question.time_limit,
                    paperId,
                    JSON.stringify(question.topic_ids || []),
                    question.status || "active",
                    question.marks,
                ]
            );

            for (const option of question.options || []) {
                await connection.query(
                    `INSERT INTO question_options (option_id, created_by, question_id, option_text, option_image, is_correct) VALUES (?,?,?,?,?,?)`,
                    [uuidv4(), userId, questionId, option.text || null, option.image || null, option.is_correct ? 1 : 0]
                );
            }

            for (const answer of question.answers || []) {
                await connection.query(
                    `INSERT INTO fill_in_blank_answers (answer_id, created_by, question_id, answer_text, sequence_number) VALUES (?,?,?,?,?)`,
                    [uuidv4(), userId, questionId, answer.answer_text, answer.sequence_number]
                );
            }

            if (question.solution_text || question.solution_image) {
                await connection.query(
                    `INSERT INTO question_solutions (solution_id, question_id, solution_image, solution_text, created_by) VALUES (?,?,?,?,?)`,
                    [uuidv4(), questionId, question.solution_image || null, question.solution_text || null, userId]
                );
            }

            if (question.hint) {
                await connection.query(
                    `INSERT INTO question_hints (hint_id, created_by, question_id, hint_text) VALUES (?,?,?,?)`,
                    [uuidv4(), userId, questionId, question.hint]
                );
            }

            questionIds.push(questionId);
        }

        return { inserted: questionIds.length, questionIds };
    });
};

export const questionsDao = {
    getAllQuestionsByPaperId,
    getActiveQuestionsByPaperId,
    getAllQuestionsWithDetailsByPaperId,
    getQuestionById,
    getLastQuestion,
    getDailyQuestions,
    createQuestion,
    updateQuestion,
    updateQuestionWithDetails,
    deleteQuestion,
    updateQuestionStatus,
    bulkInsertQuestions
};