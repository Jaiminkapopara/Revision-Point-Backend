import query from "../helpers/query.helper.js";
import { v4 as uuidv4 } from 'uuid';

// CREATE TABLE user_bookmark_paper (
//     bookmark_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NOT NULL,
//     paper_id VARCHAR(255) NOT NULL,

//     CONSTRAINT fk_bookmark_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
//     CONSTRAINT fk_bookmark_paper FOREIGN KEY (paper_id) REFERENCES academic_papers(paper_id) ON DELETE CASCADE
// );

const getAllBookmarkPapers = async () => {
    const sql = `SELECT * FROM user_bookmark_paper`;
    const result = await query(sql);
    return result;
}

const getUserBookmarkPapers = async (userId) => {
    if (!userId) throw new Error("userId is required to get user bookmarks");

    const sql = `SELECT 
                    user_bookmark_paper.*,
                    academic_papers.*, 
                    schools.school_name,
                    paper_groups.paper_category_id
                FROM user_bookmark_paper
                LEFT JOIN academic_papers ON user_bookmark_paper.paper_id = academic_papers.paper_id 
                LEFT JOIN schools ON academic_papers.school_id = schools.school_id
                LEFT JOIN paper_groups ON academic_papers.paper_group_id = paper_groups.paper_group_id
                WHERE user_id =?`;
    const result = await query(sql, [userId]);
    return result;
}

const createBookmarkPaper = async (bookmarkData, userId) => {
    if (!bookmarkData.paper_id) throw new Error("paperId is required to create bookmark paper.");
    if (!userId) throw new Error("created by userId is required to create bookmark paper.");

    const sql = `INSERT INTO user_bookmark_paper (bookmark_id, user_id, paper_id) VALUES (?,?,?)`;
    const result = await query(sql, [uuidv4(), userId, bookmarkData.paper_id]);
    return result;
}

const deleteBookmarkPaper = async (bookmarkId, userId) => {
    if (!bookmarkId) throw new Error("bookmarkId is required to delete bookmark paper.");
    if (!userId) throw new Error("deletedBy userId is required to delete bookmark paper.");

    const sql = `DELETE FROM user_bookmark_paper WHERE bookmark_id =? AND user_id =?`;
    const result = await query(sql, [bookmarkId, userId]);

    if (!result.affectedRows) throw new Error(`bookmark with ${bookmarkId} not found in deleteBookmarkPaper.`);

    return result;
}

export const userBookmarkPapersDao = {
    getAllBookmarkPapers,
    getUserBookmarkPapers,
    createBookmarkPaper,
    deleteBookmarkPaper,
};