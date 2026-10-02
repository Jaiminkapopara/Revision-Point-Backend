import { userPaperGroupAccessDao } from "../dao/user-paper-group-access.dao.js";
import { paperGroupDao } from "../dao/paper-groups.dao.js";

const getUserPaperGroupAccess = async (req) => {
    const userId = req.user.user_id;

    if (req.user?.user_type === "admin") {
        return await paperGroupDao.getActivePaperGroups();
    }

    const result = await userPaperGroupAccessDao.getUserPaperGroupAccess(userId);
    return result;
}

const getUserPaperGroupAccessByPaperGroupId = async (req) => {
    const { paperGroupId } = req.params;
    const userId = req.user.user_id;

    if (req.user?.user_type === "admin") {
        return { paper_group_id: paperGroupId, user_id: userId, is_admin: true };
    }

    const result = await userPaperGroupAccessDao.getUserPaperGroupAccessByPaperGroupId(paperGroupId, userId);
    return result;
}

const getPaperAccessByUniqueId = async (req) => {
    const { paperAccessId } = req.params;

    const result = await userPaperGroupAccessDao.getPaperAccessByUniqueId(paperAccessId);
    return result;
}

const createPaperGroupAccess = async (req) => {
    const userId = req.user.user_id;

    const result = await userPaperGroupAccessDao.createPaperGroupAccess(req.body, userId);
    return result;
}

export const userPaperGroupAccessServices = {
    getUserPaperGroupAccess,
    getUserPaperGroupAccessByPaperGroupId,
    getPaperAccessByUniqueId,
    createPaperGroupAccess
}