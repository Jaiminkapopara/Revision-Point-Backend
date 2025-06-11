import express from "express";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { Roles } from "../enum/roles.enum.js";
import { paperGroupsControllers } from "../controllers/paper-groups.controllers.js";
import multer from "multer";
import { injectUser } from "../middlewares/inject-user.middleware.js";

const upload = multer();

const router = express.Router();

router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(paperGroupsControllers.getAllPaperGroups))
router.get('/active', [asyncHandler(injectUser)], asyncHandler(paperGroupsControllers.getActivePaperGroups))
router.get('/:paperGroupId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(paperGroupsControllers.getPaperGroupById))
router.get('/paper-type/:paperGroupId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(paperGroupsControllers.getPaperTypeByGroupId))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN)), upload.single('paper_group_image_path[]')], asyncHandler(paperGroupsControllers.createPaperGroup))
router.put("/:paperGroupId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN)), upload.single('paper_group_image_path[]')], asyncHandler(paperGroupsControllers.updatePaperGroup))
router.delete("/:paperGroupId", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(paperGroupsControllers.deletePaperGroup))

router.post("/purchase/coin", [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(paperGroupsControllers.purchasePaperGroupByCoin))

export default router;