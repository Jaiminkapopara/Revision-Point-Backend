import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";
import { userAcademicPaperAccessControllers } from "../controllers/user-academic-paper-access.controllers.js";

const router = express.Router();

router.get('/user', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userAcademicPaperAccessControllers.getUserAcademicPaperAccess))
router.get('/:paperId/user', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userAcademicPaperAccessControllers.getUserAcademicPaperAccessByPaperId))
router.get('/:paperAccessId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userAcademicPaperAccessControllers.getAcademicPaperAccessByUniqueId))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(userAcademicPaperAccessControllers.createAcademicPaperAccess))

export default router;