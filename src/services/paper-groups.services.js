import { paperGroupDao } from "../dao/paper-groups.dao.js";

const getAllPaperGroups = async (req) => {
    const paperGroups = await paperGroupDao.getAllPaperGroups();
    return paperGroups;
}

const getActivePaperGroups = async (req) => {
    const activePaperGroups = await paperGroupDao.getActivePaperGroups();
    return activePaperGroups;
}

const getPaperGroupById = async (req) => {
    const { paperGroupId } = req.params;

    if (!paperGroupId) {
        throw new Error("please provide a paperGroupId to get paper group by id");
    }

    const paperGroup = await paperGroupDao.getPaperGroupById(paperGroupId);
    return paperGroup;
}

const createPaperGroup = async (req) => {
    const userId = req.user.user_id;
    const { paper_category_id, paper_group_title, paper_group_description, status} = req.body;

    if (!paper_category_id || !paper_group_title ||!status) {
        throw new Error("paper group title, category and status are required to create a new paper group");
    }

    const groupData = { paper_category_id, paper_group_title, paper_group_description, status };
    const result = await paperGroupDao.createPaperGroup(groupData, userId);
    return result;
}

const updatePaperGroup = async (req) => {
    const userId = req.user.user_id;
    const { paperGroupId } = req.params;
    const { paper_category_id, paper_group_title, paper_group_description, status} = req.body;

    if(!paper_category_id || !paper_group_title || !status || !userId || !paperGroupId ){
        throw new Error("paper group title, category, status, paper group id and user id are required to update a paper group");
    }

    const groupData = { paper_category_id, paper_group_title, paper_group_description, status };
    const result = await paperGroupDao.updatePaperGroup(paperGroupId, groupData, userId);
    return result;
}

const deletePaperGroup = async (req) => {
    const userId = req.user.user_id;
    const { paperGroupId } = req.params;

    if(!paperGroupId ||!userId){
        throw new Error("paper group id and user id are required to delete a paper group");
    }

    const result = await paperGroupDao.deletePaperGroup(paperGroupId, userId);
    return result;
}

export const paperGroupsServices = {
    getAllPaperGroups,
    getActivePaperGroups,
    getPaperGroupById,
    createPaperGroup,
    updatePaperGroup,
    deletePaperGroup,
}