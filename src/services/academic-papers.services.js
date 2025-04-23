import envKeys from "../config/env.config.js";
import { academicPapersDao } from "../dao/academic-papers.dao.js";
import { v4 as uuidv4 } from 'uuid';
import { generateSignedUrl, uploadObject } from "./aws/s3.service.js";
import { userBookmarkPapersDao } from "../dao/user-bookmark-papers.dao.js";

const getAllAcademicPapers = async (req) => {
    const academicPapers = await academicPapersDao.getAllAcademicPapers()
    return academicPapers;
}

const getActiveAcademicPapers = async (req) => {
    const activeAcademicPapers = await academicPapersDao.getActiveAcademicPapers()
    return activeAcademicPapers;
}

const getActiveAcademicPapersByGroupId = async (req) => {
    const { paperGroupId } = req.params;

    const activeAcademicPapers = await academicPapersDao.getActiveAcademicPapersByGroupId(paperGroupId)

    const bookmarkedPapers = await userBookmarkPapersDao.getUserBookmarkPapers(req.user.user_id)

    for(const paper of activeAcademicPapers) {
        if (paper.paper_image_path) {
            paper.paper_image_path = await generateSignedUrl(envKeys.S3_BUCKET_NAME, paper.paper_image_path)
        }

        const isBookmarked = bookmarkedPapers.find(bookmark => bookmark.paper_id === paper.paper_id)
        if (isBookmarked) {
            paper.is_bookmarked = true;
            paper.bookmark_id = isBookmarked.bookmark_id
        } else {
            paper.is_bookmarked = false;
            paper.bookmark_id = null
        }

    }

    return activeAcademicPapers;
}

const getAcademicPaperById = async (req) => {
    const { paperId } = req.params;

    const academicPaper = await academicPapersDao.getAcademicPaperById(paperId);
    return academicPaper;
}

const createAcademicPaper = async (req) => {
    const userId = req.user.user_id;
    const file = req.file

    const paper_id = uuidv4()

    let paper_image_path = null;
    if (file) {
        const fileName = file.originalname;
        const mimeType = file.mimetype;
        const fileData = file.buffer;
        const key = `academic-papers/${paper_id}/${fileName}`;

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
        paper_image_path = key;
    }

    const paperData = {
        ...req.body,
        paper_id,
        paper_image_path,
    }

    const createdAcademicPaper = await academicPapersDao.createAcademicPaper(paperData, userId);
    return createdAcademicPaper;
}

const updateAcademicPaper = async (req) => {
    const userId = req.user.user_id;
    const { paperId } = req.params;
    const file = req.file

    let paper_image_path = null;
    if (file) {
        const fileName = file.originalname;
        const mimeType = file.mimetype;
        const fileData = file.buffer;
        const key = `academic-papers/${paperId}/${fileName}`;

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
        paper_image_path = key;
    }

    const paperData = {
        ...req.body,
        paper_image_path,
    }

    const updatedAcademicPaper = await academicPapersDao.updateAcademicPaper(paperId, paperData, userId)
    return updatedAcademicPaper;
}

const deleteAcademicPaper = async (req) => {
    const userId = req.user.user_id;
    const { paperId } = req.params;

    const deletedAcademicPaper = await academicPapersDao.deleteAcademicPaper(paperId, userId)
    return deletedAcademicPaper;
}

export const academicPapersServices = {
    getAllAcademicPapers,
    getActiveAcademicPapers,
    getActiveAcademicPapersByGroupId,
    getAcademicPaperById,
    createAcademicPaper,
    updateAcademicPaper,
    deleteAcademicPaper,
} 