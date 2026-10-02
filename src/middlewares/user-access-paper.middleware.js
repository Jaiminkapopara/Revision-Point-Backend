import { academicPapersDao } from "../dao/academic-papers.dao.js";
import { userPaperGroupAccessDao } from "../dao/user-paper-group-access.dao.js";

export const userAccessPaper = async (req, res, next) => {

    const allowedRoles = ["admin", "student"];

    // if (!req.user) {
    //     return res.status(400).json({ success: false, message: "user is not authorized." })
    // }

    // const userData = await userDao.getUserByEmail(req.user.email)

    // if (!userData[0]) {
    //     return res.status(400).json({ success: false, message: "user not found." })
    // }

    // if (!allowedRoles.includes(req.user.user_type) && !allowedRoles.includes(userData[0].user_type)) {
    //     return res.status(403).json({ success: false, message: "Access denied. Insufficient permissions.", error: "Access denied. Insufficient permissions." });
    // }

    if (!req.params.paperId) {
        return res.status(400).json({ success: false, message: "paper id is required." })
    }

    const existingPaper = await academicPapersDao.getAcademicPaperById(req.params.paperId)

    if (!existingPaper) {
        return res.status(400).json({ success: false, message: "paper not found." })
    }

    req.paperDetails = existingPaper;

    // Admin users have full access to all papers without needing to purchase.
    if (req.user?.user_type === "admin") {
        next();
        return;
    }

    if (Number(existingPaper.price) === 0) {
        next();
        return
    }

    const userPaperGroupAccess = await userPaperGroupAccessDao.getUserPaperGroupAccessByPaperGroupId(existingPaper.paper_group_id, req.user.user_id)

    if (!userPaperGroupAccess) {
        return res.status(400).json({ success: false, message: "paper group access not found." })
    }

    req.userPaperGroupAccess = userPaperGroupAccess;

    next();
};