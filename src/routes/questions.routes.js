import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";
import { questionsControllers } from "../controllers/questions.controllers.js";
import multer from "multer";
import { userAccessPaper } from "../middlewares/user-access-paper.middleware.js";
import { BULK_IMPORT_LIMITS } from "../constant/bulkImportLimits.js";

const upload = multer();

// Dedicated uploader for bulk import (.csv or .zip), kept in memory.
const bulkUpload = multer({ limits: { fileSize: BULK_IMPORT_LIMITS.MAX_UPLOAD_BYTES } });

// Wrap multer so its errors become a friendly, structured 400 instead of a 500.
const bulkUploadHandler = (req, res, next) => {
    bulkUpload.single("file")(req, res, (err) => {
        if (err) {
            const maxMb = Math.round(BULK_IMPORT_LIMITS.MAX_UPLOAD_BYTES / (1024 * 1024));
            const message =
                err.code === "LIMIT_FILE_SIZE"
                    ? `The file is too large (maximum ${maxMb}MB).`
                    : `File upload error: ${err.message}`;
            return res.status(400).json({ success: false, message, errors: [{ scope: "file", row: null, message }], totalRows: 0 });
        }
        next();
    });
};

const router = express.Router();

// removed from first 3 routes
// asyncHandler(userAccessPaper)

router.get("/papers/:paperId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionsControllers.getAllQuestionsByPaperId))
router.get("/active/papers/:paperId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionsControllers.getActiveQuestionsByPaperId))
router.get("/all/papers/:paperId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionsControllers.getAllQuestionsWithDetailsByPaperId))
router.get("/last", asyncHandler(questionsControllers.getLastQuestion))
// Public: the home page shows these to logged-out visitors too.
router.get("/daily", asyncHandler(questionsControllers.getDailyQuestions))
router.get("/:questionId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(questionsControllers.getQuestionById))
router.post("/", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], upload.any(), asyncHandler(questionsControllers.createQuestion))
router.post("/bulk/:paperId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], bulkUploadHandler, asyncHandler(questionsControllers.bulkCreateQuestions))
router.put("/:questionId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], upload.any(), asyncHandler(questionsControllers.updateQuestion))
router.delete("/:questionId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionsControllers.deleteQuestion))
router.put("/:questionId/status", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(questionsControllers.updateQuestionStatus))

export default router;