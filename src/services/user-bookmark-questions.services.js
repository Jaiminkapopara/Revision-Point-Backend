import { userBookmarkQuestionsDao } from "../dao/user-bookmark-questions.dao.js"

const getAllBookmarkQuestions = async (req) => {
    const bookmarkQuestions = await userBookmarkQuestionsDao.getAllBookmarkQuestions();
    return bookmarkQuestions;
}

const getUserBookmarkQuestions = async (req) => {
    const userId = req.user.user_id;

    const bookmarkQuestions = await userBookmarkQuestionsDao.getUserBookmarkQuestions(userId);
    return bookmarkQuestions;
}

const createBookmarkQuestion = async (req) => {
    const userId = req.user.user_id;

    const createdBookmarkQuestion = await userBookmarkQuestionsDao.createUserBookmarkQuestion(req.body, userId);
    return createdBookmarkQuestion;
}

const deleteBookmarkQuestion = async (req) => {
    const userId = req.user.user_id;
    const { bookmarkQuestionId } = req.params;

    const deletedBookmarkQuestion = await userBookmarkQuestionsDao.deleteBookmarkQuestion(bookmarkQuestionId, userId);
    return deletedBookmarkQuestion;
}

export const userBookmarkQuestionsServices = {
    getAllBookmarkQuestions,
    getUserBookmarkQuestions,
    createBookmarkQuestion,
    deleteBookmarkQuestion,
 };