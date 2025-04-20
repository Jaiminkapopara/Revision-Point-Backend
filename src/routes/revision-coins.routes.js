import express from "express";
import { authenticationHandler, authorizationHandler } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.util.js";
import { Roles } from "../enum/roles.enum.js";
import { revisionCoinsControllers } from "../controllers/revision-coins.controllers.js";

const router = express.Router();

router.get('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN))], asyncHandler(revisionCoinsControllers.getAllUserCoins))
router.get('/:userId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(revisionCoinsControllers.getCoinByUserId))
router.post('/', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(revisionCoinsControllers.createCoin))
router.put('/:userId', [asyncHandler(authenticationHandler), asyncHandler(authorizationHandler(Roles.ADMIN, Roles.STUDENTS))], asyncHandler(revisionCoinsControllers.updateCoin))

export default router;