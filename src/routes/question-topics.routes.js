import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";
import { questionTopicsControllers } from "../controllers/question-topics.controllers.js";

const router = express.Router();

router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionTopicsControllers.getAllQuestionTopics))
router.get('/active', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionTopicsControllers.getActiveQuestionTopics))
router.get('/:topicId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionTopicsControllers.getQuestionTopicById))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionTopicsControllers.createQuestionTopic))
router.put('/:topicId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionTopicsControllers.updateQuestionTopic))
router.delete('/:topicId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionTopicsControllers.deleteQuestionTopic))

export default router;