import express from "express";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { Roles } from "../enum/roles.enum.js";
import { paperCategoriesControllers } from "../controllers/paper-categories.controllers.js";

const router = express.Router();

router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(paperCategoriesControllers.getAllPaperCategories))
router.get('/active', asyncHandler(paperCategoriesControllers.getActivePaperCategories))
router.get('/:paperCategoryId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(paperCategoriesControllers.getPaperCategoryById))
router.get('/paper-type/:paperType', asyncHandler(paperCategoriesControllers.getPaperCategoryByPaperType))
router.get('/age-group/:ageGroup', asyncHandler(paperCategoriesControllers.getPaperCategoryByAgeGroup))
router.get('/:paperCategoryId/age-group', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(paperCategoriesControllers.getAgeGroupPaperCategoryById))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(paperCategoriesControllers.createPaperCategory))
router.put("/:paperCategoryId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(paperCategoriesControllers.updatePaperCategory))
router.delete("/:paperCategoryId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(paperCategoriesControllers.deletePaperCategory))

export default router;