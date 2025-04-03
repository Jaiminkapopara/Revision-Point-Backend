import { userBookmarkPapersDao } from "../dao/user-bookmark-papers.dao.js"

const getAllBookmarkPapers = async (req) => {
    const bookmarkPapers = await userBookmarkPapersDao.getAllBookmarkPapers();
    return bookmarkPapers;
}

const getUserBookmarkPapers = async (req) => {
    const userId = req.user.user_id;

    const bookmarkPapers = await userBookmarkPapersDao.getUserBookmarkPapers(userId);
    return bookmarkPapers;
}

const createBookmarkPaper = async (req) => {
    const userId = req.user.user_id;

    const bookmarkPaper = await userBookmarkPapersDao.createBookmarkPaper(req.body, userId);
    return bookmarkPaper;
}

const deleteBookmarkPaper = async (req) => {
    const userId = req.user.user_id;
    const { bookmarkPaperId } = req.params;

    const bookmarkPaper = await userBookmarkPapersDao.deleteBookmarkPaper(bookmarkPaperId, userId);
    return bookmarkPaper;
}

export const userBookmarkPapersServices = {
    getAllBookmarkPapers,
    getUserBookmarkPapers,
    createBookmarkPaper,
    deleteBookmarkPaper,
};