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

const getPaperCategoryByPaperType = async (req) => {
    const { paperType } = req.params;

    if (!paperType) {
        throw new Error("please provide a paperType to get paper category by paper type");
    }

    const paperCategory = await paperCategoriesDao.getPaperCategoryByPaperType(paperType);
    return paperCategory;
}

const getPaperCategoryByAgeGroup = async (req) => {
    const { ageGroup } = req.params;

    if (!ageGroup) {
        throw new Error("please provide an ageGroup to get paper category by age group");
    }

    const paperCategory = await paperCategoriesDao.getPaperCategoryByAgeGroup(ageGroup);
    return paperCategory;
}

const getAgeGroupPaperCategoryById = async (req) => {
    const { paperCategoryId } = req.params;

    if (!paperCategoryId) {
        throw new Error("please provide a paperCategoryId to get paper category by id");
    }

    const paperCategory = await paperCategoriesDao.getPaperCategoryById(paperCategoryId);
    if (!paperCategory) {
        throw new Error("paper category not found");
    }

    const ageGroup = paperCategory.age_group;
    const paperType = paperCategory.paper_type;
    const paperCategories = await paperCategoriesDao.getPaperCategoryByAgeGroup(ageGroup, paperType);

    return paperCategories;
}

const createPaperCategory = async (req) => {
    const userId = req.user.user_id;
    const { paper_category_title, paper_category_description, paper_type, age_group, status } = req.body;

    if (!paper_category_title || !status || !paper_type || !age_group) {
        throw new Error("paper category title, status, paper type and age group are required to create a new paper category");
    }

    const categoryData = { paper_category_title, paper_category_description, paper_type, age_group, status };
    const result = await paperCategoriesDao.createPaperCategory(categoryData, userId);
    return result;
}

const updatePaperCategory = async (req) => {
    const userId = req.user.user_id;
    const { paperCategoryId } = req.params;
    const { paper_category_title, paper_category_description, paper_type, age_group, status } = req.body;

    if (!paper_category_title || !status || !paper_type || !age_group || !userId || !paperCategoryId) {
        throw new Error("paper category title, status, paper type, age group, paper category id and user id are required to update a paper category");
    }

    const categoryData = { paper_category_title, paper_category_description, paper_type, age_group, status };
    const result = await paperCategoriesDao.updatePaperCategory(paperCategoryId, categoryData, userId);
    return result;
}

const deletePaperCategory = async (req) => {
    const userId = req.user.user_id;
    const { paperCategoryId } = req.params;

    if (!paperCategoryId || !userId) {
        throw new Error("paper category id and user id are required to delete a paper category");
    }

    const result = await paperCategoriesDao.deletePaperCategory(paperCategoryId, userId);
    return result;
}

export const paperCategoriesServices = {
    getAllPaperCategories,
    getActivePaperCategories,
    getPaperCategoryById,
    getPaperCategoryByPaperType,
    getPaperCategoryByAgeGroup,
    getAgeGroupPaperCategoryById,
    createPaperCategory,
    updatePaperCategory,
    deletePaperCategory,
}