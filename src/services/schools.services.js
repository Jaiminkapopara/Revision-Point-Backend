import envKeys from "../config/env.config.js";
import { schoolDao } from "../dao/schools.dao.js";
import { generateSignedUrl, uploadObject } from "./aws/s3.service.js";

const getAllSchools = async (req) => {
    const schools = await schoolDao.getAllSchools();

    if (schools?.length > 0) {
        for (const school of schools) {
            school.logo_url = school?.logo_path
                ? await generateSignedUrl(envKeys.S3_BUCKET_NAME, school?.logo_path)
                : null;
        }
    }

    return schools;
}

const getActiveSchools = async (req) => {
    const activeSchools = await schoolDao.getActiveSchools();

    if (activeSchools?.length > 0) {
        for (const school of activeSchools) {
            school.logo_url = school?.logo_path
                ? await generateSignedUrl(envKeys.S3_BUCKET_NAME, school?.logo_path)
                : null;
        }
    }

    return activeSchools;
}

const getSchoolById = async (req) => {
    const { schoolId } = req.params;

    if (!schoolId) {
        throw new Error("please provide a schoolId to get school by id");
    }

    const school = await schoolDao.getSchoolById(schoolId);

    if (school) {
        school.logo_url = school?.logo_path
            ? await generateSignedUrl(envKeys.S3_BUCKET_NAME, school?.logo_path)
            : null;
    }
    return school;
}

const createSchool = async (req) => {
    const userId = req.user.user_id;
    const file = req.file
    const { school_name, school_description, website_url, contact_number, contact_email, location, year_of_establishment, status } = req.body;

    if (!school_name || !status) {
        throw new Error("school title and status are required to create a new school");
    }

    let logo_path = null;
    if (file) {
        const fileName = file.originalname;
        const mimeType = file.mimetype;
        const fileData = file.buffer;
        const key = `schools/${fileName}`;

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
        logo_path = key;
    }

    const schoolData = { school_name, school_description, logo_path, website_url, contact_number, contact_email, location, year_of_establishment, status };
    const result = await schoolDao.createSchool(schoolData, userId);
    return result;
}

const updateSchool = async (req) => {
    const userId = req.user.user_id;
    const file = req.file
    const { schoolId } = req.params;
    const { school_name, school_description, website_url, contact_number, contact_email, location, year_of_establishment, status } = req.body;

    if (!school_name || !status || !userId || !schoolId) {
        throw new Error("school title, status, school id and user id are required to update a school");
    }

    const existingSchool = await schoolDao.getSchoolById(schoolId);

    if (!existingSchool) throw new Error(`Error while updating school.`);

    let temp_logo_path = existingSchool?.logo_path;
    if (file) {
        const fileName = file.originalname;
        const mimeType = file.mimetype;
        const fileData = file.buffer;
        const key = `schools/${fileName}`;

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
        temp_logo_path = key;
    }

    const schoolData = { school_name, school_description, logo_path: temp_logo_path, website_url, contact_number, contact_email, location, year_of_establishment, status };
    const result = await schoolDao.updateSchool(schoolId, schoolData, userId);
    return result;
}

const deleteSchool = async (req) => {
    const userId = req.user.user_id;
    const { schoolId } = req.params;

    if (!schoolId || !userId) {
        throw new Error("school id and user id are required to delete a school");
    }

    const result = await schoolDao.deleteSchool(schoolId, userId);
    return result;
}

/*--------------------------------------------------*/
/*                    SCHOOL EXAMS                  */
/*--------------------------------------------------*/

const createSchoolExam = async (req) => {
    const userId = req.user.user_id;
    const { school_id, exam_name, exam_date, exam_board, syllabus } = req.body;

    if (!exam_name || !school_id) {
        throw new Error("exam name and school id are required to create a new exam");
    }

    const result = await schoolDao.createSchoolExam({ school_id, exam_name, exam_date, exam_board, syllabus }, userId);

    if (!result.affectedRows) throw new Error(`Error while creating school exam.`);

    return result;
}

const updateSchoolExam = async (req) => {
    const userId = req.user.user_id;
    const { schoolExamId } = req.params;
    const { school_id, exam_name, exam_date, exam_board, syllabus } = req.body;

    if (!exam_name || !school_id || !schoolExamId) {
        throw new Error("exam name, school id and school exam id are required to update a new exam");
    }

    const result = await schoolDao.updateSchoolExam(schoolExamId, { school_id, exam_name, exam_date, exam_board, syllabus }, userId);

    if (!result.affectedRows) throw new Error(`Error while updating school exam.`);

    return result;
}

const getSchoolExamById = async (req) => {
    const { schoolExamId } = req.params;

    if (!schoolExamId) {
        throw new Error("school exam id is required to get school exam by id");
    }

    const result = await schoolDao.getSchoolExamById(schoolExamId);

    if (!result) throw new Error(`Error while getting school exam by id.`);

    return result;
}

const getSchoolExamsBySchoolId = async (req) => {
    const { schoolId } = req.params;

    if (!schoolId) {
        throw new Error("school id is required to get school exams by school id");
    }

    const result = await schoolDao.getSchoolExamsBySchoolId(schoolId);
    return result;
}

const deleteSchoolExam = async (req) => {
    const userId = req.user.user_id;
    const { schoolExamId } = req.params;

    if (!schoolExamId || !userId) {
        throw new Error("school exam id and user id are required to delete a exam");
    }

    const result = await schoolDao.deleteSchoolExam(schoolExamId, userId);

    if (!result.affectedRows) throw new Error(`Error while deleting school exam.`);

    return result;
}

/*--------------------------------------------------*/
/*               SCHOOL INTERVIEW TIPS              */
/*--------------------------------------------------*/

const createSchoolInterviewTip = async (req) => {
    const userId = req.user.user_id;
    const { school_id, tip_title, tip_content } = req.body;

    if (!tip_title || !school_id) {
        throw new Error("tip title and school id are required to create a new tip");
    }

    const result = await schoolDao.createSchoolInterviewTip({ school_id, tip_title, tip_content }, userId);

    if (!result.affectedRows) throw new Error(`Error while creating school interview tip.`);

    return result;
}

const updateSchoolInterviewTip = async (req) => {
    const userId = req.user.user_id;
    const { schoolInterviewTipId } = req.params;
    const { tip_title, tip_content } = req.body;

    if (!tip_title || !schoolInterviewTipId) {
        throw new Error("tip title and school interview tip id are required to update a new tip");
    }

    const result = await schoolDao.updateSchoolInterviewTip(schoolInterviewTipId, { tip_title, tip_content }, userId);

    if (!result.affectedRows) throw new Error(`Error while updating school interview tip.`);

    return result;
}

const getSchoolInterviewTipById = async (req) => {
    const { schoolInterviewTipId } = req.params;

    if (!schoolInterviewTipId) {
        throw new Error("school interview tip id is required to get school interview tip by id");
    }

    const result = await schoolDao.getSchoolInterviewTipById(schoolInterviewTipId);

    if (!result) throw new Error(`Error while getting school interview tip by id.`);

    return result;
}

const getSchoolInterviewTipsBySchoolId = async (req) => {
    const { schoolId } = req.params;

    if (!schoolId) {
        throw new Error("school id is required to get school interview tips by school id");
    }

    const result = await schoolDao.getSchoolInterviewTipsBySchoolId(schoolId);
    return result;
}

const deleteSchoolInterviewTip = async (req) => {
    const userId = req.user.user_id;
    const { schoolInterviewTipId } = req.params;

    if (!schoolInterviewTipId || !userId) {
        throw new Error("school interview tip id and user id are required to delete a tip");
    }

    const result = await schoolDao.deleteSchoolInterviewTip(schoolInterviewTipId, userId);

    if (!result.affectedRows) throw new Error(`Error while deleting school interview tip.`);

    return result;
}

/*--------------------------------------------------*/
/*                   SCHOOL FAQ                     */
/*--------------------------------------------------*/

const createSchoolFaq = async (req) => {
    const userId = req.user.user_id;
    const { school_id, question, answer } = req.body;

    if (!question || !answer || !school_id) {
        throw new Error("question, answer and school id are required to create a new faq");
    }

    const result = await schoolDao.createSchoolFaq({ school_id, question, answer }, userId);

    if (!result.affectedRows) throw new Error(`Error while creating school faq.`);

    return result;
}

const updateSchoolFaq = async (req) => {
    const userId = req.user.user_id;
    const { schoolFaqId } = req.params;
    const { question, answer } = req.body;

    if (!schoolFaqId || !question || !answer) {
        throw new Error("school faq id, question, answer are required to update a faq");
    }

    const result = await schoolDao.updateSchoolFaq(schoolFaqId, { question, answer }, userId);

    if (!result.affectedRows) throw new Error(`Error while updating school faq.`);

    return result;
}

const getSchoolFaqById = async (req) => {
    const { schoolFaqId } = req.params;

    if (!schoolFaqId) {
        throw new Error("school faq id is required to get school faq by id");
    }

    const result = await schoolDao.getSchoolFaqById(schoolFaqId);

    if (!result) throw new Error(`Error while getting school faq by id.`);

    return result;
}

const getSchoolFaqsBySchoolId = async (req) => {
    const { schoolId } = req.params;

    if (!schoolId) {
        throw new Error("school id is required to get school faqs by school id");
    }

    const result = await schoolDao.getSchoolFaqsBySchoolId(schoolId);
    return result;
}

const deleteSchoolFaq = async (req) => {
    const userId = req.user.user_id;
    const { schoolFaqId } = req.params;

    if (!schoolFaqId || !userId) {
        throw new Error("school faq id and user id are required to delete a faq");
    }

    const result = await schoolDao.deleteSchoolFaq(schoolFaqId, userId);

    if (!result.affectedRows) throw new Error(`Error while deleting school faq.`);

    return result;
}

export const schoolsServices = {
    getAllSchools,
    getActiveSchools,
    getSchoolById,
    createSchool,
    updateSchool,
    deleteSchool,
    createSchoolExam,
    updateSchoolExam,
    getSchoolExamById,
    getSchoolExamsBySchoolId,
    deleteSchoolExam,
    createSchoolInterviewTip,
    updateSchoolInterviewTip,
    getSchoolInterviewTipById,
    getSchoolInterviewTipsBySchoolId,
    deleteSchoolInterviewTip,
    createSchoolFaq,
    updateSchoolFaq,
    getSchoolFaqById,
    getSchoolFaqsBySchoolId,
    deleteSchoolFaq,
}