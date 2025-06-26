import express from "express"
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { academicPapersControllers } from "../controllers/academic-papers.controllers.js";
import { Roles } from "../enum/roles.enum.js";
import multer from "multer";

const upload = multer();

const router = express.Router();

router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(academicPapersControllers.getAllAcademicPapers))
router.get('/active', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(academicPapersControllers.getActiveAcademicPapers))
router.get('/paper-groups/:paperGroupId/active', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(academicPapersControllers.getActiveAcademicPapersByGroupId))
router.get('/:paperId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(academicPapersControllers.getAcademicPaperById))
router.get('/paper-type/:paperId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(academicPapersControllers.getPaperTypeByPaperId))
router.get('/free/:schoolId/active', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(academicPapersControllers.getFreeActiveAcademicPapersBySchoolId))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN)), upload.single('paper_image_path[]')], asyncHandler(academicPapersControllers.createAcademicPaper))
router.put('/:paperId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN)), upload.single('paper_image_path[]')], asyncHandler(academicPapersControllers.updateAcademicPaper))
router.delete('/:paperId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(academicPapersControllers.deleteAcademicPaper))
router.post('/purchase/coin', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.STUDENTS, Roles.ADMIN))], asyncHandler(academicPapersControllers.purchaseAcademicPaperByCoin))

export default router;