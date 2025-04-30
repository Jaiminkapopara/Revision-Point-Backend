import express from "express"
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { Roles } from "../enum/roles.enum.js";
import { userPaperGroupAccessControllers } from "../controllers/user-paper-group-access.controllers.js";

const router = express.Router();

router.get('/user', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userPaperGroupAccessControllers.getUserPaperGroupAccess))
router.get('/:paperGroupId/user', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userPaperGroupAccessControllers.getUserPaperGroupAccessByPaperGroupId))
router.get('/:paperAccessId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(userPaperGroupAccessControllers.getPaperAccessByUniqueId))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(userPaperGroupAccessControllers.createPaperGroupAccess))

export default router;