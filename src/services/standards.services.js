import { standardDao } from "../dao/standards.dao.js";

const getAllStandards = async (req) => {
    const standards = await standardDao.getAllStandards();
    return standards;
}

const getActiveStandards = async (req) => {
    const activeStandards = await standardDao.getActiveStandards();
    return activeStandards;
}

const getStandardById = async (req) => {
    const { standardId } = req.params;

    if (!standardId) {
        throw new Error("please provide a standardId to get standard by id");
    }

    const standard = await standardDao.getStandardById(standardId);
    return standard;
}

const createStandard = async (req) => {
    const userId = req.user.user_id;
    const { standard_title, standard_description, status} = req.body;

    if (!standard_title ||!status) {
        throw new Error("standard title and status are required to create a new standard");
    }

    const standardData = { standard_title, standard_description, status };
    const result = await standardDao.createStandard(standardData, userId);
    return result;
}

const updateStandard = async (req) => {
    const userId = req.user.user_id;
    const { standardId } = req.params;
    const { standard_title, standard_description, status} = req.body;

    if(!standard_title || !status || !userId || !standardId ){
        throw new Error("standard title, status, standard id and user id are required to update a standard");
    }

    const standardData = { standard_title, standard_description, status };
    const result = await standardDao.updateStandard(standardId, standardData, userId);
    return result;
}

const deleteStandard = async (req) => {
    const userId = req.user.user_id;
    const { standardId } = req.params;

    if(!standardId ||!userId){
        throw new Error("standard id and user id are required to delete a standard");
    }

    const result = await standardDao.deleteStandard(standardId, userId);
    return result;
}

export const standardServices = {
    getAllStandards,
    getActiveStandards,
    getStandardById,
    createStandard,
    updateStandard,
    deleteStandard,
}