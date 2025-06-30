import express from "express";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { Roles } from "../enum/roles.enum.js";
import { userPaperAttemptsControllers } from "../controllers/user-paper-attempts.controllers.js";

const router = express.Router();

router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userPaperAttemptsControllers.getUserPaperAttempts))
router.get('/:paperId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userPaperAttemptsControllers.getUserPaperAttemptsByPaperId))
router.post('/:paperId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userPaperAttemptsControllers.createPaperAttempt))
router.get('/:attemptId/analytics', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userPaperAttemptsControllers.getPaperAttemptAnalyticsByAttemptId))
router.get('/:paperId/leader-board', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userPaperAttemptsControllers.getLeaderBoard))
router.get('/:paperId/check-user-already-attempted', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userPaperAttemptsControllers.checkUserAlreadyAttemptedPaper))

export default router;
