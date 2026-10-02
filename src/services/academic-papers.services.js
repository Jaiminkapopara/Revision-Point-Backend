import envKeys from "../config/env.config.js";
import { academicPapersDao } from "../dao/academic-papers.dao.js";
import { v4 as uuidv4 } from 'uuid';
import { generateSignedUrl, uploadObject } from "./aws/s3.service.js";
import { userBookmarkPapersDao } from "../dao/user-bookmark-papers.dao.js";
import { revisionCoinsDao } from "../dao/revision-coins.dao.js";
import { userAcademicPaperAccessDao } from "../dao/user-academic-paper-access.dao.js";
import { convertPriceToCoins } from "../utils/priceToCoinConverter.js";
import { purchaseHistoryDao } from "../dao/purchase-history.dao.js";
import { revisionCoinTransactionsDao } from "../dao/revision-coin-transactions.dao.js";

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

    const academicPaperAccess = await userAcademicPaperAccessDao.getUserAcademicPaperAccess(req.user.user_id)

    const isAdmin = req.user?.user_type === "admin";

    for (const paper of activeAcademicPapers) {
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

        const isPurchased = academicPaperAccess.find(access => access.paper_id === paper.paper_id)
        if (isAdmin || isPurchased || Number(paper.price) === 0) {
            paper.is_academic_paper_purchased = true;
        } else {
            paper.is_academic_paper_purchased = false;
        }
    }

    return activeAcademicPapers;
}

const getAcademicPaperById = async (req) => {
    const { paperId } = req.params;

    const academicPaper = await academicPapersDao.getAcademicPaperById(paperId);
    return academicPaper;
}

const getPaperTypeByPaperId = async (req) => {
    const { paperId } = req.params;

    const paperType = await academicPapersDao.getPaperTypeByPaperId(paperId);
    return paperType;
}

const getFreeActiveAcademicPapersBySchoolId = async (req) => {
    const { schoolId } = req.params;

    const freeActiveAcademicPapers = await academicPapersDao.getFreeActiveAcademicPapersBySchoolId(schoolId)
    return freeActiveAcademicPapers;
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

const purchaseAcademicPaperByCoin = async (req) => {
    const userId = req.user.user_id;
    const { paper_id } = req.body;

    if (!paper_id) {
        throw new Error("paper id is required to purchase an academic paper");
    }
    if (!userId) {
        throw new Error("user id is required to purchase a paper group");
    }

    const existingCoins = await revisionCoinsDao.getCoinByUserId(userId);

    if (existingCoins.length === 0) throw new Error("No coins found for the user.");

    const existingPaper = await academicPapersDao.getAcademicPaperById(paper_id);

    if (existingCoins[0].coins < existingPaper.academic_paper_price) {
        throw new Error("You don't have enough coins to purchase this paper.");
    }

    await userAcademicPaperAccessDao.createAcademicPaperAccess({ paper_id: paper_id }, userId);

    const totalCoins = Number(existingCoins[0].coins) - Number(convertPriceToCoins(Number(existingPaper.academic_paper_price)));
    if (typeof totalCoins !== "number") throw new Error("Error while calculating total coins.");

    await revisionCoinsDao.updateCoin(userId, totalCoins);

    await purchaseHistoryDao.createPurchaseHistory({ purchase_method: "coin", amount: null, coins_spent: convertPriceToCoins(Number(existingPaper.academic_paper_price)), paper_id: paper_id }, userId);

    await revisionCoinTransactionsDao.createRevisionCoinTransaction({ coins: convertPriceToCoins(Number(existingPaper.academic_paper_price)), transaction_type: "spend", source: "purchase", paper_id: paper_id }, userId);

    return
}

export const academicPapersServices = {
    getAllAcademicPapers,
    getActiveAcademicPapers,
    getActiveAcademicPapersByGroupId,
    getAcademicPaperById,
    getPaperTypeByPaperId,
    getFreeActiveAcademicPapersBySchoolId,
    createAcademicPaper,
    updateAcademicPaper,
    deleteAcademicPaper,
    purchaseAcademicPaperByCoin
} 