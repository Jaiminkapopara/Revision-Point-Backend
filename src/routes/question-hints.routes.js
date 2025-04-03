import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";
import { questionHintsControllers } from "../controllers/question-hints.controllers.js";

const router = express.Router();

router.get('/questions/:questionId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionHintsControllers.getHintByQuestionId))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionHintsControllers.createHint))
router.put('/:hintId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionHintsControllers.updateHint))
router.delete('/:hintId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionHintsControllers.deleteHint))

export default router;