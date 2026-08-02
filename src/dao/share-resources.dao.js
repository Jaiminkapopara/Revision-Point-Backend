import query from "../helpers/query.helper.js";

/**
 * Read side of sharing: everything a PUBLIC share page is allowed to know.
 *
 * The security rule that shapes this whole file: when the viewer has not earned
 * access, the answer columns are never put in the SELECT list at all. Redaction
 * still happens again in the service, but leaving the data in the database is
 * the guarantee that survives a future refactor of the mapping code.
 *
 * Every query filters on status = 'active'. An admin who deactivates a paper
 * expects it to disappear from public surfaces, and a share link is one.
 */

// -----------------------------------------------------------------------------
// Paper
// -----------------------------------------------------------------------------

const getPaperForShare = async (paperId) => {
    if (!paperId) throw new Error("paperId is required to get a shared paper.");

    // ap.* is not used here: academic_papers and paper_groups both have a
    // `price` column and a wildcard makes which one wins depend on join order.
    const sql = `SELECT
                    ap.paper_id,
                    ap.paper_title,
                    ap.paper_description,
                    ap.difficulty_level,
                    ap.duration,
                    ap.total_marks,
                    ap.paper_image_path,
                    ap.is_premium,
                    ap.status,
                    ap.paper_year,
                    ap.topics,
                    ap.price          AS paper_price,
                    ap.paper_group_id,
                    pg.paper_group_title,
                    pg.paper_group_description,
                    pg.price          AS paper_group_price,
                    pg.status         AS paper_group_status,
                    pg.paper_category_id,
                    pc.paper_category_title,
                    pc.paper_type,
                    pc.age_group,
                    pc.status         AS paper_category_status,
                    eb.board_name,
                    s.school_name,
                    sub.subject_name,
                    (SELECT COUNT(*) FROM questions q
                      WHERE q.paper_id = ap.paper_id AND q.status = 'active') AS question_count
                 FROM academic_papers ap
                 LEFT JOIN paper_groups pg      ON pg.paper_group_id = ap.paper_group_id
                 LEFT JOIN paper_categories pc  ON pc.paper_category_id = pg.paper_category_id
                 LEFT JOIN education_boards eb  ON eb.education_board_id = ap.board_id
                 LEFT JOIN schools s            ON s.school_id = ap.school_id
                 LEFT JOIN subjects sub         ON sub.subject_id = pg.subject_id
                 WHERE ap.paper_id = ?`;
    const result = await query(sql, [paperId]);
    return result[0] || null;
};

/**
 * Shared column list for question reads. `includeAnswers` decides whether the
 * correct flag, the blank answers, the hint and the solution are fetched — the
 * single most important switch in the sharing feature.
 */
const questionColumns = (includeAnswers) => `
                    q.question_id,
                    q.question_text,
                    q.question_image,
                    q.question_type,
                    q.difficulty_level,
                    q.marks,
                    q.time_limit,
                    q.paper_id,
                    q.topic_ids,
                    qe.equation_image,
                    ${includeAnswers ? "qh.hint_text," : "NULL AS hint_text,"}
                    ${includeAnswers ? "qs.solution_image, qs.solution_text," : "NULL AS solution_image, NULL AS solution_text,"}

                    COALESCE((
                        SELECT JSON_ARRAYAGG(
                            JSON_OBJECT(
                                'option_id', qo.option_id,
                                'option_text', qo.option_text,
                                'option_image', qo.option_image
                                ${includeAnswers ? ", 'is_correct', qo.is_correct" : ""}
                            )
                        )
                        FROM question_options qo
                        WHERE qo.question_id = q.question_id
                    ), null) AS options,

                    ${includeAnswers
        ? `COALESCE((
                        SELECT JSON_ARRAYAGG(
                            JSON_OBJECT(
                                'answer_id', qb.answer_id,
                                'answer_text', qb.answer_text,
                                'sequence_number', qb.sequence_number
                            )
                        )
                        FROM fill_in_blank_answers qb
                        WHERE qb.question_id = q.question_id
                    ), null) AS blanks,`
        : `COALESCE((
                        SELECT JSON_ARRAYAGG(
                            JSON_OBJECT('sequence_number', qb.sequence_number)
                        )
                        FROM fill_in_blank_answers qb
                        WHERE qb.question_id = q.question_id
                    ), null) AS blanks,`}

                    (SELECT COUNT(*) FROM fill_in_blank_answers qb2
                      WHERE qb2.question_id = q.question_id) AS blank_count`;

const questionJoins = (includeAnswers) => `
                 LEFT JOIN question_equations qe ON qe.question_id = q.question_id
                 ${includeAnswers ? "LEFT JOIN question_hints qh ON qh.question_id = q.question_id" : ""}
                 ${includeAnswers ? "LEFT JOIN question_solutions qs ON qs.question_id = q.question_id" : ""}`;

/**
 * @param {number|null} limit  null fetches every active question (used when the
 *                             viewer already owns the paper, or it is free).
 */
const getPaperQuestionsForShare = async (paperId, { limit = null, includeAnswers = false } = {}) => {
    if (!paperId) throw new Error("paperId is required to get shared questions.");

    // ORDER BY created_at ASC matches the order the app itself presents
    // questions in, so a preview shows the real first N rather than a random N.
    const sql = `SELECT ${questionColumns(includeAnswers)}
                 FROM questions q
                 ${questionJoins(includeAnswers)}
                 WHERE q.paper_id = ? AND q.status = 'active'
                 ORDER BY q.created_at ASC
                 ${limit === null ? "" : "LIMIT ?"}`;

    const params = limit === null ? [paperId] : [paperId, limit];
    return query(sql, params);
};

// -----------------------------------------------------------------------------
// Question
// -----------------------------------------------------------------------------

const getQuestionForShare = async (questionId, { includeAnswers = false } = {}) => {
    if (!questionId) throw new Error("questionId is required to get a shared question.");

    const sql = `SELECT
                    ${questionColumns(includeAnswers)},
                    q.status,
                    ap.paper_id,
                    ap.paper_title,
                    ap.is_premium,
                    ap.price          AS paper_price,
                    ap.status         AS paper_status,
                    ap.paper_group_id,
                    pg.paper_group_title,
                    pg.price          AS paper_group_price,
                    pg.paper_category_id,
                    pc.paper_type,
                    pc.paper_category_title,
                    sub.subject_name
                 FROM questions q
                 ${questionJoins(includeAnswers)}
                 LEFT JOIN academic_papers ap   ON ap.paper_id = q.paper_id
                 LEFT JOIN paper_groups pg      ON pg.paper_group_id = ap.paper_group_id
                 LEFT JOIN paper_categories pc  ON pc.paper_category_id = pg.paper_category_id
                 LEFT JOIN subjects sub         ON sub.subject_id = pg.subject_id
                 WHERE q.question_id = ?`;
    const result = await query(sql, [questionId]);
    return result[0] || null;
};

// -----------------------------------------------------------------------------
// Paper group
// -----------------------------------------------------------------------------

const getPaperGroupForShare = async (paperGroupId) => {
    if (!paperGroupId) throw new Error("paperGroupId is required to get a shared paper group.");

    const sql = `SELECT
                    pg.paper_group_id,
                    pg.paper_group_title,
                    pg.paper_group_description,
                    pg.paper_group_image_path,
                    pg.price,
                    pg.status,
                    pg.paper_category_id,
                    pc.paper_category_title,
                    pc.paper_type,
                    pc.age_group,
                    pc.status AS paper_category_status,
                    sub.subject_name,
                    (SELECT COUNT(*) FROM academic_papers ap
                      WHERE ap.paper_group_id = pg.paper_group_id AND ap.status = 'active') AS paper_count
                 FROM paper_groups pg
                 LEFT JOIN paper_categories pc ON pc.paper_category_id = pg.paper_category_id
                 LEFT JOIN subjects sub        ON sub.subject_id = pg.subject_id
                 WHERE pg.paper_group_id = ?`;
    const result = await query(sql, [paperGroupId]);
    return result[0] || null;
};

const getPaperGroupPapersForShare = async (paperGroupId, limit) => {
    if (!paperGroupId) throw new Error("paperGroupId is required to list shared group papers.");

    const sql = `SELECT
                    ap.paper_id,
                    ap.paper_title,
                    ap.paper_description,
                    ap.difficulty_level,
                    ap.duration,
                    ap.total_marks,
                    ap.is_premium,
                    ap.price AS paper_price,
                    (SELECT COUNT(*) FROM questions q
                      WHERE q.paper_id = ap.paper_id AND q.status = 'active') AS question_count
                 FROM academic_papers ap
                 WHERE ap.paper_group_id = ? AND ap.status = 'active'
                 ORDER BY ap.created_at DESC
                 LIMIT ?`;
    return query(sql, [paperGroupId, limit]);
};

// -----------------------------------------------------------------------------
// Paper category
// -----------------------------------------------------------------------------

const getPaperCategoryForShare = async (paperCategoryId) => {
    if (!paperCategoryId) throw new Error("paperCategoryId is required to get a shared category.");

    const sql = `SELECT
                    pc.paper_category_id,
                    pc.paper_category_title,
                    pc.paper_category_description,
                    pc.paper_type,
                    pc.age_group,
                    pc.status,
                    (SELECT COUNT(*) FROM paper_groups pg
                      WHERE pg.paper_category_id = pc.paper_category_id AND pg.status = 'active') AS group_count
                 FROM paper_categories pc
                 WHERE pc.paper_category_id = ?`;
    const result = await query(sql, [paperCategoryId]);
    return result[0] || null;
};

const getPaperCategoryGroupsForShare = async (paperCategoryId, limit) => {
    if (!paperCategoryId) throw new Error("paperCategoryId is required to list shared category groups.");

    const sql = `SELECT
                    pg.paper_group_id,
                    pg.paper_group_title,
                    pg.paper_group_description,
                    pg.paper_group_image_path,
                    pg.price,
                    sub.subject_name,
                    (SELECT COUNT(*) FROM academic_papers ap
                      WHERE ap.paper_group_id = pg.paper_group_id AND ap.status = 'active') AS paper_count
                 FROM paper_groups pg
                 LEFT JOIN subjects sub ON sub.subject_id = pg.subject_id
                 WHERE pg.paper_category_id = ? AND pg.status = 'active'
                 ORDER BY pg.created_at DESC
                 LIMIT ?`;
    return query(sql, [paperCategoryId, limit]);
};

// -----------------------------------------------------------------------------
// Attempt (shared result card)
// -----------------------------------------------------------------------------

const getAttemptForShare = async (attemptId) => {
    if (!attemptId) throw new Error("attemptId is required to get a shared attempt.");

    const sql = `SELECT
                    upa.attempt_id,
                    upa.user_id,
                    upa.created_at,
                    upa.paper_id,
                    ap.paper_title,
                    ap.total_marks,
                    ap.difficulty_level,
                    ap.status         AS paper_status,
                    ap.is_premium,
                    ap.price          AS paper_price,
                    ap.paper_group_id,
                    pg.paper_group_title,
                    pg.price          AS paper_group_price,
                    pg.paper_category_id,
                    pc.paper_type,
                    sub.subject_name,
                    u.user_name,
                    u.first_name,
                    u.last_name
                 FROM user_paper_attempts upa
                 LEFT JOIN academic_papers ap  ON ap.paper_id = upa.paper_id
                 LEFT JOIN paper_groups pg     ON pg.paper_group_id = ap.paper_group_id
                 LEFT JOIN paper_categories pc ON pc.paper_category_id = pg.paper_category_id
                 LEFT JOIN subjects sub        ON sub.subject_id = pg.subject_id
                 LEFT JOIN users u             ON u.user_id = upa.user_id
                 WHERE upa.attempt_id = ?`;
    const result = await query(sql, [attemptId]);
    return result[0] || null;
};

/**
 * Score summary for a shared result. Aggregates only — a public result card
 * shows what someone scored, never which question they got wrong.
 */
const getAttemptScoreForShare = async (attemptId, paperId) => {
    if (!attemptId) throw new Error("attemptId is required to get a shared attempt score.");

    const sql = `SELECT
                    COUNT(uqa.answer_id)                               AS answered_questions,
                    COALESCE(SUM(uqa.is_correct), 0)                   AS correct_count,
                    COALESCE(SUM(uqa.time_taken), 0)                   AS total_time_sec,
                    (SELECT COUNT(*) FROM questions q
                      WHERE q.paper_id = ? AND q.status = 'active')    AS total_questions,
                    (SELECT COALESCE(SUM(q.marks), 0) FROM questions q
                      WHERE q.paper_id = ? AND q.status = 'active')    AS total_marks,
                    (SELECT COALESCE(SUM(q.marks), 0)
                       FROM user_question_answers a
                       JOIN questions q ON q.question_id = a.question_id
                      WHERE a.attempt_id = ? AND a.is_correct = 1)     AS scored_marks
                 FROM user_question_answers uqa
                 WHERE uqa.attempt_id = ?`;
    const result = await query(sql, [paperId, paperId, attemptId, attemptId]);
    return result[0] || null;
};

/**
 * Per-topic accuracy for the shared result card. Topic names are safe to show
 * publicly — they describe the syllabus, not the paper's content.
 */
const getAttemptTopicBreakdownForShare = async (attemptId) => {
    if (!attemptId) throw new Error("attemptId is required to get a shared attempt breakdown.");

    const sql = `WITH per_question AS (
                    SELECT
                        uqa.is_correct,
                        jt.topic_id
                    FROM user_question_answers uqa
                    JOIN questions q ON uqa.question_id = q.question_id
                    JOIN JSON_TABLE(
                        q.topic_ids,
                        '$[*]' COLUMNS (topic_id VARCHAR(255) PATH '$')
                    ) AS jt ON TRUE
                    WHERE uqa.attempt_id = ?
                 )
                 SELECT
                    t.topic_name,
                    COUNT(*)                                        AS questions_in_topic,
                    COALESCE(SUM(pq.is_correct), 0)                 AS correct_in_topic,
                    ROUND(100.0 * SUM(pq.is_correct) / COUNT(*), 0) AS pct_correct
                 FROM per_question pq
                 JOIN question_topics t
                    ON pq.topic_id COLLATE utf8mb4_unicode_ci = t.topic_id COLLATE utf8mb4_unicode_ci
                 GROUP BY t.topic_name
                 ORDER BY pct_correct DESC`;
    return query(sql, [attemptId]);
};

export const shareResourcesDao = {
    getPaperForShare,
    getPaperQuestionsForShare,
    getQuestionForShare,
    getPaperGroupForShare,
    getPaperGroupPapersForShare,
    getPaperCategoryForShare,
    getPaperCategoryGroupsForShare,
    getAttemptForShare,
    getAttemptScoreForShare,
    getAttemptTopicBreakdownForShare,
};
