import { paperCategoriesDao } from "../dao/paper-categories.dao.js";

const getAllPaperCategories = async (req) => {
    const paperCategories = await paperCategoriesDao.getAllPaperCategories();
    return paperCategories;
}

const getActivePaperCategories = async (req) => {
    const activePaperCategories = await paperCategoriesDao.getActivePaperCategories();
    return activePaperCategories;
}

const getPaperCategoryById = async (req) => {
    const { paperCategoryId } = req.params;

    if (!paperCategoryId) {
        throw new Error("please provide a paperCategoryId to get paper category by id");
    }

    const paperCategory = await paperCategoriesDao.getPaperCategoryById(paperCategoryId);
    return paperCategory;
}

const createPaperCategory = async (req) => {
    const userId = req.user.user_id;
    const { paper_category_title, paper_category_description, status} = req.body;

    if (!paper_category_title ||!status) {
        throw new Error("paper category title and status are required to create a new paper category");
    }

    const categoryData = { paper_category_title, paper_category_description, status };
    const result = await paperCategoriesDao.createPaperCategory(categoryData, userId);
    return result;
}

const updatePaperCategory = async (req) => {
    const userId = req.user.user_id;
    const { paperCategoryId } = req.params;
    const { paper_category_title, paper_category_description, status} = req.body;

    if(!paper_category_title || !status || !userId || !paperCategoryId ){
        throw new Error("paper category title, status, paper category id and user id are required to update a paper category");
    }

    const categoryData = { paper_category_title, paper_category_description, status };
    const result = await paperCategoriesDao.updatePaperCategory(paperCategoryId, categoryData, userId);
    return result;
}

const deletePaperCategory = async (req) => {
    const userId = req.user.user_id;
    const { paperCategoryId } = req.params;

    if(!paperCategoryId ||!userId){
        throw new Error("paper category id and user id are required to delete a paper category");
    }

    const result = await paperCategoriesDao.deletePaperCategory(paperCategoryId, userId);
    return result;
}

export const paperCategoriesServices = {
    getAllPaperCategories,
    getActivePaperCategories,
    getPaperCategoryById,
    createPaperCategory,
    updatePaperCategory,
    deletePaperCategory,
}