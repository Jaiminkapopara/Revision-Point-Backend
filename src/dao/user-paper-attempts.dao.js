import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE user_paper_attempts (
//     attempt_id VARCHAR(255) PRIMARY KEY, 
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 

//     user_id VARCHAR(255) NOT NULL,
//     paper_id VARCHAR(255) NOT NULL, 

//     CONSTRAINT fk_paper_attempt_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CONSTRAINT fk_attempt_paper FOREIGN KEY (paper_id) REFERENCES academic_papers(paper_id), 
// );

const getUserPaperAttempts = async (userId) => {
  if (!userId) throw new Error("userId is required to get user paper attempts");

  const sql = `SELECT 
                  upa.*,
                  ap.paper_title,
                  ap.paper_description,
                  ap.paper_id,
                  pg.paper_group_id,
                  pc.paper_category_id,
                  pc.paper_type
                FROM user_paper_attempts upa 
                LEFT JOIN academic_papers ap ON upa.paper_id = ap.paper_id
                LEFT JOIN paper_groups pg ON pg.paper_group_id = ap.paper_group_id
                LEFT JOIN paper_categories pc ON pc.paper_category_id = pg.paper_category_id
                WHERE upa.user_id = ?
                ORDER BY upa.created_at DESC`;
  const result = await query(sql, [userId]);
  return result;
}

const getUserPaperAttemptsByPaperId = async (paperId, userId) => {
  if (!paperId) throw new Error("paperId is required to get user paper attempts");
  if (!userId) throw new Error("userId is required to get user paper attempts");

  const sql = `SELECT * FROM user_paper_attempts WHERE paper_id = ? AND user_id = ?`;
  const result = await query(sql, [paperId, userId]);
  return result;
}

const createPaperAttempt = async (paperId, userId) => {
  if (!paperId) throw new Error("paperId is required to create a new paper attempt.");
  if (!userId) throw new Error("user id is required to create a new paper attempt.");

  const uniqueId = uuidv4();

  const sql = `INSERT INTO user_paper_attempts (attempt_id, user_id, paper_id) VALUES (?,?,?)`;
  const result = await query(sql, [uniqueId, userId, paperId]);
  return { ...result, attempt_id: uniqueId };
}

const getPaperAttemptAnalyticsByAttemptId = async (attemptId) => {
  if (!attemptId) throw new Error("attemptId is required to get paper attempt analytics.");

  const attemptSql = `SELECT * FROM user_paper_attempts WHERE attempt_id = ?`;
  const attemptResult = await query(attemptSql, [attemptId]);

  const questionAnswerSql = `SELECT 
                                    *,
                                    SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct_questions,
                                    SUM(CASE WHEN is_correct = 0 THEN 1 ELSE 0 END) as incorrect_questions
                                FROM user_question_answers
                                WHERE attempt_id = ?
                                GROUP BY answer_id`;
  const questionAnswerResult = await query(questionAnswerSql, [attemptId]);

  const topicWiseAnalyticsSql = `WITH per_question AS (
                                      SELECT
                                        q.question_id,
                                        uqa.is_correct,
                                        uqa.time_taken,
                                        jt.topic_id
                                      FROM user_question_answers uqa
                                      JOIN questions q
                                        ON uqa.question_id = q.question_id
                                      -- unnest topic_ids JSON array into rows
                                      JOIN JSON_TABLE(
                                        q.topic_ids,
                                        '$[*]' COLUMNS (topic_id VARCHAR(255) PATH '$')
                                      ) AS jt
                                        ON TRUE
                                      WHERE uqa.attempt_id = ?
                                    )
                                    SELECT
                                      pq.topic_id,
                                      t.topic_name,
                                      COUNT(*)                                  AS questions_in_topic,
                                      SUM(pq.is_correct)                        AS correct_in_topic,
                                      ROUND(100.0 * SUM(pq.is_correct) / COUNT(*), 2) AS pct_correct,
                                      ROUND(AVG(pq.time_taken), 2)              AS avg_time_sec
                                    FROM per_question pq
                                    JOIN question_topics t
                                      ON pq.topic_id COLLATE utf8mb4_unicode_ci = t.topic_id COLLATE utf8mb4_unicode_ci
                                    GROUP BY pq.topic_id, t.topic_name
                                    ORDER BY pct_correct ASC;  -- or whichever order you prefer
                                    `
  const topicWiseAnalyticsResult = await query(topicWiseAnalyticsSql, [attemptId]);

  const difficultyWiseAnalyticsSql = `SELECT
                                          q.difficulty_level,
                                          COUNT(*)                                  AS total_answered,
                                          SUM(uqa.is_correct)                       AS total_correct,
                                          ROUND(100.0 * SUM(uqa.is_correct) / COUNT(*), 2) AS pct_correct,
                                          ROUND(AVG(uqa.time_taken), 2)             AS avg_time_sec
                                        FROM user_question_answers uqa
                                        JOIN questions q
                                          ON uqa.question_id = q.question_id
                                        WHERE uqa.attempt_id = ?
                                        GROUP BY q.difficulty_level, uqa.answer_id
                                        ORDER BY FIELD(q.difficulty_level,'easy','moderate','hard');`
  const difficultyWiseAnalyticsResult = await query(difficultyWiseAnalyticsSql, [attemptId]);

  const overAllAnalytics = `SELECT
                                COUNT(*)                            AS total_questions,
                                SUM(is_correct)                     AS correct_count,
                                ROUND(100.0 * SUM(is_correct) / COUNT(*), 2)  AS pct_score,
                                SUM(time_taken)                     AS total_time_sec,
                                ROUND(AVG(time_taken), 2)           AS avg_time_sec
                              FROM user_question_answers
                              WHERE attempt_id = ?;`
  const overAllAnalyticsResult = await query(overAllAnalytics, [attemptId]);

  const difficultyWiseGroupedAnalytics = `SELECT
                                              q.difficulty_level,
                                              COUNT(*) AS total,
                                              SUM(uqa.is_correct) AS correct,
                                              COUNT(*) - SUM(uqa.is_correct) AS incorrect,
                                              ROUND(AVG(uqa.time_taken), 2) AS avg_time_sec
                                            FROM user_question_answers uqa
                                            JOIN questions q ON uqa.question_id = q.question_id
                                            WHERE uqa.attempt_id = ?
                                            GROUP BY q.difficulty_level
                                            ORDER BY FIELD(q.difficulty_level, 'easy', 'moderate', 'hard');
                                            `
  const difficultyWiseGroupedAnalyticsResult = await query(difficultyWiseGroupedAnalytics, [attemptId]);

  const scoredMarksAnalytics = `SELECT
                                  SUM(q.marks) AS total_marks,
                                  SUM(CASE WHEN uqa.is_correct = 1 THEN q.marks ELSE 0 END) AS scored_marks,
                                  ROUND(
                                    100.0 * SUM(CASE WHEN uqa.is_correct = 1 THEN q.marks ELSE 0 END) /
                                    NULLIF(SUM(q.marks), 0), 2
                                  ) AS percentage_score
                                FROM questions q
                                LEFT JOIN user_question_answers uqa 
                                  ON q.question_id = uqa.question_id AND uqa.attempt_id = ?
                                WHERE q.paper_id = ?;  
`
  const scoredMarksAnalyticsResult = await query(scoredMarksAnalytics, [attemptId, attemptResult[0].paper_id]);

  return { attemptResult, questionAnswerResult, topicWiseAnalyticsResult, difficultyWiseAnalyticsResult, overAllAnalyticsResult, difficultyWiseGroupedAnalyticsResult, scoredMarksAnalyticsResult };
}

const getLeaderBoard = async (paperId) => {
  if (!paperId) throw new Error("paperId is required to get leader board.");

  const sql = `SELECT
                              u.user_id,
                              u.user_name,
                              COUNT(*) AS total_attempts,
                              SUM(uqa.is_correct) AS correct_count,
                              SUM(CASE WHEN uqa.is_correct = 1 THEN q.marks ELSE 0 END) AS scored_marks,
                              ROUND(
                                100.0 * SUM(CASE WHEN uqa.is_correct = 1 THEN q.marks ELSE 0 END) /
                                NULLIF(SUM(q.marks), 0), 2
                              ) AS percentage_score
                            FROM user_paper_attempts upa
                            JOIN users u
                              ON upa.user_id = u.user_id
                            JOIN questions q
                              ON upa.paper_id = q.paper_id
                            LEFT JOIN user_question_answers uqa
                              ON q.question_id = uqa.question_id AND uqa.attempt_id = upa.attempt_id
                            WHERE upa.paper_id = ?
                            GROUP BY u.user_id, u.user_name
                            ORDER BY scored_marks DESC, percentage_score DESC;  
`
  const result = await query(sql, [paperId]);
  return result;
}

const checkUserAlreadyAttemptedPaper = async (paperId, userId) => {
  if (!paperId || !userId) throw new Error("paperId and userId are required to check if user already given exam.");

  const sql = `SELECT COUNT(*) AS total_counts
                FROM user_paper_attempts
                WHERE paper_id = ? AND user_id = ?;  
`
  const result = await query(sql, [paperId, userId]);
  return result[0].total_counts > 0;
}



export const userPaperAttemptsDao = {
  getUserPaperAttempts,
  getUserPaperAttemptsByPaperId,
  createPaperAttempt,
  getPaperAttemptAnalyticsByAttemptId,
  getLeaderBoard,
  checkUserAlreadyAttemptedPaper
}