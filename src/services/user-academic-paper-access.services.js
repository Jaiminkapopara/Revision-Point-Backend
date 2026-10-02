import { userAcademicPaperAccessDao } from "../dao/user-academic-paper-access.dao.js";
import { academicPapersDao } from "../dao/academic-papers.dao.js";

const getUserAcademicPaperAccess = async (req) => {
    const userId = req.user.user_id;

    if (req.user?.user_type === "admin") {
        return await academicPapersDao.getActiveAcademicPapers();
    }

    const result = await userAcademicPaperAccessDao.getUserAcademicPaperAccess(userId);
    return result;
}

const getUserAcademicPaperAccessByPaperId = async (req) => {
    const { paperId } = req.params;
    const userId = req.user.user_id;

    if (req.user?.user_type === "admin") {
        return { paper_id: paperId, user_id: userId, is_admin: true };
    }

    const result = await userAcademicPaperAccessDao.getUserAcademicPaperAccessByPaperId(paperId, userId);
    return result;
}

const getAcademicPaperAccessByUniqueId = async (req) => {
    const { paperAccessId } = req.params;

    const result = await userAcademicPaperAccessDao.getAcademicPaperAccessByUniqueId(paperAccessId);
    return result;
}

const createAcademicPaperAccess = async (req) => {
    const userId = req.user.user_id;

    const result = await userAcademicPaperAccessDao.createAcademicPaperAccess(req.body, userId);
    return result;
}

export const userAcademicPaperAccessServices = {
    getUserAcademicPaperAccess,
    getUserAcademicPaperAccessByPaperId,
    getAcademicPaperAccessByUniqueId,
    createAcademicPaperAccess
}