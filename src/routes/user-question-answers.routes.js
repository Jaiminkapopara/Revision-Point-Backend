import express from "express";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { Roles } from "../enum/roles.enum.js";
import { userQuestionAnswersControllers } from "../controllers/user-question-answers.controllers.js";

const router = express.Router();

router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userQuestionAnswersControllers.getUserQuestionAnswers))
router.get('/:attemptId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userQuestionAnswersControllers.getUserQuestionAnswersByAttemptId))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userQuestionAnswersControllers.createUserQuestionAnswer))


export default router;
