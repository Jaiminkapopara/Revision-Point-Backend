import { subjectDao } from "../dao/subjects.dao.js";

const getAllSubjects = async (req) => {
    const subjects = await subjectDao.getAllSubjects();
    return subjects;
}

const getActiveSubjects = async (req) => {
    const activeSubjects = await subjectDao.getActiveSubjects();
    return activeSubjects;
}

const getSubjectById = async (req) => {
    const { subjectId } = req.params;

    if (!subjectId) {
        throw new Error("please provide a subjectId to get subject by id");
    }

    const subject = await subjectDao.getSubjectById(subjectId);
    return subject;
}

const createSubject = async (req) => {
    const userId = req.user.user_id;
    const { subject_name, subject_description, status} = req.body;

    if (!subject_name ||!status) {
        throw new Error("subject name and status are required to create a new subject");
    }

    const subjectData = { subject_name, subject_description, status };
    const result = await subjectDao.createSubject(subjectData, userId);
    return result;
}

const updateSubject = async (req) => {
    const userId = req.user.user_id;
    const { subjectId } = req.params;
    const { subject_name, subject_description, status} = req.body;

    if(!subject_name || !status || !userId || !subjectId ){
        throw new Error("subject name, status, subject id and user id are required to update a subject");
    }

    const subjectData = { subject_name, subject_description, status };
    const result = await subjectDao.updateSubject(subjectId, subjectData, userId);
    return result;
}

const deleteSubject = async (req) => {
    const userId = req.user.user_id;
    const { subjectId } = req.params;

    if(!subjectId ||!userId){
        throw new Error("subject id and user id are required to delete a subject");
    }

    const result = await subjectDao.deleteSubject(subjectId, userId);
    return result;
}

export const subjectServices = {
    getAllSubjects,
    getActiveSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject,
}