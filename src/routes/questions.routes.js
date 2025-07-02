import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";
import { questionsControllers } from "../controllers/questions.controllers.js";
import multer from "multer";
import { userAccessPaper } from "../middlewares/user-access-paper.middleware.js";

const upload = multer();

const router = express.Router();

// removed from first 3 routes
// asyncHandler(userAccessPaper)

router.get("/papers/:paperId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionsControllers.getAllQuestionsByPaperId))
router.get("/active/papers/:paperId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionsControllers.getActiveQuestionsByPaperId))
router.get("/all/papers/:paperId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionsControllers.getAllQuestionsWithDetailsByPaperId))
router.get("/last", asyncHandler(questionsControllers.getLastQuestion))
router.get("/:questionId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionsControllers.getQuestionById))
router.post("/", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], upload.any(), asyncHandler(questionsControllers.createQuestion))
router.put("/:questionId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionsControllers.updateQuestion))
router.delete("/:questionId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionsControllers.deleteQuestion))
router.put("/:questionId/status", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionsControllers.updateQuestionStatus))

export default router;