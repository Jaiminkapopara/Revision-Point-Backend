import { schoolDao } from "../dao/schools.dao.js";

const getAllSchools = async (req) => {
    const schools = await schoolDao.getAllSchools();
    return schools;
}

const getActiveSchools = async (req) => {
    const activeSchools = await schoolDao.getActiveSchools();
    return activeSchools;
}

const getSchoolById = async (req) => {
    const { schoolId } = req.params;

    if (!schoolId) {
        throw new Error("please provide a schoolId to get school by id");
    }

    const school = await schoolDao.getSchoolById(schoolId);
    return school;
}

const createSchool = async (req) => {
    const userId = req.user.user_id;
    const { school_name, school_description, status} = req.body;

    if (!school_name ||!status) {
        throw new Error("school title and status are required to create a new school");
    }

    const schoolData = { school_name, school_description, status };
    const result = await schoolDao.createSchool(schoolData, userId);
    return result;
}

const updateSchool = async (req) => {
    const userId = req.user.user_id;
    const { schoolId } = req.params;
    const { school_name, school_description, status} = req.body;

    if(!school_name || !status || !userId || !schoolId ){
        throw new Error("school title, status, school id and user id are required to update a school");
    }

    const schoolData = { school_name, school_description, status };
    const result = await schoolDao.updateSchool(schoolId, schoolData, userId);
    return result;
}

const deleteSchool = async (req) => {
    const userId = req.user.user_id;
    const { schoolId } = req.params;

    if(!schoolId ||!userId){
        throw new Error("school id and user id are required to delete a school");
    }

    const result = await schoolDao.deleteSchool(schoolId, userId);
    return result;
}

export const schoolsServices = {
    getAllSchools,
    getActiveSchools,
    getSchoolById,
    createSchool,
    updateSchool,
    deleteSchool,
}