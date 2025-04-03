import express from "express";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";
import { questionSolutionsControllers } from "../controllers/question-solutions.controllers.js";

const router = express.Router();

router.get('/questions/:questionId', [asyncHandler(authenticationHandler), authorizationHandler(Roles.STUDENTS, Roles.ADMIN)], asyncHandler(questionSolutionsControllers.getSolutionByQuestionId))
router.post('/', [asyncHandler(authenticationHandler), authorizationHandler(Roles.ADMIN)], asyncHandler(questionSolutionsControllers.createSolution))
router.put('/:solutionId', [asyncHandler(authenticationHandler), authorizationHandler(Roles.ADMIN)], asyncHandler(questionSolutionsControllers.updateSolution))
router.delete('/:solutionId', [asyncHandler(authenticationHandler), authorizationHandler(Roles.ADMIN)], asyncHandler(questionSolutionsControllers.deleteSolution))

export default router;