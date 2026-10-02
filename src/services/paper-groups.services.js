import envKeys from "../config/env.config.js";
import { paperGroupDao } from "../dao/paper-groups.dao.js";
import { purchaseHistoryDao } from "../dao/purchase-history.dao.js";
import { revisionCoinTransactionsDao } from "../dao/revision-coin-transactions.dao.js";
import { generateSignedUrl, uploadObject } from "./aws/s3.service.js";
import { userPaperGroupAccessDao } from "../dao/user-paper-group-access.dao.js";
import { convertPriceToCoins } from "../utils/priceToCoinConverter.js";
import { revisionCoinsDao } from "../dao/revision-coins.dao.js";
import { userAcademicPaperAccessDao } from "../dao/user-academic-paper-access.dao.js";

const getAllPaperGroups = async (req) => {
    const paperGroups = await paperGroupDao.getAllPaperGroups();
    return paperGroups;
}

const getActivePaperGroups = async (req) => {
    const userId = req?.user?.user_id;
    const isAdmin = req?.user?.user_type === "admin";

    const activePaperGroups = await paperGroupDao.getActivePaperGroups();
    let finalResult = activePaperGroups;

    // Admin users have full access to everything — mark all as purchased.
    if (isAdmin) {
        return activePaperGroups.map(paper => ({
            ...paper,
            is_purchased: true,
            is_academic_paper_purchased: true
        }));
    }

    if (userId && activePaperGroups?.length > 0) {
        const paperGroupAccess = await userPaperGroupAccessDao.getUserPaperGroupAccess(userId);
        if (paperGroupAccess?.length > 0) {
            finalResult = activePaperGroups.map(paper => {
                const currentPaperGroupAccess = paperGroupAccess.find(access => access.paper_group_id === paper.paper_group_id)
                if (currentPaperGroupAccess) {
                    return {
                        ...paper,
                        is_purchased: true //for paper group purchase (past paper)
                    }
                } else {
                    return {
                        ...paper,
                        is_purchased: false
                    }
                }
            })
        } else {
            finalResult = activePaperGroups
        }
    }

    if (userId && userAcademicPaperAccessDao) {
        const academicPaperAccess = await userAcademicPaperAccessDao.getUserAcademicPaperAccess(userId);
        if (academicPaperAccess?.length > 0) {
            finalResult = finalResult.map(paper => {
                const currentPaperGroupAccess = academicPaperAccess.find(access => access.paper_id === paper.paper_id)
                if (currentPaperGroupAccess) {
                    return {
                        ...paper,
                        is_academic_paper_purchased: true //for academic paper purchase (mock & assessment)
                    }
                } else {
                    return {
                        ...paper,
                        is_academic_paper_purchased: false
                    }
                }
            })
        } else {
            finalResult = finalResult
        }
    }
    return finalResult;
}

const getPaperGroupById = async (req) => {
    const { paperGroupId } = req.params;

    if (!paperGroupId) {
        throw new Error("please provide a paperGroupId to get paper group by id");
    }

    const paperGroup = await paperGroupDao.getPaperGroupById(paperGroupId);

    if (paperGroup?.paper_group_image_path) {
        paperGroup.paper_group_image_path = await generateSignedUrl(envKeys.S3_BUCKET_NAME, paperGroup.paper_group_image_path)
    }

    return paperGroup;
}

const getPaperTypeByGroupId = async (req) => {
    const { paperGroupId } = req.params;

    if (!paperGroupId) {
        throw new Error("please provide a paperGroupId to get paper type by group id");
    }

    const paperType = await paperGroupDao.getPaperTypeByGroupId(paperGroupId);
    return paperType;
}

const createPaperGroup = async (req) => {
    const userId = req.user.user_id;
    const file = req.file
    const { paper_category_id, paper_group_title, paper_group_description, status, price, subject_id } = req.body;

    if (!paper_category_id || !paper_group_title || !status || !subject_id) {
        throw new Error("paper group title, category, status and subject are required to create a new paper group");
    }

    let paper_group_image_path = null;
    if (file) {
        const fileName = file.originalname;
        const mimeType = file.mimetype;
        const fileData = file.buffer;
        const key = `paper-groups/${fileName}`;

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
        paper_group_image_path = key;
    }

    const groupData = { paper_category_id, paper_group_title, paper_group_description, status, paper_group_image_path, price, subject_id };
    const result = await paperGroupDao.createPaperGroup(groupData, userId);
    return result;
}

const updatePaperGroup = async (req) => {
    const userId = req.user.user_id;
    const file = req.file
    const { paperGroupId } = req.params;
    const { paper_category_id, paper_group_title, paper_group_description, status, price, subject_id } = req.body;
    let paper_group_image_path = null;

    if (!paper_category_id || !paper_group_title || !status || !userId || !paperGroupId || !subject_id) {
        throw new Error("paper group title, category, status, paper group id, user id and subject are required to update a paper group");
    }

    const existingPaperGroup = await paperGroupDao.getPaperGroupById(paperGroupId);

    if (!existingPaperGroup) throw new Error(`Error while updating paper group.`);

    if (existingPaperGroup.paper_group_image_path) {
        paper_group_image_path = existingPaperGroup.paper_group_image_path
    }

    if (file) {
        const fileName = file.originalname;
        const mimeType = file.mimetype;
        const fileData = file.buffer;
        const key = `paper-groups/${fileName}`;

        const uploadResult = await uploadObject(envKeys.S3_BUCKET_NAME, key, fileData);
        paper_group_image_path = key;
    }

    const groupData = { paper_category_id, paper_group_title, paper_group_description, status, paper_group_image_path, price, subject_id };
    const result = await paperGroupDao.updatePaperGroup(paperGroupId, groupData, userId);
    return result;
}

const deletePaperGroup = async (req) => {
    const userId = req.user.user_id;
    const { paperGroupId } = req.params;

    if (!paperGroupId || !userId) {
        throw new Error("paper group id and user id are required to delete a paper group");
    }

    const result = await paperGroupDao.deletePaperGroup(paperGroupId, userId);
    return result;
}

const purchasePaperGroupByCoin = async (req) => {
    const userId = req.user.user_id;
    const { paper_group_id } = req.body;

    if (!paper_group_id) {
        throw new Error("paper group id is required to purchase a paper group");
    }
    if (!userId) {
        throw new Error("user id is required to purchase a paper group");
    }

    const existingCoins = await revisionCoinsDao.getCoinByUserId(userId);

    if (existingCoins.length === 0) throw new Error("No coins found for the user.");

    const existingPaperGroup = await paperGroupDao.getPaperGroupById(paper_group_id);

    if (existingCoins[0].coins < existingPaperGroup.price) {
        throw new Error("You don't have enough coins to purchase this paper group.");
    }

    await userPaperGroupAccessDao.createPaperGroupAccess({ paper_group_id: paper_group_id }, userId);

    const totalCoins = Number(existingCoins[0].coins) - Number(convertPriceToCoins(Number(existingPaperGroup.price)));
    if (typeof totalCoins !== "number") throw new Error("Error while calculating total coins.");

    await revisionCoinsDao.updateCoin(userId, totalCoins);

    await purchaseHistoryDao.createPurchaseHistory({ purchase_method: "coin", amount: null, coins_spent: convertPriceToCoins(Number(existingPaperGroup.price)), paper_group_id: paper_group_id }, userId);

    await revisionCoinTransactionsDao.createRevisionCoinTransaction({ coins: convertPriceToCoins(Number(existingPaperGroup.price)), transaction_type: "spend", source: "purchase", paper_group_id: paper_group_id }, userId);

    return

}

export const paperGroupsServices = {
    getAllPaperGroups,
    getActivePaperGroups,
    getPaperGroupById,
    getPaperTypeByGroupId,
    createPaperGroup,
    updatePaperGroup,
    deletePaperGroup,
    purchasePaperGroupByCoin
}