import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";
import { userBookmarkQuestionsControllers } from "../controllers/user-bookmark-questions.controllers.js";

const router = express.Router();

router.get('/all', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userBookmarkQuestionsControllers.getAllBookmarkQuestions))
router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userBookmarkQuestionsControllers.getUserBookmarkQuestions))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(userBookmarkQuestionsControllers.createBookmarkQuestion))
router.delete('/:bookmarkQuestionId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(userBookmarkQuestionsControllers.deleteBookmarkQuestion))

export default router;